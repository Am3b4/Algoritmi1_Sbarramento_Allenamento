// Calcoli puri per statistiche e dashboard Home.

import { aggiungiGiorni, giornoLocale } from './date-utils';
import { frazione, punti, valido } from './scoring';
import { prioritaTipi, type PrioritaTipo } from './selection';
import {
  chiaveArgomento,
  EXAM_RULES,
  testoTrappola,
  type CatalogIndex,
  type SimulazioneRecord,
  type Tentativo,
  type TipoDomanda,
} from './types';

export function mediaMobile(
  simulazioni: readonly Pick<SimulazioneRecord, 'punteggio'>[],
  finestra = 5,
): number[] {
  return simulazioni.map((_, i) => {
    const pezzo = simulazioni.slice(Math.max(0, i - finestra + 1), i + 1);
    return pezzo.reduce((s, x) => s + x.punteggio, 0) / pezzo.length;
  });
}

export interface RiepilogoAndamento<
  T extends Pick<SimulazioneRecord, 'punteggio'> = SimulazioneRecord,
> {
  numero: number;
  ultimo: T;
  mediaUltime: number;
  quanteInMedia: number;
  superate: number;
}

export function riepilogoAndamento<T extends Pick<SimulazioneRecord, 'punteggio'>>(
  simulazioni: readonly T[],
): RiepilogoAndamento<T> | null {
  const ultimo = simulazioni[simulazioni.length - 1];
  if (!ultimo) return null;
  const medie = mediaMobile(simulazioni);
  return {
    numero: simulazioni.length,
    ultimo,
    mediaUltime: medie[medie.length - 1] ?? ultimo.punteggio,
    quanteInMedia: Math.min(5, simulazioni.length),
    superate:
      simulazioni.filter((s) => s.punteggio >= EXAM_RULES.soglia).length / simulazioni.length,
  };
}

function raggruppa<K>(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  chiaveDi: (tipo: TipoDomanda) => K,
): Map<K, { risposte: number; somma: number }> {
  const gruppi = new Map<K, { risposte: number; somma: number }>();
  for (const t of tentativi) {
    if (!valido(t)) continue;
    const tipo = index.tipi.get(t.tipo);
    if (!tipo) continue;
    const chiave = chiaveDi(tipo);
    const g = gruppi.get(chiave) ?? { risposte: 0, somma: 0 };
    g.risposte++;
    g.somma += frazione(t.esito);
    gruppi.set(chiave, g);
  }
  return gruppi;
}

export interface StatLezione {
  lezione: number;
  titolo: string;
  risposte: number;
  accuratezza: number | null;
}

export function perLezione(index: CatalogIndex, tentativi: readonly Tentativo[]): StatLezione[] {
  const gruppi = raggruppa(index, tentativi, (tipo) => tipo.lezione);
  return index.lezioni.map((l) => {
    const g = gruppi.get(l.numero);
    return {
      lezione: l.numero,
      titolo: l.titolo,
      risposte: g?.risposte ?? 0,
      accuratezza: g ? g.somma / g.risposte : null,
    };
  });
}

export interface StatArgomento {
  chiave: string;
  lezione: number;
  argomento: string;
  risposte: number;
  accuratezza: number;
}

export function perArgomento(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
): StatArgomento[] {
  const gruppi = raggruppa(index, tentativi, chiaveArgomento);
  return [...gruppi]
    .map(([chiave, g]) => {
      const sep = chiave.indexOf('|');
      const lezione = Number(chiave.slice(0, sep));
      const argomento = chiave.slice(sep + 1);
      return {
        chiave,
        lezione,
        argomento,
        risposte: g.risposte,
        accuratezza: g.somma / g.risposte,
      };
    })
    .sort((a, b) => a.accuratezza - b.accuratezza || b.risposte - a.risposte);
}

export function perTipo(index: CatalogIndex, tentativi: readonly Tentativo[]): PrioritaTipo[] {
  return prioritaTipi(index, tentativi)
    .filter((r) => r.tentativi > 0)
    .sort((a, b) => b.priorita - a.priorita);
}

export function tipiDeboli(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  quanti = 3,
): PrioritaTipo[] {
  return perTipo(index, tentativi)
    .filter((r) => (r.accuratezza ?? 1) < 1)
    .slice(0, quanti);
}

export function tipiMaiProvati(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
): TipoDomanda[] {
  return prioritaTipi(index, tentativi)
    .filter((r) => r.tentativi === 0)
    .map((r) => r.tipo);
}

export function ultimiTentativi(
  index: CatalogIndex,
  tentativi: readonly Tentativo[],
  filtroTipo: (tipo: TipoDomanda) => boolean,
  quanti = 5,
): Tentativo[] {
  return tentativi
    .filter((t) => {
      if (!valido(t)) return false;
      const tipo = index.tipi.get(t.tipo);
      return tipo !== undefined && filtroTipo(tipo);
    })
    .sort((a, b) => String(b.quando).localeCompare(String(a.quando)))
    .slice(0, quanti);
}

export interface StatTrappola {
  tipo: TipoDomanda;
  codice: string;
  testo: string;
  volte: number;
  erroriDelTipo: number;
}

