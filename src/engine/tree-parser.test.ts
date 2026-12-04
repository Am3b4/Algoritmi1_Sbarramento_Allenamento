import { describe, expect, it } from 'vitest';
import { alberoIntero, analizzaAlbero, layoutAlbero, trovaAlberi } from './tree-parser';

describe('tree-parser', () => {
  it('analizza alberi in notazione k(S, D) con vuoti e chiavi negative', () => {
    const t = analizzaAlbero('8(4(-5, -), 10)');
    expect(t).toEqual({
      chiave: '8',
      sin: {
        chiave: '4',
        sin: { chiave: '-5', sin: null, des: null },
        des: null,
      },
      des: { chiave: '10', sin: null, des: null },
    });

    expect(analizzaAlbero('42')).toEqual({ chiave: '42', sin: null, des: null });
    expect(analizzaAlbero('8(4, )')).toBeNull();
    expect(analizzaAlbero('8(4 5)')).toBeNull();
    expect(analizzaAlbero('8(4, 5) extra')).toBeNull();
  });

  it('trova alberi inline ignorando chiamate di funzione e ricorrenze', () => {
    const testo = 'Dati f2(1, 2), T(n) = 2T(n/2) e l’albero 8(4(2, -), 10), verifica.';
    const trovati = trovaAlberi(testo);
    expect(trovati).toHaveLength(1);
    expect(testo.slice(trovati[0]!.inizio, trovati[0]!.fine)).toBe('8(4(2, -), 10)');

    expect(alberoIntero('8(4(2, -), 10)')).not.toBeNull();
    expect(alberoIntero('Albero 8(4, 10)')).toBeNull();
  });

  it('calcola coordinate distinte per figlio sinistro vs destro e scala piccolo', () => {
    const soloSin = analizzaAlbero('8(4, -)')!;
    const soloDes = analizzaAlbero('8(-, 4)')!;
    const lSin = layoutAlbero(soloSin);
    const lDes = layoutAlbero(soloDes);

    const radSin = lSin.nodes.find((n) => n.chiave === '8')!;
    const figSin = lSin.nodes.find((n) => n.chiave === '4')!;
    expect(figSin.cx).toBeLessThan(radSin.cx);
    expect(lSin.edges).toHaveLength(1);

    const radDes = lDes.nodes.find((n) => n.chiave === '8')!;
    const figDes = lDes.nodes.find((n) => n.chiave === '4')!;
    expect(figDes.cx).toBeGreaterThan(radDes.cx);

    const piccolo = layoutAlbero(analizzaAlbero('1000(500, 1500)')!, { piccolo: true });
    expect(piccolo.radius).toBe(15);
    expect(piccolo.nodes).toHaveLength(3);
    expect(piccolo.edges).toHaveLength(2);
    expect(piccolo.width).toBeGreaterThan(0);
    expect(piccolo.height).toBeGreaterThan(0);
  });
});
