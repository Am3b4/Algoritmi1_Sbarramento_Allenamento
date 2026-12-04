import { describe, expect, it } from 'vitest';
import { extractHeadings, findSheetByLesson, searchTheory, type TheorySheet } from './theory';

const SHEETS: TheorySheet[] = [
  {
    id: 'L01',
    lezione: 1,
    topicId: 'fondamenti.notazione-asintotica',
    title: 'Notazione asintotica',
    area: 'fondamenti',
    markdown: `## Definizioni principali {#definizioni}

Testo su O, Omega e Theta.

### Confronti notevoli {#confronti}

Logaritmi, potenze ed esponenziali.`,
  },
  {
    id: 'L09',
    lezione: 9,
    topicId: 'strutture-dati.heap',
    title: 'Struttura dati: Min-Heap (e heapsort)',
    area: 'strutture-dati',
    markdown: `## Proprietà dell'heap {#proprieta-heap}

Un min-heap mantiene il minimo in radice.`,
  },
];

describe('theory engine', () => {
  it('estrae intestazioni H2/H3 con ancore {#slug}', () => {
    expect(extractHeadings(SHEETS[0]!.markdown)).toEqual([
      { depth: 2, text: 'Definizioni principali', anchor: 'definizioni' },
      { depth: 3, text: 'Confronti notevoli', anchor: 'confronti' },
    ]);
    expect(extractHeadings('## Titolo senza ancora\n# H1 ignorato {#h1}')).toEqual([]);
  });

  it('filtra le schede con ricerca full-text multi-termine', () => {
    expect(searchTheory(SHEETS, '')).toHaveLength(2);
    expect(searchTheory(SHEETS, 'theta confronti').map((s) => s.id)).toEqual(['L01']);
    expect(searchTheory(SHEETS, 'MIN-HEAP radice').map((s) => s.id)).toEqual(['L09']);
    expect(searchTheory(SHEETS, 'inesistente')).toEqual([]);
  });

  it('trova una scheda per numero di lezione', () => {
    expect(findSheetByLesson(SHEETS, 9)?.id).toBe('L09');
    expect(findSheetByLesson(SHEETS, 15)).toBeUndefined();
  });
});
