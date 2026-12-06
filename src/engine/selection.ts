// Scelta delle domande per simulazione, allenamento mirato e ripasso spaziato.

import { aggiungiGiorni, giornoLocale } from './date-utils';
import type { Rng } from './rng';
import { daRipassare, frazione, valido } from './scoring';
import {
  EXAM_RULES,
  tipiConDomande,
  type CatalogIndex,
  type Domanda,
  type Tentativo,
  type TipoDomanda,
} from './types';

export type RandomSource = Rng | (() => number);

function toRandomFn(source: RandomSource = Math.random): () => number {
  return typeof source === 'function' ? source : () => source.next();
}

function shuffleWith<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const peso = (tipo: Pick<TipoDomanda, 'frequenza'>): number => EXAM_RULES.pesi[tipo.frequenza] ?? 1;

/** Per ogni domanda già vista, l'istante dell'ultima volta (in millisecondi). */
export function ultimaVolta(tentativi: readonly Tentativo[]): Map<string, number> {
  const viste = new Map<string, number>();
  for (const t of tentativi) {
    const quando = Date.parse(t.quando) || 0;
    if (quando >= (viste.get(t.domanda) ?? -1)) viste.set(t.domanda, quando);
  }
  return viste;
}

function pescaPesata(tipi: readonly TipoDomanda[], rand: () => number): TipoDomanda {
  const totale = tipi.reduce((somma, t) => somma + peso(t), 0);
  let soglia = rand() * totale;
  for (const t of tipi) {
    soglia -= peso(t);
    if (soglia < 0) return t;
  }
  return tipi[tipi.length - 1]!;
}

/**
 * Una variante del tipo: una mai vista, se c'è; altrimenti quella vista meno di recente.
 * `escluse` sono gli ID delle domande già usate nella sessione in corso.
 */
export function scegliVariante(
  index: CatalogIndex,
  idTipo: string,
  viste: ReadonlyMap<string, number>,
  escluse: ReadonlySet<string> = new Set(),
  random: RandomSource = Math.random,
): Domanda | null {
  const rand = toRandomFn(random);
  const candidate = (index.perTipo.get(idTipo) ?? []).filter((d) => !escluse.has(d.id));
  if (candidate.length === 0) return null;
  const nuove = candidate.filter((d) => !viste.has(d.id));
  if (nuove.length > 0) {
    return nuove[Math.floor(rand() * nuove.length)] ?? null;
  }
  return candidate.reduce((a, b) => ((viste.get(b.id) ?? -1) < (viste.get(a.id) ?? -1) ? b : a));
}

// ---------- simulazione ----------

/**
 * 14 domande a risposta multipla e 1 aperta, come nel test vero.
 * Non guarda gli errori dello studente: il punteggio resta una stima onesta.
 */
export function componiSimulazione(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  random: RandomSource = Math.random,
): Domanda[] {
  const rand = toRandomFn(random);
  const viste = ultimaVolta(tentativi);
  const tutti = tipiConDomande(index);
  const scelti: TipoDomanda[] = [];
  const perLezione = new Map<number, number>();

  const prendi = (tipo: TipoDomanda) => {
    scelti.push(tipo);
    perLezione.set(tipo.lezione, (perLezione.get(tipo.lezione) ?? 0) + 1);
  };

  const aperti = tutti.filter((t) => t.formato === 'aperta');
  if (aperti.length > 0) prendi(pescaPesata(aperti, rand));

  let candidati = tutti.filter((t) => t.formato === 'multipla');
  for (
    let mancanti = EXAM_RULES.multipleSimulazione;
    mancanti > 0 && candidati.length > 0;
    mancanti--
  ) {
    let ammessi = candidati.filter(
      (t) => (perLezione.get(t.lezione) ?? 0) < EXAM_RULES.maxPerLezione,
    );
    if (EXAM_RULES.minLezioni - perLezione.size >= mancanti) {
      const nuove = ammessi.filter((t) => !perLezione.has(t.lezione));
      if (nuove.length > 0) ammessi = nuove;
    }
    if (ammessi.length === 0) ammessi = candidati;
    const tipo = pescaPesata(ammessi, rand);
    prendi(tipo);
    candidati = candidati.filter((t) => t !== tipo);
  }

  scelti.sort((a, b) => a.lezione - b.lezione || a.id.localeCompare(b.id));
  const out: Domanda[] = [];
  for (const t of scelti) {
    const d = scegliVariante(index, t.id, viste, undefined, rand);
    if (d) out.push(d);
  }
  return out;
}

// ---------- allenamento mirato ----------

export interface AllenamentoGenerator {
  totale: number;
  prossima(): Domanda | null;
}

