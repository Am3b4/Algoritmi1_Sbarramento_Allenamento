import { describe, expect, it } from 'vitest';
import { analizzaAlbero, type TreeNode } from '../../src/engine/tree-parser';
import { analizzaPseudocodice } from '../../src/engine/written';
import { WRITTEN_EXERCISES } from './index';

// --- Funzioni di riferimento per verificare esempi e quickChecks via codice ---

function refDiffPrefSuff(A: readonly number[]): number[] {
  const n = A.length;
  const B = new Array<number>(n).fill(0);
  let prefMax = A[0]!;
  for (let i = 0; i < n; i++) {
    if (A[i]! > prefMax) prefMax = A[i]!;
    B[i] = prefMax;
  }
  let suffMin = A[n - 1]!;
  for (let i = n - 1; i >= 0; i--) {
    if (A[i]! < suffMin) suffMin = A[i]!;
    B[i] = B[i]! - suffMin;
  }
  return B;
}

function refFondiBlocchi(blocks: readonly number[][]): number[] {
  let V = blocks.map((b) => [...b]);
  if (V.length === 0) return [];
  const fondiUnici = (x: number[], y: number[]) =>
    Array.from(new Set([...x, ...y])).sort((a, b) => a - b);
  while (V.length > 1) {
    const next: number[][] = [];
    for (let i = 0; i < V.length; i += 2) {
      if (i === V.length - 1) next.push(V[i]!);
      else next.push(fondiUnici(V[i]!, V[i + 1]!));
    }
    V = next;
  }
  return V[0]!;
}

function refCoppiaDifferenza(A: readonly number[], d1: number, d2: number): boolean {
  const sorted = [...A].sort((a, b) => a - b);
  let sx = 0;
  let dx = 1;
  while (dx < sorted.length) {
    if (sx === dx) {
      dx++;
      continue;
    }
    const diff = sorted[dx]! - sorted[sx]!;
    if (diff < d1) dx++;
    else if (diff > d2) sx++;
    else return true;
  }
  return false;
}

function refOrdinaMultipliTre(A: readonly number[]): number[] {
  const out = [...A];
  for (let i = 3; i < out.length; i += 3) {
    const key = out[i]!;
    let j = i - 3;
    while (j >= 0 && out[j]! > key) {
      out[j + 3] = out[j]!;
      j -= 3;
    }
    out[j + 3] = key;
  }
  return out;
}

function refPartizionaIntervallo(A: readonly number[], p: number, q: number): number[] {
  const out = [...A];
  let sx = 0;
  let cur = 0;
  let dx = out.length - 1;
  while (cur <= dx) {
    if (out[cur]! < p) {
      [out[sx], out[cur]] = [out[cur]!, out[sx]!];
      sx++;
      cur++;
    } else if (out[cur]! > q) {
      [out[cur], out[dx]] = [out[dx]!, out[cur]!];
      dx--;
    } else {
      cur++;
    }
  }
  return out;
}

function refContaDominanti(r: TreeNode | null): number {
  if (!r) return 0;
  let tot = refContaDominanti(r.sin) + refContaDominanti(r.des);
  if (r.sin && r.des && Number(r.chiave) > Number(r.sin.chiave) + Number(r.des.chiave)) {
    tot++;
  }
  return tot;
}

function refVerificaSommaBil(r: TreeNode | null): [boolean, number] {
  if (!r) return [true, 0];
  const val = Number(r.chiave);
  if (!r.sin && !r.des) return [true, val];
  const [okS, sS] = refVerificaSommaBil(r.sin);
  const [okD, sD] = refVerificaSommaBil(r.des);
  return [okS && okD && sS === sD, sS + sD + val];
}

function refCamminoCrescente(r: TreeNode | null): boolean {
  if (!r) return false;
  if (!r.sin && !r.des) return true;
  const val = Number(r.chiave);
  if (r.sin && Number(r.sin.chiave) > val && refCamminoCrescente(r.sin)) return true;
  if (r.des && Number(r.des.chiave) > val && refCamminoCrescente(r.des)) return true;
  return false;
}

function refDiffListe(l1: readonly number[], l2: readonly number[]): number[] {
  const set2 = new Set(l2);
  return l1.filter((x) => !set2.has(x));
}

function refRimuoviSuperati(l: readonly number[]): number[] {
  const out: number[] = [];
  let maxDx = -Infinity;
  for (let i = l.length - 1; i >= 0; i--) {
    if (l[i]! >= maxDx) {
      out.push(l[i]!);
      maxDx = l[i]!;
    }
  }
  return out.reverse();
}

