// Calcolo esiti, punti, riepiloghi simulazione, normalizzazione e durata DSA.

import {
  EXAM_RULES,
  type Domanda,
  type EsitoTentativo,
  type ModalitaSessione,
  type RiepilogoCalcolato,
  type Tentativo,
} from './types';

/** Punti del test: +2 giusta, -1 sbagliata, 0 in bianco; per le aperte 0/1/2. */
export function punti(esito: EsitoTentativo | string): number {
  if (esito === 'giusta') return 2;
  if (esito === 'sbagliata') return -1;
  const m = /^aperta-(\d)$/.exec(esito);
  return m ? Number(m[1]) : 0;
}

/** Peso per l'accuratezza: 1 giusta o aperta-2, 0.5 aperta-1, 0 il resto. */
export function frazione(esito: EsitoTentativo | string): number {
  if (esito === 'giusta' || esito === 'aperta-2') return 1;
  return esito === 'aperta-1' ? 0.5 : 0;
}

/** Per il ripasso contano come errori anche le risposte in bianco e le aperte non piene. */
export function daRipassare(esito: EsitoTentativo | string): boolean {
  return esito !== 'giusta' && esito !== 'aperta-2';
}

/** Un tentativo ancora da autovalutare non entra nelle statistiche. */
export function valido(tentativo: Pick<Tentativo, 'daValutare'>): boolean {
  return !tentativo.daValutare;
}

export interface CreaTentativoInput {
  scelta?: number | null;
  incerta?: boolean;
  testo?: string;
  punti?: 0 | 1 | 2 | null;
  secondi: number;
  modalita: ModalitaSessione;
  sessione: string;
  quando: string;
}

/** Costruisce il record tentativo per una risposta multipla o aperta. */
export function creaTentativo(domanda: Domanda, input: CreaTentativoInput): Tentativo {
  const {
    scelta = null,
    incerta = false,
    testo = '',
    punti: votoAperta = null,
    secondi,
    modalita,
    sessione,
    quando,
  } = input;

  const t: Tentativo = {
    domanda: domanda.id,
    tipo: domanda.tipo,
    esito: 'bianca',
    errore: null,
    secondi,
    modalita,
    sessione,
    quando,
  };

  if (domanda.formato === 'multipla') {
    if (scelta != null) {
      t.scelta = scelta;
      if (scelta === domanda.corretta) {
        t.esito = 'giusta';
      } else {
        t.esito = 'sbagliata';
        t.errore = domanda.errori[scelta] ?? 'altro';
      }
    }
  } else {
    if (testo.trim()) t.risposta = testo;
    if (votoAperta != null) {
      t.esito = `aperta-${votoAperta}`;
    } else if (testo.trim()) {
      t.esito = 'aperta-0';
      t.daValutare = true;
    }
  }

  if (incerta) t.incerta = true;
  return t;
}

/** Punteggio e conteggi di una simulazione dai suoi tentativi. */
export function riepilogoSimulazione(tentativi: readonly Tentativo[]): RiepilogoCalcolato {
  let punteggio = 0;
  let giuste = 0;
  let sbagliate = 0;
  let bianche = 0;
  let aperta: number | null = null;
  let apertaDaValutare = false;

  for (const t of tentativi) {
    punteggio += punti(t.esito);
    if (t.esito === 'giusta') giuste++;
    else if (t.esito === 'sbagliata') sbagliate++;
    else if (t.esito === 'bianca') bianche++;
    else aperta = punti(t.esito);

    if (t.daValutare) apertaDaValutare = true;
  }

  return {
    punteggio,
    giuste,
    sbagliate,
    bianche,
    aperta,
    apertaDaValutare,
    superata: punteggio >= EXAM_RULES.soglia,
  };
}

/** Normalizza il punteggio sbarramento su 10 (al più 1 decimale, limitato in [0, 10]). */
export function normalizzaDecimi(punteggio: number): number {
  const clamped = Math.max(0, Math.min(EXAM_RULES.massimo, punteggio));
  return Math.round((clamped / EXAM_RULES.massimo) * 100) / 10;
}

/** Durata simulazione in secondi tenendo conto del tempo aggiuntivo DSA (+30%). */
export function durataSimulazioneSecondi(minuti: number, dsaExtraTime: boolean): number {
  const base = Math.max(1, Math.round(minuti)) * 60;
  return dsaExtraTime ? Math.round(base * EXAM_RULES.dsaMultiplier) : base;
}