/**
 * Generatore di domande per un insieme di tipi. I tipi si alternano; di ogni tipo
 * escono prima le varianti mai viste. prossima() restituisce null quando sono finite.
 */
export function creaAllenamento(
  index: CatalogIndex,
  idTipi: readonly string[],
  tentativi: readonly Tentativo[],
  random: RandomSource = Math.random,
): AllenamentoGenerator {
  const rand = toRandomFn(random);
  const viste = ultimaVolta(tentativi);
  const usate = new Set<string>();
  const tipi = idTipi.filter((id) => index.perTipo.has(id));
  let giro: string[] = [];
  let ultimo: string | null = null;

  const rimaste = (id: string) => (index.perTipo.get(id) ?? []).filter((d) => !usate.has(d.id));
  const haNuove = (id: string) => rimaste(id).some((d) => !viste.has(d.id));

  function nuovoGiro(): void {
    const vivi = tipi.filter((id) => rimaste(id).length > 0);
    giro = [
      ...shuffleWith(vivi.filter(haNuove), rand),
      ...shuffleWith(
        vivi.filter((id) => !haNuove(id)),
        rand,
      ),
    ];
    if (giro.length > 1 && giro[0] === ultimo) {
      const first = giro.shift();
      if (first !== undefined) giro.push(first);
    }
  }

  return {
    totale: tipi.reduce((n, id) => n + (index.perTipo.get(id)?.length ?? 0), 0),
    prossima(): Domanda | null {
      if (giro.length === 0) nuovoGiro();
      if (giro.length === 0) return null;
      const id = giro.shift();
      if (!id) return null;
      ultimo = id;
      const domanda = scegliVariante(index, id, viste, usate, rand);
      if (!domanda) return null;
      usate.add(domanda.id);
      return domanda;
    },
  };
}

// ---------- ripasso degli errori ----------

export interface VoceCoda {
  casella: number;
  scadenza: string;
  tipo: string;
}

/**
 * Coda a tre caselle (1 -> 3 -> 7 giorni) delle domande sbagliate o lasciate in bianco.
 * Si ricalcola ripercorrendo i tentativi in ordine cronologico.
 */
export function calcolaCoda(tentativi: readonly Tentativo[]): Map<string, VoceCoda> {
  const coda = new Map<string, VoceCoda>();
  const intervalli = EXAM_RULES.ripasso.intervalli;
  const inOrdine = tentativi
    .filter(valido)
    .sort((a, b) => String(a.quando).localeCompare(String(b.quando)));

  for (const t of inOrdine) {
    const giorno = giornoLocale(t.quando);
    if (daRipassare(t.esito)) {
      coda.set(t.domanda, {
        casella: 1,
        scadenza: aggiungiGiorni(giorno, intervalli[0]),
        tipo: t.tipo,
      });
      continue;
    }
    const voce = coda.get(t.domanda);
    if (!voce || giorno < voce.scadenza) continue;
    if (voce.casella >= intervalli.length) {
      coda.delete(t.domanda);
    } else {
      voce.casella++;
      const attesa = intervalli[voce.casella - 1] ?? intervalli[2];
      voce.scadenza = aggiungiGiorni(giorno, attesa);
    }
  }
  return coda;
}

export interface RipassoOptions {
  dismissedIds?: ReadonlySet<string>;
  resetAfter?: string | null;
}

/** Domande della coda da ripassare oggi, ordinate dalla più vecchia. */
export function inScadenza(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  oggi: Date | string | number = new Date(),
  options?: RipassoOptions,
): Domanda[] {
  const giorno = giornoLocale(oggi);
  const resetAfter = options?.resetAfter ?? null;
  const dismissedIds = options?.dismissedIds;
  const filtrati = resetAfter ? tentativi.filter((t) => String(t.quando) > resetAfter) : tentativi;
  return [...calcolaCoda(filtrati)]
    .filter(
      ([id, voce]) =>
        voce.scadenza <= giorno && index.domande.has(id) && !(dismissedIds?.has(id) ?? false),
    )
    .sort(([, a], [, b]) => a.scadenza.localeCompare(b.scadenza) || a.casella - b.casella)
    .map(([id]) => index.domande.get(id)!)
    .filter(Boolean);
}

export interface PrioritaTipo {
  tipo: TipoDomanda;
  tentativi: number;
  recenti: number;
  accuratezza: number | null;
  ultimo: string | null;
  priorita: number;
}

/**
 * Priorità di ripasso di ogni tipo: (1 - accuratezza recente) * peso frequenza.
 * Conta al più gli ultimi 10 tentativi; un tipo mai provato ha accuratezza base 0.5.
 */
