import { describe, expect, it } from 'vitest';
import {
  analizzaCorpoDomanda,
  analizzaRiga,
  arrayIntero,
  elementiArray,
  opzioniComeArray,
  trovaArray,
} from './content-parser';

describe('content-parser', () => {
  it('riconosce array validi e ignora indicizzazioni come A[i]', () => {
    expect(elementiArray('3, 5, 4, None, DELETED, …')).toEqual([
      '3',
      '5',
      '4',
      'None',
      'DELETED',
      '…',
    ]);
    expect(elementiArray('')).toEqual([]);
    expect(elementiArray('valore lungo non valido')).toBeNull();

    const testo = 'Con A[i] accedi a [3, 5, 4, 9].';
    const matches = trovaArray(testo);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.elementi).toEqual(['3', '5', '4', '9']);

    expect(arrayIntero('[4, 5, 6]')).toEqual(['4', '5', '6']);
    expect(opzioniComeArray(['[1, 2]', '[2, 1]', '[1, 1]', '[2, 2]'])).toBe(true);
    expect(opzioniComeArray(['[1]', '[2]', '[3]', '[4]'])).toBe(false);
    expect(opzioniComeArray(['[1, 2]', 'nessuno', '[3, 4]', '[5, 6]'])).toBe(false);
  });

  it('mantiene la punteggiatura attaccata agli array ed estrae gli alberi inline', () => {
    const line = analizzaRiga('Heap [3, 5, 4], albero 8(4, 10).');
    expect(line.figures).toHaveLength(1);
    expect(line.parts).toEqual([
      { kind: 'text', value: 'Heap ' },
      { kind: 'array', elementi: ['3', '5', '4'], punctuation: ',' },
      { kind: 'text', value: ' albero ' },
      {
        kind: 'tree',
        notazione: '8(4, 10)',
        nodo: {
          chiave: '8',
          sin: { chiave: '4', sin: null, des: null },
          des: { chiave: '10', sin: null, des: null },
        },
      },
      { kind: 'text', value: '.' },
    ]);
  });

  it('scompone blocchi codice multilinea e albero esplicito della domanda', () => {
    const parsed = analizzaCorpoDomanda({
      testo: 'Osserva la funzione:\n\ndef f(x):\n    return x\n\nSu 5(2, 7):',
      codice: 'f(5)',
      albero: '10(5, -)',
    });

    expect(parsed.blocks).toHaveLength(3);
    expect(parsed.blocks[0]).toEqual({
      kind: 'paragraph',
      parts: [{ kind: 'text', value: 'Osserva la funzione:' }],
    });
    expect(parsed.blocks[1]).toEqual({
      kind: 'code',
      code: 'def f(x):\n    return x',
    });
    expect(parsed.codeBlock).toBe('f(5)');
    expect(parsed.inlineFigures).toHaveLength(1);
    expect(parsed.explicitTree && 'nodo' in parsed.explicitTree).toBe(true);
  });
});
