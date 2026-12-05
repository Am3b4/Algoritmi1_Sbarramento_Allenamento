// Modello, controllo statico, verifiche oggettive e valutazione per gli esercizi scritti Parte 2.

import type { Rng } from './rng';
import { normalizzaDecimi } from './scoring';

export type ExerciseCategory = 'esercizio-1' | 'esercizio-2';

export type StaticRuleKind =
  | 'has-def'
  | 'has-comments'
  | 'no-global'
  | 'no-division'
  | 'no-new-node'
  | 'no-aux-array'
  | 'no-mergesort'
  | 'is-recursive'
  | 'has-base-case';

export interface StaticCheckRule {
  kind: StaticRuleKind;
  label: string;
  required: boolean;
  hint: string;
}

export interface StaticCheckResult {
  kind: StaticRuleKind;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface QuickCheckQuestion {
  id: string;
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type RubricStatus = 'none' | 'partial' | 'full';

export interface RubricItem {
  id: string;
  label: string;
  points: number;
}

export interface WrittenExample {
  input: string;
  output: string;
  note?: string;
}

export interface WrittenTreeExample {
  label: string;
  notation: string;
  expected: string;
}

export interface WrittenExerciseSolution {
  naiveApproach?: string;
  idea: string;
  pseudocode: string;
  recurrence?: string;
  recurrenceSteps?: string;
  complexity: string;
  spaceComplexity: string;
}

export interface WrittenExercise {
  id: string;
  category: ExerciseCategory;
  topic: string;
  title: string;
  difficulty: 1 | 2 | 3;
  points: number;
  statement: string;
  examples: readonly WrittenExample[];
  constraints: readonly string[];
  trees?: readonly WrittenTreeExample[];
  hints: readonly string[];
  staticRules: readonly StaticCheckRule[];
  quickChecks: readonly QuickCheckQuestion[];
  solution: WrittenExerciseSolution;
  rubric: readonly RubricItem[];
}

export interface RubricEvaluation {
  earned: number;
  max: number;
  ratio: number;
}

export interface QuickCheckEvaluation {
  answered: number;
  correct: number;
  total: number;
}

function stripComments(code: string): string {
  return code
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, ''))
    .join('\n');
}

/** Esegue controlli statici euristici sullo pseudocodice dello studente rispetto ai vincoli d'esame. */
export function analizzaPseudocodice(
  code: string,
  rules: readonly StaticCheckRule[],
): StaticCheckResult[] {
  if (!code.trim()) {
    return rules.map((r) => ({
      kind: r.kind,
      label: r.label,
      status: 'warn',
      detail:
        'Scrivi lo pseudocodice qui per il controllo automatico, oppure usa la griglia qui sotto se l’hai svolto su carta.',
    }));
  }

  const lines = code.split(/\r?\n/);
  const codeOnly = stripComments(code);
  const defs = Array.from(codeOnly.matchAll(/^([ \t]*)def\s+([A-Za-z_]\w*)\s*\(/gm));
  const fnName = defs[0]?.[2] ?? null;

  const hasRecursiveSelfCall = defs.some((m) => {
    const indent = m[1]?.length ?? 0;
    const name = m[2];
    if (!name || m.index === undefined) return false;
    const restLines = codeOnly.slice(m.index + m[0].length).split(/\r?\n/);
    // Raccoglie il corpo della funzione fermandosi quando l'indentazione torna <= indent
    const bodyLines: string[] = [];
    for (let i = 1; i < restLines.length; i++) {
      const line = restLines[i] ?? '';
      if (line.trim() === '') continue;
      const lineIndent = /^([ \t]*)/.exec(line)?.[1]?.length ?? 0;
      if (lineIndent <= indent) break;
      bodyLines.push(line);
    }
    const callRe = new RegExp(`\\b${name}\\s*\\(`);
    return callRe.test(bodyLines.join('\n'));
  });

  return rules.map((rule) => {
    let ok = true;
    switch (rule.kind) {
      case 'has-def':
        ok = fnName !== null;
        break;
      case 'has-comments':
        ok = lines.some((l) => /#\s*\S/.test(l));
        break;
      case 'no-global':
        ok = !/\bglobal\b/.test(codeOnly);
        break;
      case 'no-division':
        ok = !/\/\/|\//.test(codeOnly);
        break;
      case 'no-new-node':
        ok = !/\b(?:Nodo|Node)\s*\(/.test(codeOnly);
        break;
      case 'no-aux-array':
        ok = !/(?:\[[^\]]*\]\s*\*|\.append\s*\(|\blist\s*\()/.test(codeOnly);
        break;
      case 'no-mergesort':
        ok = !/merge\s*_?sort/i.test(codeOnly);
        break;
      case 'is-recursive':
        ok = hasRecursiveSelfCall;
        break;
      case 'has-base-case':
        ok = /\b(?:is\s+None|==\s*None|==\s*NULL|is\s+NULL|==\s*0|<=\s*1)\b|\.is_leaf\b/.test(
          codeOnly,
        );
        break;
    }

    if (ok) {
      return {
        kind: rule.kind,
        label: rule.label,
        status: 'pass',
        detail: 'Verifica superata.',
      };
    }

    return {
      kind: rule.kind,
      label: rule.label,
      status: rule.required ? 'fail' : 'warn',
      detail: rule.hint,
    };
  });
}

/** Valuta le risposte alle verifiche oggettive rapide dell'esercizio. */
export function valutaQuickChecks(
  checks: readonly QuickCheckQuestion[],
  answers: Readonly<Record<string, number>>,
): QuickCheckEvaluation {
  let answered = 0;
  let correct = 0;
  for (const q of checks) {
    const chosen = answers[q.id];
    if (chosen !== undefined) {
      answered++;
      if (chosen === q.correctIndex) correct++;
    }
  }
  return { answered, correct, total: checks.length };
}

/** Calcola il punteggio su rubrica a checklist binaria (retrocompatibile). */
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

/** Calcola il punteggio pesato con stati 'none' | 'partial' | 'full' (arrotondato a 0.5). */
export function valutaRubricaDettagliata(
  rubric: readonly RubricItem[],
  statuses: Readonly<Record<string, RubricStatus>>,
): RubricEvaluation {
  let earned = 0;
  let max = 0;
  for (const item of rubric) {
    max += item.points;
    const st = statuses[item.id] ?? 'none';
    if (st === 'full') earned += item.points;
    else if (st === 'partial') earned += item.points / 2;
  }
  const rounded = Math.round(earned * 2) / 2;
  return {
    earned: rounded,
    max,
    ratio: max > 0 ? rounded / max : 0,
  };
}

export type WrittenRandomSource = Rng | (() => number);

function toRandFn(source: WrittenRandomSource = Math.random): () => number {
  return typeof source === 'function' ? source : () => source.next();
}

/** Estrae una simulazione Parte 2: 1 esercizio di tipo 1 + 1 esercizio di tipo 2. */
export function componiSimulazioneScritta(
  exercises: readonly WrittenExercise[],
  random: WrittenRandomSource = Math.random,
): WrittenExercise[] {
  const rand = toRandFn(random);
  const part1 = exercises.filter((e) => e.category === 'esercizio-1');
  const part2 = exercises.filter((e) => e.category === 'esercizio-2');
  const out: WrittenExercise[] = [];
  if (part1.length > 0) {
    const picked = part1[Math.floor(rand() * part1.length)];
    if (picked) out.push(picked);
  }
  if (part2.length > 0) {
    const picked = part2[Math.floor(rand() * part2.length)];
    if (picked) out.push(picked);
  }
  return out;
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
