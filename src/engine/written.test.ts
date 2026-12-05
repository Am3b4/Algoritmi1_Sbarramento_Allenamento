import { describe, expect, it } from 'vitest';
import { rng } from './rng';
import {
  analizzaPseudocodice,
  componiSimulazioneScritta,
  valutaQuickChecks,
  valutaRubrica,
  valutaRubricaDettagliata,
  votoComplessivoScritto,
  type QuickCheckQuestion,
  type RubricItem,
  type StaticCheckRule,
  type WrittenExercise,
} from './written';

const RUBRIC: RubricItem[] = [
  { id: 'r1', label: 'Pseudocodice corretto e commentato', points: 5 },
  { id: 'r2', label: 'Equazione di ricorrenza giustificata', points: 2 },
  { id: 'r3', label: 'Risoluzione e costo asintotico corretto', points: 3 },
];

const ALL_RULES: StaticCheckRule[] = [
  { kind: 'has-def', label: 'Intestazione def', required: true, hint: 'Usa def f(...):' },
  { kind: 'has-comments', label: 'Commenti', required: false, hint: 'Aggiungi # commenti' },
  { kind: 'no-global', label: 'No global', required: true, hint: 'Niente global' },
  { kind: 'no-division', label: 'No divisioni', required: true, hint: 'Niente /' },
  { kind: 'no-new-node', label: 'No nuovi nodi', required: true, hint: 'Niente Nodo()' },
  { kind: 'no-aux-array', label: 'In loco', required: true, hint: 'Niente array ausiliari' },
  { kind: 'no-mergesort', label: 'No MergeSort', required: true, hint: 'Usa HeapSort' },
  { kind: 'is-recursive', label: 'Ricorsiva', required: true, hint: 'Richiama sé stessa' },
  { kind: 'has-base-case', label: 'Caso base', required: true, hint: 'Gestisci is None o == 0' },
];

describe('written exercise evaluator', () => {
  it('valuta rubrica binaria e rubrica dettagliata a 3 stati', () => {
    expect(valutaRubrica(RUBRIC, ['r1', 'r3'])).toEqual({
      earned: 8,
      max: 10,
      ratio: 0.8,
    });

    expect(
      valutaRubricaDettagliata(RUBRIC, {
        r1: 'full',
        r2: 'partial',
        r3: 'partial',
      }),
    ).toEqual({
      earned: 7.5,
      max: 10,
      ratio: 0.75,
    });

    expect(valutaRubricaDettagliata(RUBRIC, {})).toEqual({
      earned: 0,
      max: 10,
      ratio: 0,
    });
  });

  it('analizza pseudocodice: vuoto -> warn, valido -> pass, violazioni -> fail/warn', () => {
    const emptyRes = analizzaPseudocodice('   ', ALL_RULES);
    expect(emptyRes.every((r) => r.status === 'warn')).toBe(true);

    const goodRecursive = `def visita(r):
    # caso base su nodo vuoto
    if r is None:
        return 0
    # chiamate ricorsive
    return visita(r.fsin) + visita(r.fdes)`;

    const passRes = analizzaPseudocodice(goodRecursive, ALL_RULES);
    expect(passRes.every((r) => r.status === 'pass')).toBe(true);

    const badCode = `def f(A):
    global tot
    mergesort(A)
    b = [0] * len(A)
    nodo = Nodo(1)
    return A[0] / 2`;

    const badRes = analizzaPseudocodice(badCode, ALL_RULES);
    const byKind = new Map(badRes.map((r) => [r.kind, r.status]));
    expect(byKind.get('has-def')).toBe('pass');
    expect(byKind.get('has-comments')).toBe('warn');
    expect(byKind.get('no-global')).toBe('fail');
    expect(byKind.get('no-division')).toBe('fail');
    expect(byKind.get('no-new-node')).toBe('fail');
    expect(byKind.get('no-aux-array')).toBe('fail');
    expect(byKind.get('no-mergesort')).toBe('fail');
    expect(byKind.get('is-recursive')).toBe('fail');
    expect(byKind.get('has-base-case')).toBe('fail');

    const withHelperAndLeaf = `def verifica(r):
    # controlla ricorsivamente tramite helper
    def visita(nodo):
        if nodo.is_leaf:
            return True
        return visita(nodo.figli[0])
    return visita(r)`;

    const helperRes = analizzaPseudocodice(withHelperAndLeaf, [
      { kind: 'is-recursive', label: 'Ricorsiva', required: true, hint: 'Richiama sé stessa' },
      { kind: 'has-base-case', label: 'Caso base', required: true, hint: 'Caso base' },
    ]);
    expect(helperRes.every((r) => r.status === 'pass')).toBe(true);
  });

  it('valuta quickChecks, compone simulazione Parte 2 e calcola voto scritto', () => {
    const checks: QuickCheckQuestion[] = [
      {
        id: 'q1',
        prompt: 'Complessità?',
        options: ['Θ(1)', 'Θ(log n)', 'Θ(n)', 'Θ(n²)'],
        correctIndex: 2,
        explanation: 'Visita lineare.',
      },
      {
        id: 'q2',
        prompt: 'Spazio?',
        options: ['Θ(1)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)'],
        correctIndex: 0,
        explanation: 'In loco.',
      },
    ];
    expect(valutaQuickChecks(checks, { q1: 2, q2: 1 })).toEqual({
      answered: 2,
      correct: 1,
      total: 2,
    });

    const mkEx = (id: string, category: WrittenExercise['category']): WrittenExercise => ({
      id,
      category,
      topic: 'Test',
      title: id,
      difficulty: 1,
      points: 10,
      statement: 'Test',
      examples: [],
      constraints: [],
      hints: [],
      staticRules: [],
      quickChecks: [],
      solution: {
        idea: 'Idea',
        pseudocode: 'def f(): pass',
        complexity: 'Θ(n)',
        spaceComplexity: 'Θ(1)',
      },
      rubric: RUBRIC,
    });

    const sim = componiSimulazioneScritta(
      [mkEx('E1A', 'esercizio-1'), mkEx('E1B', 'esercizio-1'), mkEx('E2A', 'esercizio-2')],
      rng(42),
    );
    expect(sim).toHaveLength(2);
    expect(sim[0]?.category).toBe('esercizio-1');
    expect(sim[1]?.category).toBe('esercizio-2');

    expect(votoComplessivoScritto(24, [8, 7])).toEqual({
      sbarramentoDecimi: 8,
      eserciziTotale: 15,
      votoFinale: 23,
      superato: true,
    });
    expect(votoComplessivoScritto(15, [9, 9]).superato).toBe(false);
  });
});
