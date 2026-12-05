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

function refContaIntervallo(A: readonly number[], a: number, b: number): number {
  const n = A.length;
  if (a > b || n === 0) return 0;
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (A[mid]! < a) lo = mid + 1;
    else hi = mid;
  }
  const sx = lo;
  lo = sx;
  hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (A[mid]! <= b) lo = mid + 1;
    else hi = mid;
  }
  return lo - sx;
}

function refCountingSortEsteso(A: readonly number[]): number[] {
  const n = A.length;
  if (n === 0) return [];
  let m = A[0]!;
  let M = A[0]!;
  for (let i = 1; i < n; i++) {
    if (A[i]! < m) m = A[i]!;
    if (A[i]! > M) M = A[i]!;
  }
  const k = M - m + 1;
  const C = new Array<number>(k).fill(0);
  for (const x of A) C[x - m] = (C[x - m] ?? 0) + 1;
  for (let j = 1; j < k; j++) C[j] = (C[j] ?? 0) + (C[j - 1] ?? 0);
  const B = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    const idx = A[i]! - m;
    C[idx] = (C[idx] ?? 0) - 1;
    B[C[idx]!] = A[i]!;
  }
  return B;
}

function refMaxTrattoCrescente(A: readonly number[]): number {
  const n = A.length;
  if (n === 0) return 0;
  let corr = 1;
  let best = 1;
  for (let i = 1; i < n; i++) {
    if (A[i]! > A[i - 1]!) {
      corr++;
      if (corr > best) best = corr;
    } else {
      corr = 1;
    }
  }
  return best;
}