describe('banca esercizi Parte 2', () => {
  it('contiene 10 esercizi validi (5 Esercizio 1 + 5 Esercizio 2) con rubrica da 10 punti', () => {
    expect(WRITTEN_EXERCISES).toHaveLength(10);
    expect(WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-1')).toHaveLength(5);
    expect(WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-2')).toHaveLength(5);
    expect(new Set(WRITTEN_EXERCISES.map((e) => e.id)).size).toBe(10);

    for (const ex of WRITTEN_EXERCISES) {
      expect(ex.points).toBe(10);
      const rubricSum = ex.rubric.reduce((s, r) => s + r.points, 0);
      expect(rubricSum, `rubrica ${ex.id}`).toBe(10);

      for (const tree of ex.trees ?? []) {
        expect(analizzaAlbero(tree.notation), `albero ${ex.id}:${tree.label}`).not.toBeNull();
      }

      expect(ex.quickChecks.length, `quickChecks ${ex.id}`).toBeGreaterThanOrEqual(2);
      for (const q of ex.quickChecks) {
        expect(new Set(q.options).size, `opzioni ${q.id}`).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);
      }

      const staticResults = analizzaPseudocodice(ex.solution.pseudocode, ex.staticRules);
      for (const res of staticResults) {
        expect(res.status, `regola ${res.kind} in ${ex.id}`).toBe('pass');
      }
    }
  });

  it('verifica algoritmica degli esempi e dei quickChecks per tutti i 10 esercizi', () => {
    expect(refDiffPrefSuff([4, 1, 7, 2, 5])).toEqual([3, 3, 5, 5, 2]);
    expect(refDiffPrefSuff([6, 6, 6])).toEqual([0, 0, 0]);

    expect(
      refFondiBlocchi([
        [1, 4, 8],
        [2, 4, 9],
        [3, 8, 10],
        [1, 5, 9],
      ]),
    ).toEqual([1, 2, 3, 4, 5, 8, 9, 10]);

    expect(refCoppiaDifferenza([19, 4, 11, 25, 8], 2, 3)).toBe(true);
    expect(refCoppiaDifferenza([19, 4, 11, 25, 8], 1, 2)).toBe(false);

    expect(refOrdinaMultipliTre([15, 99, 7, 3, 42, 8, 10, 1, 6, 2])).toEqual([
      2, 99, 7, 3, 42, 8, 10, 1, 6, 15,
    ]);
    expect(refOrdinaMultipliTre([15, 99, 7, 3, 42, 8, 10])).toEqual([3, 99, 7, 10, 42, 8, 15]);

    const part = refPartizionaIntervallo([9, 2, 5, 1, 7, 4, 12], 4, 7);
    expect(part).toEqual([2, 1, 5, 4, 7, 12, 9]);
    expect(part.slice(0, 2).every((x) => x < 4)).toBe(true);
    expect(part.slice(2, 5).every((x) => x >= 4 && x <= 7)).toBe(true);
    expect(part.slice(5).every((x) => x > 7)).toBe(true);

    expect(refContaDominanti(analizzaAlbero('20(8(3, 2), 9(4, 5))'))).toBe(2);
    expect(refContaDominanti(analizzaAlbero('12(10(6, 7), 4(1, 2))'))).toBe(1);

    expect(refVerificaSommaBil(analizzaAlbero('7(3(1, 1), 5)'))[0]).toBe(true);
    expect(refVerificaSommaBil(analizzaAlbero('10(5(2, 3), 4)'))[0]).toBe(false);
    expect(refVerificaSommaBil(analizzaAlbero('10(5(2, 2), 9)'))[0]).toBe(true);

    expect(refCamminoCrescente(analizzaAlbero('4(8(6, 5), 2(9, 1))'))).toBe(false);
    expect(refCamminoCrescente(analizzaAlbero('4(8(6, 5), 7(3, 12))'))).toBe(true);

    expect(refDiffListe([2, 5, 8, 11], [1, 5, 7, 11, 15])).toEqual([2, 8]);
    expect(refDiffListe([3, 6, 9], [2, 3, 9])).toEqual([6]);

    expect(refRimuoviSuperati([4, 9, 3, 7, 2])).toEqual([9, 7, 2]);
    expect(refRimuoviSuperati([1, 2, 3, 4])).toEqual([4]);
    expect(refRimuoviSuperati([5, 12, 8, 10, 4])).toEqual([12, 10, 4]);
  });
});
