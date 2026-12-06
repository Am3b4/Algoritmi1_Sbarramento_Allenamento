// Tipi condivisi, regole d'esame e indicizzazione pura del catalogo.

export const EXAM_RULES = {
  soglia: 18,
  massimo: 30,
  minutiSimulazione: 15,
  dsaMultiplier: 1.3,
  multipleSimulazione: 14,
  pesi: { alta: 3, media: 1.5, bassa: 0.5 } as const,
  maxPerLezione: 2,
  minLezioni: 10,
  ripasso: {
    domande: 10,
    inScadenza: 6,
    intervalli: [1, 3, 7] as const,
    ultimi: 10,
    maxAperte: 1,
  } as const,
} as const;

export type Frequenza = 'alta' | 'media' | 'bassa';
export type FormatoDomanda = 'multipla' | 'aperta';
export type ModalitaSessione = 'simulazione' | 'allenamento' | 'ripasso';
export type EsitoTentativo =
  'giusta' | 'sbagliata' | 'bianca' | 'aperta-0' | 'aperta-1' | 'aperta-2';

export interface LezioneMeta {
  numero: number;
  titolo: string;
  domande?: string | null;
}

export interface TipoDomanda {
  id: string;
  lezione: number;
  titolo: string;
  argomento: string;
  formato: FormatoDomanda;
  frequenza: Frequenza;
  difficolta: 1 | 2 | 3;
  trappole: readonly string[];
}

interface DomandaBase {
  id: string;
  tipo: string;
  difficolta: 1 | 2 | 3;
  testo: string;
  codice: string | null;
  albero: string | null;
  spiegazione: string;
}

export interface DomandaMultipla extends DomandaBase {
  formato: 'multipla';
  opzioni: readonly [string, string, string, string] | readonly string[];
  corretta: number;
  errori: readonly (string | null)[];
}

export interface DomandaAperta extends DomandaBase {
  formato: 'aperta';
  soluzione: string;
  controlli: readonly string[];
}

export type Domanda = DomandaMultipla | DomandaAperta;

export interface CatalogoRaw {
  versione?: number;
  lezioni: readonly LezioneMeta[];
  tipi: readonly TipoDomanda[];
}

export interface FileDomandeRaw {
  lezione: number;
  domande: readonly Domanda[];
}

export interface CatalogIndex {
  lezioni: readonly LezioneMeta[];
  tipi: ReadonlyMap<string, TipoDomanda>;
  domande: ReadonlyMap<string, Domanda>;
  perTipo: ReadonlyMap<string, readonly Domanda[]>;
}

export interface Tentativo {
  domanda: string;
  tipo: string;
  esito: EsitoTentativo;
  errore: string | null;
  scelta?: number;
  risposta?: string;
  incerta?: boolean;
  daValutare?: boolean;
  secondi: number;
  modalita: ModalitaSessione;
  sessione: string;
  quando: string;
}

export interface RiepilogoCalcolato {
  punteggio: number;
  giuste: number;
  sbagliate: number;
  bianche: number;
  aperta: number | null;
  apertaDaValutare: boolean;
  superata: boolean;
}

export interface SimulazioneRecord extends RiepilogoCalcolato {
  sessione: string;
  quando: string;
  secondi: number;
  durata: number;
  tempoScaduto: boolean;
  domande: readonly string[];
  seed?: number;
  condivisa?: boolean;
}

export interface ImpostazioniUtente {
  minuti: number;
  dsaExtraTime: boolean;
}

/** Costruisce un indice immutabile di lezioni, tipi e domande senza stato globale. */
export function buildCatalogIndex(
  catalogo: CatalogoRaw,
  files: readonly (FileDomandeRaw | null | undefined)[],
): CatalogIndex {
  const lezioni: LezioneMeta[] = catalogo.lezioni.map((l) => ({
    numero: l.numero,
    titolo: l.titolo,
    domande: l.domande ?? null,
  }));
  const tipi = new Map<string, TipoDomanda>();
  for (const t of catalogo.tipi) {
    tipi.set(t.id, t);
  }
  const domande = new Map<string, Domanda>();
  const perTipo = new Map<string, Domanda[]>();
  for (const file of files) {
    if (!file?.domande) continue;
    for (const d of file.domande) {
      if (!tipi.has(d.tipo)) continue;
      domande.set(d.id, d);
      const list = perTipo.get(d.tipo);
      if (list) list.push(d);
      else perTipo.set(d.tipo, [d]);
    }
  }
  return { lezioni, tipi, domande, perTipo };
}

export function titoloLezione(index: CatalogIndex, numero: number): string {
  return index.lezioni.find((l) => l.numero === numero)?.titolo ?? `Lezione ${numero}`;
}

/** Testo della trappola E1, E2, ... di un tipo; null per "altro" o codici sconosciuti. */
export function testoTrappola(
  index: CatalogIndex,
  idTipo: string,
  codice: string | null | undefined,
): string | null {
  const m = /^E(\d+)$/.exec(codice ?? '');
  if (!m) return null;
  const idx = Number(m[1]) - 1;
  return index.tipi.get(idTipo)?.trappole[idx] ?? null;
}

/** Tipi che hanno almeno una domanda, nell'ordine del catalogo. */
export function tipiConDomande(index: CatalogIndex): TipoDomanda[] {
  const out: TipoDomanda[] = [];
  for (const t of index.tipi.values()) {
    if (index.perTipo.has(t.id)) out.push(t);
  }
  return out;
}

/** Chiave univoca di un argomento (lo stesso nome può comparire in lezioni diverse). */
export function chiaveArgomento(tipo: Pick<TipoDomanda, 'lezione' | 'argomento'>): string {
  return `${tipo.lezione}|${tipo.argomento}`;
}
