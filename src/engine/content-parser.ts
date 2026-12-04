// Parsing puro dei contenuti di una domanda: blocchi testo/codice, alberi e array inline.

import { analizzaAlbero, trovaAlberi, type TreeNode } from './tree-parser';
import type { Domanda } from './types';

const ELEMENTO =
  /^(?:[−-]?\d+(?:[.,]\d+)?|None|DELETED|True|False|'[^']*'|"[^"]*"|…|\.\.\.|[A-Za-z]\w{0,3}|\d+[a-z]|n [−+-] \d+)$/;

export interface ArrayMatch {
  inizio: number;
  fine: number;
  elementi: string[];
}

export interface InlineFigure {
  nodo: TreeNode;
  notazione: string;
}

export type InlinePart =
  | { kind: 'text'; value: string }
  | { kind: 'tree'; notazione: string; nodo: TreeNode }
  | { kind: 'array'; elementi: string[]; punctuation?: string };

export interface ParsedLine {
  parts: InlinePart[];
  figures: InlineFigure[];
}

export type QuestionBlock =
  { kind: 'code'; code: string } | { kind: 'paragraph'; parts: InlinePart[] };

export interface ParsedQuestionBody {
  blocks: QuestionBlock[];
  codeBlock: string | null;
  explicitTree: { nodo: TreeNode; notazione: string } | { rawCode: string } | null;
  inlineFigures: InlineFigure[];
}

export function elementiArray(interno: string): string[] | null {
  if (!interno.trim()) return [];
  const elementi = interno.split(',').map((e) => e.trim());
  return elementi.every((e) => ELEMENTO.test(e)) ? elementi : null;
}

/** Array scritti nel testo come [3, 5, 4]; esclude indicizzazioni come A[i]. */
export function trovaArray(testo: string, minimo = 3): ArrayMatch[] {
  const trovati: ArrayMatch[] = [];
  const quadre = /\[([^[\]]*)\]/g;
  for (let m: RegExpExecArray | null; (m = quadre.exec(testo));) {
    if (m.index > 0 && /[\w)\]]/.test(testo[m.index - 1] ?? '')) continue;
    const elementi = elementiArray(m[1] ?? '');
    if (elementi && elementi.length >= minimo) {
      trovati.push({ inizio: m.index, fine: m.index + m[0].length, elementi });
    }
  }
  return trovati;
}

export function arrayIntero(testo: string): string[] | null {
  const m = /^\[([^[\]]*)\]$/.exec(testo.trim());
  return m ? elementiArray(m[1] ?? '') : null;
}

/** Le quattro opzioni si rendono a celle solo se sono tutte array e almeno una ha >= 2 elementi. */
export function opzioniComeArray(opzioni: readonly string[]): boolean {
  const letti = opzioni.map(arrayIntero);
  return letti.every((a): a is string[] => a !== null) && letti.some((a) => a.length >= 2);
}

/** Analizza una riga di testo estraendo segmenti testuali, alberi inline e array. */
export function analizzaRiga(testo: string, conArray = true): ParsedLine {
  type Piece =
    | { inizio: number; fine: number; genere: 'albero'; nodo: TreeNode }
    | { inizio: number; fine: number; genere: 'array'; elementi: string[] };

  const pezzi: Piece[] = trovaAlberi(testo).map((a) => ({
    inizio: a.inizio,
    fine: a.fine,
    genere: 'albero' as const,
    nodo: a.nodo,
  }));

  if (conArray) {
    for (const a of trovaArray(testo)) {
      if (!pezzi.some((p) => a.inizio < p.fine && a.fine > p.inizio)) {
        pezzi.push({ inizio: a.inizio, fine: a.fine, genere: 'array', elementi: a.elementi });
      }
    }
  }
  pezzi.sort((a, b) => a.inizio - b.inizio);

  const parts: InlinePart[] = [];
  const figures: InlineFigure[] = [];
  let posizione = 0;

  for (const p of pezzi) {
    if (p.inizio > posizione) {
      parts.push({ kind: 'text', value: testo.slice(posizione, p.inizio) });
    }
    const originale = testo.slice(p.inizio, p.fine);
    if (p.genere === 'albero') {
      parts.push({ kind: 'tree', notazione: originale, nodo: p.nodo });
      figures.push({ nodo: p.nodo, notazione: originale });
      posizione = p.fine;
    } else {
      const nextChar = testo[p.fine] ?? '';
      if (/[.,;:)]/.test(nextChar)) {
        parts.push({ kind: 'array', elementi: p.elementi, punctuation: nextChar });
        posizione = p.fine + 1;
      } else {
        parts.push({ kind: 'array', elementi: p.elementi });
        posizione = p.fine;
      }
    }
  }

  if (posizione < testo.length) {
    parts.push({ kind: 'text', value: testo.slice(posizione) });
  }

  return { parts, figures };
}

/** Scompone testo, codice ed eventuale albero di una domanda in blocchi pronti al rendering. */
export function analizzaCorpoDomanda(
  domanda: Pick<Domanda, 'testo' | 'codice' | 'albero'>,
): ParsedQuestionBody {
  const blocks: QuestionBlock[] = [];
  const inlineFigures: InlineFigure[] = [];

  for (const blocco of domanda.testo.split(/\n{2,}/)) {
    if (blocco.includes('\n')) {
      blocks.push({ kind: 'code', code: blocco });
    } else {
      const parsed = analizzaRiga(blocco, true);
      blocks.push({ kind: 'paragraph', parts: parsed.parts });
      inlineFigures.push(...parsed.figures);
    }
  }

  let explicitTree: ParsedQuestionBody['explicitTree'] = null;
  if (domanda.albero) {
    const nodo = analizzaAlbero(domanda.albero);
    explicitTree = nodo ? { nodo, notazione: domanda.albero } : { rawCode: domanda.albero };
  }

  return {
    blocks,
    codeBlock: domanda.codice || null,
    explicitTree,
    inlineFigures,
  };
}