/**
 * Classifica delle trappole in cui lo studente è caduto.
 * Gli errori con codice "altro" contano solo nel denominatore `erroriDelTipo`.
 */
export function trappole(index: CatalogIndex, tentativi: readonly Tentativo[]): StatTrappola[] {
  const erroriTipo = new Map<string, number>();
  const conteggi = new Map<string, number>();

  for (const t of tentativi) {
    if (t.esito !== 'sbagliata') continue;
    erroriTipo.set(t.tipo, (erroriTipo.get(t.tipo) ?? 0) + 1);
    const testo = testoTrappola(index, t.tipo, t.errore);
    if (!testo || !t.errore) continue;
    const chiave = `${t.tipo}|${t.errore}`;
    conteggi.set(chiave, (conteggi.get(chiave) ?? 0) + 1);
  }

  const out: StatTrappola[] = [];
  for (const [chiave, volte] of conteggi) {
    const sep = chiave.indexOf('|');
    const idTipo = chiave.slice(0, sep);
    const codice = chiave.slice(sep + 1);
    const tipo = index.tipi.get(idTipo);
    const testo = testoTrappola(index, idTipo, codice);
    const erroriDelTipo = erroriTipo.get(idTipo) ?? volte;
    if (!tipo || !testo) continue;
    out.push({ tipo, codice, testo, volte, erroriDelTipo });
  }

  return out.sort(
    (a, b) => b.volte - a.volte || b.volte / b.erroriDelTipo - a.volte / a.erroriDelTipo,
  );
}

export interface AltriNumeri {
  risposteSimulazione: number;
  secondiPerDomanda: number | null;
  bianche: number | null;
  incerte: {
    numero: number;
    giuste: number;
    saldo: number;
  };
}

export function altriNumeri(tentativi: readonly Tentativo[]): AltriNumeri {
  const sim = tentativi.filter((t) => valido(t) && t.modalita === 'simulazione');
  const incerte = sim.filter((t) => t.incerta && t.esito !== 'bianca');
  return {
    risposteSimulazione: sim.length,
    secondiPerDomanda:
      sim.length > 0 ? sim.reduce((s, t) => s + (t.secondi || 0), 0) / sim.length : null,
    bianche: sim.length > 0 ? sim.filter((t) => t.esito === 'bianca').length / sim.length : null,
    incerte: {
      numero: incerte.length,
      giuste: incerte.filter((t) => frazione(t.esito) === 1).length,
      saldo: incerte.reduce((s, t) => s + punti(t.esito), 0),
    },
  };
}

export interface ProntezzaEsame {
  punteggioStimato: number;
  accuratezza: number;
  campione: number;
  sufficiente: boolean;
}

/** Stima del punteggio sullo sbarramento (/30) dalle ultime 30 risposte valide (almeno 5). */
export function prontezzaEsame(
  _index: CatalogIndex,
  tentativi: readonly Tentativo[],
): ProntezzaEsame | null {
  const validi = tentativi
    .filter(valido)
    .sort((a, b) => String(a.quando).localeCompare(String(b.quando)));
  if (validi.length < 5) return null;
  const recenti = validi.slice(-30);
  const mediaPunti = recenti.reduce((s, t) => s + punti(t.esito), 0) / recenti.length;
  const mediaFraz = recenti.reduce((s, t) => s + frazione(t.esito), 0) / recenti.length;
  const domandeEsame = EXAM_RULES.multipleSimulazione + 1;
  const grezzo = mediaPunti * domandeEsame;
  const punteggioStimato = Math.round(Math.min(EXAM_RULES.massimo, Math.max(0, grezzo)) * 10) / 10;
  return {
    punteggioStimato,
    accuratezza: mediaFraz,
    campione: recenti.length,
    sufficiente: punteggioStimato >= EXAM_RULES.soglia,
  };
}

export interface GiornoAttivita {
  giorno: string;
  count: number;
}

/** Conteggio giornaliero delle risposte negli ultimi `giorni` giorni (default 84 = 12 settimane). */
export function attivitaGiornaliera(
  tentativi: readonly Tentativo[],
  giorni = 84,
  oggi: Date | string | number = new Date(),
): GiornoAttivita[] {
  const mappa = new Map<string, number>();
  for (const t of tentativi) {
    if (!valido(t)) continue;
    const d = new Date(t.quando);
    if (Number.isNaN(d.getTime())) continue;
    const g = giornoLocale(d);
    mappa.set(g, (mappa.get(g) ?? 0) + 1);
  }
  const fine = giornoLocale(oggi);
  const out: GiornoAttivita[] = [];
  for (let i = giorni - 1; i >= 0; i--) {
    const g = aggiungiGiorni(fine, -i);
    out.push({ giorno: g, count: mappa.get(g) ?? 0 });
  }
  return out;
}

/** True se ci sono almeno 10 risposte e l'ultimo backup manca o ha più di 14 giorni. */
export function backupScaduto(
  tentativiCount: number,
  lastExportAt: string | null | undefined,
  now = Date.now(),
): boolean {
  if (tentativiCount < 10) return false;
  if (!lastExportAt) return true;
  const t = Date.parse(lastExportAt);
  return Number.isNaN(t) || now - t > 14 * 86_400_000;
}