export function prioritaTipi(index: CatalogIndex, tentativi: readonly Tentativo[]): PrioritaTipo[] {
  const perTipo = new Map<string, Tentativo[]>();
  for (const t of tentativi) {
    if (!valido(t)) continue;
    const list = perTipo.get(t.tipo);
    if (list) list.push(t);
    else perTipo.set(t.tipo, [t]);
  }
  return tipiConDomande(index).map((tipo) => {
    const tutti = [...(perTipo.get(tipo.id) ?? [])].sort((a, b) =>
      String(a.quando).localeCompare(String(b.quando)),
    );
    const recenti = tutti.slice(-EXAM_RULES.ripasso.ultimi);
    const accuratezza =
      recenti.length > 0
        ? recenti.reduce((s, t) => s + frazione(t.esito), 0) / recenti.length
        : null;
    const last = tutti[tutti.length - 1];
    return {
      tipo,
      tentativi: tutti.length,
      recenti: recenti.length,
      accuratezza,
      ultimo: last ? last.quando : null,
      priorita: (1 - (accuratezza ?? 0.5)) * peso(tipo),
    };
  });
}

export interface PianoRipasso {
  domande: Domanda[];
  dallaCoda: number;
  daiTipiDeboli: number;
}

/** Una sessione di ripasso: fino a 6 domande in scadenza e il resto dai tipi più deboli. */
export function componiRipasso(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  oggi: Date | string | number = new Date(),
  random: RandomSource = Math.random,
  options?: RipassoOptions,
): PianoRipasso {
  const rand = toRandomFn(random);
  const { domande: totale, inScadenza: quota, maxAperte } = EXAM_RULES.ripasso;
  const scadute = inScadenza(index, tentativi, oggi, options);
  const viste = ultimaVolta(tentativi);

  const dallaCoda = scadute.slice(0, quota);
  const usate = new Set(dallaCoda.map((d) => d.id));
  const tipiPresi = new Set(dallaCoda.map((d) => d.tipo));

  const classifica = shuffleWith(prioritaTipi(index, tentativi), rand).sort(
    (a, b) => b.priorita - a.priorita,
  );
  const deboli: Domanda[] = [];
  let aperte = 0;

  for (const { tipo, priorita } of classifica) {
    if (dallaCoda.length + deboli.length >= totale || priorita <= 0) break;
    if (tipiPresi.has(tipo.id)) continue;
    if (tipo.formato === 'aperta' && aperte >= maxAperte) continue;
    const domanda = scegliVariante(index, tipo.id, viste, usate, rand);
    if (!domanda) continue;
    if (tipo.formato === 'aperta') aperte++;
    deboli.push(domanda);
    usate.add(domanda.id);
    tipiPresi.add(tipo.id);
  }

  const altre = scadute.slice(quota, quota + totale - dallaCoda.length - deboli.length);
  return {
    domande: shuffleWith([...dallaCoda, ...altre, ...deboli], rand),
    dallaCoda: dallaCoda.length + altre.length,
    daiTipiDeboli: deboli.length,
  };
}

/**
 * Sprint lampo (default 10 domande): pesca dalle 3 tipologie più deboli e completa
 * con altri tipi (preferendo domande a risposta multipla e mai viste).
 */
export function componiSprint(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  count = 10,
  random: RandomSource = Math.random,
): Domanda[] {
  const rand = toRandomFn(random);
  const viste = ultimaVolta(tentativi);
  const classifica = shuffleWith(prioritaTipi(index, tentativi), rand).sort(
    (a, b) => b.priorita - a.priorita,
  );
  const deboli = classifica
    .filter((r) => r.tentativi > 0 && (r.accuratezza ?? 1) < 1 && r.tipo.formato === 'multipla')
    .slice(0, 3)
    .map((r) => r.tipo.id);
  const fallback = classifica
    .filter((r) => r.tipo.formato === 'multipla' && !deboli.includes(r.tipo.id))
    .map((r) => r.tipo.id);
  const codaTipi = deboli.length > 0 ? [...deboli, ...fallback] : fallback;

  const out: Domanda[] = [];
  const usate = new Set<string>();
  let progress = true;
  while (out.length < count && progress) {
    progress = false;
    const giro = deboli.length > 0 && out.length < deboli.length * 3 ? deboli : codaTipi;
    for (const idTipo of giro) {
      if (out.length >= count) break;
      const d = scegliVariante(index, idTipo, viste, usate, rand);
      if (d) {
        out.push(d);
        usate.add(d.id);
        progress = true;
      }
    }
    if (!progress && giro === deboli) {
      for (const idTipo of fallback) {
        if (out.length >= count) break;
        const d = scegliVariante(index, idTipo, viste, usate, rand);
        if (d) {
          out.push(d);
          usate.add(d.id);
          progress = true;
        }
      }
    }
  }
  return shuffleWith(out, rand);
}