function refKMinimiHeap(input: readonly number[], k: number): number[] {
  const A = [...input];
  const n = A.length;
  const scendi = (i: number, size: number) => {
    while (true) {
      const sx = 2 * i + 1;
      const dx = 2 * i + 2;
      let piccolo = i;
      if (sx < size && A[sx]! < A[piccolo]!) piccolo = sx;
      if (dx < size && A[dx]! < A[piccolo]!) piccolo = dx;
      if (piccolo === i) break;
      [A[i], A[piccolo]] = [A[piccolo]!, A[i]!];
      i = piccolo;
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) scendi(i, n);
  const ris: number[] = [];
  let size = n;
  for (let step = 0; step < Math.min(k, n); step++) {
    ris.push(A[0]!);
    size--;
    A[0] = A[size]!;
    scendi(0, size);
  }
  return ris;
}

function refSeparaPariDispari(l: readonly number[]): [number[], number[]] {
  const pari: number[] = [];
  const dispari: number[] = [];
  for (let i = 0; i < l.length; i++) {
    if (i % 2 === 0) pari.push(l[i]!);
    else dispari.push(l[i]!);
  }
  return [pari, dispari];
}

function refVerificaBst(
  r: TreeNode | null,
  limInf: number | null = null,
  limSup: number | null = null,
): boolean {
  if (!r) return true;
  const val = Number(r.chiave);
  if (limInf !== null && val <= limInf) return false;
  if (limSup !== null && val >= limSup) return false;
  return refVerificaBst(r.sin, limInf, val) && refVerificaBst(r.des, val, limSup);
}

function refVerificaAvl(r: TreeNode | null): [boolean, number] {
  if (!r) return [true, 0];
  const [okS, hS] = refVerificaAvl(r.sin);
  const [okD, hD] = refVerificaAvl(r.des);
  const ok = okS && okD && Math.abs(hS - hD) <= 1;
  return [ok, 1 + Math.max(hS, hD)];
}

function refSommaIntervallo(r: TreeNode | null, a: number, b: number): number {
  if (!r) return 0;
  const val = Number(r.chiave);
  if (val < a) return refSommaIntervallo(r.des, a, b);
  if (val > b) return refSommaIntervallo(r.sin, a, b);
  return val + refSommaIntervallo(r.sin, a, b) + refSommaIntervallo(r.des, a, b);
}

function serializzaAlbero(r: TreeNode | null): string {
  if (!r) return '-';
  if (!r.sin && !r.des) return String(r.chiave);
  return `${r.chiave}(${serializzaAlbero(r.sin)}, ${serializzaAlbero(r.des)})`;
}

function refRimuoviSemplici(r: TreeNode | null): TreeNode | null {
  if (!r) return null;
  const sin = refRimuoviSemplici(r.sin);
  const des = refRimuoviSemplici(r.des);
  if (!sin && des) return des;
  if (!des && sin) return sin;
  return { chiave: r.chiave, sin, des };
}

interface BTreeMockNode {
  chiavi: number[];
  figli: BTreeMockNode[];
  isLeaf: boolean;
}

function refVerificaLivelloFoglie(r: BTreeMockNode | null): [boolean, number] {
  if (!r) return [true, -1];
  if (r.isLeaf) return [true, 0];
  let okTot = true;
  let hRef: number | null = null;
  let hMax = 0;
  for (const c of r.figli) {
    const [okC, hC] = refVerificaLivelloFoglie(c);
    if (!okC) okTot = false;
    if (hRef === null) hRef = hC;
    else if (hC !== hRef) okTot = false;
    if (hC > hMax) hMax = hC;
  }
  return [okTot, hMax + 1];
}

function refAltezzaEMinimo(r: BTreeMockNode | null): [number, number | null] {
  if (!r || r.chiavi.length === 0) return [-1, null];
  if (r.isLeaf) return [0, r.chiavi[0]!];
  const [h, minVal] = refAltezzaEMinimo(r.figli[0] ?? null);
  return [h + 1, minVal];
}

function refVerificaEConta(r: BTreeMockNode | null, t: number, isRoot = true): [boolean, number] {
  if (!r) return [true, 0];
  const k = r.chiavi.length;
  const minK = isRoot ? 1 : t - 1;
  let ok = k >= minK && k <= 2 * t - 1;
  if (r.isLeaf) {
    if (r.figli.length !== 0) ok = false;
    return [ok, k];
  }
  if (r.figli.length !== k + 1) ok = false;
  let tot = k;
  for (const c of r.figli) {
    const [okC, cntC] = refVerificaEConta(c, t, false);
    if (!okC) ok = false;
    tot += cntC;
  }
  return [ok, tot];
}

describe('banca esercizi Parte 2', () => {
  it('contiene 22 esercizi validi (10 Esercizio 1 + 12 Esercizio 2) con rubrica da 10 punti', () => {
    expect(WRITTEN_EXERCISES).toHaveLength(22);
    expect(WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-1')).toHaveLength(10);
    expect(WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-2')).toHaveLength(12);
    expect(new Set(WRITTEN_EXERCISES.map((e) => e.id)).size).toBe(22);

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

    expect(refContaIntervallo([2, 5, 5, 8, 10, 10, 10, 14, 19], 5, 10)).toBe(6);
    expect(refContaIntervallo([1, 3, 7, 12], 4, 6)).toBe(0);
    expect(refContaIntervallo([1, 4, 4, 4, 9, 13, 15], 4, 10)).toBe(4);

    expect(refCountingSortEsteso([2, -3, 0, -3, 4, 0])).toEqual([-3, -3, 0, 0, 2, 4]);
    expect(refCountingSortEsteso([-5, -1, -5, -2])).toEqual([-5, -5, -2, -1]);

    expect(refMaxTrattoCrescente([7, 2, 5, 9, 9, 1, 4, 6, 11, 3])).toBe(4);
    expect(refMaxTrattoCrescente([10, 8, 5, 2])).toBe(1);
    expect(refMaxTrattoCrescente([3, 6, 6, 8, 12, 15, 2])).toBe(4);
    expect(refMaxTrattoCrescente([])).toBe(0);

    expect(refKMinimiHeap([18, 7, 25, 3, 14, 9, 11], 3)).toEqual([3, 7, 9]);
    expect(refKMinimiHeap([40, 12, 12, 5, 28], 2)).toEqual([5, 12]);

    expect(refSeparaPariDispari([10, 20, 30, 40, 50])).toEqual([
      [10, 30, 50],
      [20, 40],
    ]);
    expect(refSeparaPariDispari([7])).toEqual([[7], []]);
    expect(refSeparaPariDispari([4, 9, 1, 6, 8, 2])).toEqual([
      [4, 1, 8],
      [9, 6, 2],
    ]);

    expect(refVerificaBst(analizzaAlbero('15(8(3, 12), 24(19, 30))'))).toBe(true);
    expect(refVerificaBst(analizzaAlbero('15(8(3, 17), 24(19, 30))'))).toBe(false);

    expect(refVerificaAvl(analizzaAlbero('14(7(3, 10(9, -)), 22(18, 28))'))).toEqual([true, 4]);
    expect(refVerificaAvl(analizzaAlbero('14(7(3(1, -), -), 22)'))).toEqual([false, 4]);

    const bst = analizzaAlbero('20(10(4, 16(12, 18)), 35(25, 42))');
    expect(refSommaIntervallo(bst, 11, 26)).toBe(91);
    expect(refSommaIntervallo(bst, 21, 30)).toBe(25);

    expect(
      serializzaAlbero(refRimuoviSemplici(analizzaAlbero('10(5(-, 8(6, 9)), 20(15(-, 17), -))'))),
    ).toBe('10(8(6, 9), 17)');
    expect(serializzaAlbero(refRimuoviSemplici(analizzaAlbero('4(2(1, -), 9(6, 12))')))).toBe(
      '4(1, 9(6, 12))',
    );

    const bLeaf = (chiavi: number[]): BTreeMockNode => ({ chiavi, figli: [], isLeaf: true });
    const bTreeValido: BTreeMockNode = {
      chiavi: [20, 40],
      isLeaf: false,
      figli: [bLeaf([5, 10]), bLeaf([30]), bLeaf([50, 60])],
    };
    const bTreeNonValido: BTreeMockNode = {
      chiavi: [20],
      isLeaf: false,
      figli: [bLeaf([10]), { chiavi: [30], isLeaf: false, figli: [bLeaf([25]), bLeaf([35])] }],
    };
    expect(refVerificaLivelloFoglie(bTreeValido)).toEqual([true, 1]);
    expect(refVerificaLivelloFoglie(bTreeNonValido)).toEqual([false, 2]);

    const bTreeMin: BTreeMockNode = {
      chiavi: [25, 50],
      isLeaf: false,
      figli: [bLeaf([6, 14]), bLeaf([35]), bLeaf([62, 80])],
    };
    expect(refAltezzaEMinimo(bTreeMin)).toEqual([1, 6]);
    expect(refAltezzaEMinimo(bLeaf([18, 29]))).toEqual([0, 18]);
    expect(
      refAltezzaEMinimo({
        chiavi: [40],
        isLeaf: false,
        figli: [{ chiavi: [15], isLeaf: false, figli: [bLeaf([4, 9]), bLeaf([20])] }, bLeaf([55])],
      }),
    ).toEqual([2, 4]);

    const bCapValido: BTreeMockNode = {
      chiavi: [30],
      isLeaf: false,
      figli: [bLeaf([10, 20]), bLeaf([40, 50, 60])],
    };
    const bCapNonValido: BTreeMockNode = {
      chiavi: [30],
      isLeaf: false,
      figli: [bLeaf([10, 20]), bLeaf([40])],
    };
    expect(refVerificaEConta(bCapValido, 2)).toEqual([true, 6]);
    expect(refVerificaEConta(bCapNonValido, 3)).toEqual([false, 4]);
  });
});
