import { describe, expect, it } from 'vitest';
import { valutaRubrica, votoComplessivoScritto, type RubricItem } from './written';

const RUBRIC: RubricItem[] = [
  { id: 'r1', label: 'Pseudocodice corretto e commentato', points: 5 },
  { id: 'r2', label: 'Equazione di ricorrenza giustificata', points: 2 },
  { id: 'r3', label: 'Risoluzione e costo asintotico corretto', points: 3 },
];

describe('written exercise evaluator', () => {
  it('valuta una rubrica con Set o array di ID spuntati', () => {
    expect(valutaRubrica(RUBRIC, ['r1', 'r3'])).toEqual({
      earned: 8,
      max: 10,
      ratio: 0.8,
    });
    expect(valutaRubrica(RUBRIC, new Set())).toEqual({
      earned: 0,
      max: 10,
      ratio: 0,
    });
    expect(valutaRubrica([], ['r1'])).toEqual({
      earned: 0,
      max: 0,
      ratio: 0,
    });
  });

  it('calcola il voto complessivo combinando sbarramento in decimi ed esercizi', () => {
    expect(votoComplessivoScritto(24, [8, 7])).toEqual({
      sbarramentoDecimi: 8,
      eserciziTotale: 15,
      votoFinale: 23,
      superato: true,
    });

    // Sbarramento sotto 18 non fa superare lo scritto anche se somma >= 18
    expect(votoComplessivoScritto(15, [9, 9])).toEqual({
      sbarramentoDecimi: 5,
      eserciziTotale: 18,
      votoFinale: 23,
      superato: false,
    });
  });
});
