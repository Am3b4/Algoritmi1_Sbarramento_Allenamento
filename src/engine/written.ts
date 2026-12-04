// Modello e valutazione pura per gli esercizi scritti della Parte 2 (da Esami/).

import { normalizzaDecimi } from './scoring';

export interface RubricItem {
  id: string;
  label: string;
  points: number;
}

export interface WrittenExerciseSolution {
  idea: string;
  pseudocode: string;
  recurrence?: string;
  complexity: string;
}

export interface WrittenExercise {
  id: string;
  topic: string;
  title: string;
  points: number;
  statement: string;
  constraints: readonly string[];
  tree?: string;
  hints: readonly string[];
  solution: WrittenExerciseSolution;
  rubric: readonly RubricItem[];
}

export interface RubricEvaluation {
  earned: number;
  max: number;
  ratio: number;
}

/** Calcola il punteggio maturato su una griglia di autovalutazione (es. 0..10 punti). */
export function valutaRubrica(
  rubric: readonly RubricItem[],
  checkedIds: ReadonlySet<string> | readonly string[],
): RubricEvaluation {
  const checked = checkedIds instanceof Set ? checkedIds : new Set(checkedIds);
  let earned = 0;
  let max = 0;
  for (const item of rubric) {
    max += item.points;
    if (checked.has(item.id)) earned += item.points;
  }
  return {
    earned,
    max,
    ratio: max > 0 ? earned / max : 0,
  };
}

export interface VotoScrittoComplessivo {
  sbarramentoDecimi: number;
  eserciziTotale: number;
  votoFinale: number;
  superato: boolean;
}

/**
 * Combina sbarramento (normalizzato in decimi, max 10) + punteggio degli esercizi (max 20)
 * per stimare il voto complessivo dello scritto su 30 (sufficienza >= 18).
 */
export function votoComplessivoScritto(
  sbarramentoSu30: number,
  puntiEsercizi: readonly number[],
): VotoScrittoComplessivo {
  const sbarramentoDecimi = normalizzaDecimi(sbarramentoSu30);
  const eserciziTotale = Math.max(
    0,
    Math.min(20, Math.round(puntiEsercizi.reduce((s, p) => s + p, 0) * 10) / 10),
  );
  const votoFinale = Math.round((sbarramentoDecimi + eserciziTotale) * 10) / 10;
  return {
    sbarramentoDecimi,
    eserciziTotale,
    votoFinale,
    superato: sbarramentoSu30 >= 18 && votoFinale >= 18,
  };
}
