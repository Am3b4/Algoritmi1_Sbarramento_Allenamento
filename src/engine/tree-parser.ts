// Parsing della notazione k(S, D) per alberi binari e calcolo layout geometrico puro.

export interface TreeNode {
  chiave: string;
  sin: TreeNode | null;
  des: TreeNode | null;
}

export interface TreeMatch {
  inizio: number;
  fine: number;
  nodo: TreeNode;
}

export interface TreeLayoutNode {
  chiave: string;
  cx: number;
  cy: number;
}

export interface TreeLayoutEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TreeLayout {
  width: number;
  height: number;
  radius: number;
  nodes: TreeLayoutNode[];
  edges: TreeLayoutEdge[];
}

/** Legge un albero in notazione k(S, D); '-' è il sottoalbero vuoto. */
export function analizzaAlbero(testo: string): TreeNode | null {
  const s = String(testo);
  let i = 0;

  const salta = () => {
    while (s[i] === ' ') i++;
  };

  function nodo(): TreeNode {
    salta();
    const m = /^[^\s(),]+/.exec(s.slice(i));
    if (!m) throw new Error('manca una chiave');
    i += m[0].length;
    const n: TreeNode = { chiave: m[0], sin: null, des: null };
    salta();
    if (s[i] === '(') {
      i++;
      n.sin = sottoalbero();
      salta();
      if (s[i++] !== ',') throw new Error('manca la virgola');
      n.des = sottoalbero();
      salta();
      if (s[i++] !== ')') throw new Error('manca la parentesi');
    }
    return n;
  }

  function sottoalbero(): TreeNode | null {
    salta();
    if (s[i] === '-' && !/\w/.test(s[i + 1] ?? '')) {
      i++;
      return null;
    }
    return nodo();
  }

  try {
    const radice = nodo();
    salta();
    return i === s.length ? radice : null;
  } catch {
    return null;
  }
}

function soloNumeri(n: TreeNode | null): boolean {
  return !n || (/^\d+$/.test(n.chiave) && soloNumeri(n.sin) && soloNumeri(n.des));
}

/** Cerca nel testo gli alberi con chiavi numeriche e almeno una parentesi. */
export function trovaAlberi(testo: string): TreeMatch[] {
  const trovati: TreeMatch[] = [];
  const inizio = /\d+\(/g;
  for (let m: RegExpExecArray | null; (m = inizio.exec(testo));) {
    if (m.index > 0 && /[\w.]/.test(testo[m.index - 1] ?? '')) continue;
    let aperte = 0;
    let fine = -1;
    for (let j = m.index; j < testo.length; j++) {
      if (testo[j] === '(') aperte++;
      else if (testo[j] === ')' && --aperte === 0) {
        fine = j + 1;
        break;
      }
    }
    if (fine < 0) continue;
    const nodo = analizzaAlbero(testo.slice(m.index, fine));
    if (!nodo || !soloNumeri(nodo)) continue;
    trovati.push({ inizio: m.index, fine, nodo });
    inizio.lastIndex = fine;
  }
  return trovati;
}

/** Restituisce l'albero se l'intero testo è un albero valido con chiavi numeriche. */
export function alberoIntero(testo: string): TreeNode | null {
  const [a] = trovaAlberi(testo);
  return a && a.inizio === 0 && a.fine === testo.length ? a.nodo : null;
}

interface PositionedNode {
  chiave: string;
  x: number;
  y: number;
  sin: PositionedNode | null;
  des: PositionedNode | null;
}

function disponi(radice: TreeNode): PositionedNode[] {
  const nodi: PositionedNode[] = [];
  let posto = 0;

  function visita(n: TreeNode | null, profondita: number): PositionedNode | null {
    if (!n) return null;
    const sin = visita(n.sin, profondita + 1);
    const p: PositionedNode = { chiave: n.chiave, x: posto++, y: profondita, sin: null, des: null };
    nodi.push(p);
    const des = visita(n.des, profondita + 1);
    p.sin = sin;
    p.des = des;
    if (sin && des) p.x = (sin.x + des.x) / 2;
    else if (sin) p.x = sin.x + 0.6;
    else if (des) p.x = des.x - 0.6;
    return p;
  }

  visita(radice, 0);
  return nodi;
}

/** Calcola coordinate e dimensioni SVG dell'albero senza toccare il DOM. */
export function layoutAlbero(radice: TreeNode, { piccolo = false } = {}): TreeLayout {
  const nodi = disponi(radice);
  const lunga = Math.max(...nodi.map((n) => n.chiave.length));
  const radius = (piccolo ? 12 : 15) + Math.max(0, lunga - 3) * 3;
  const passoX = radius * 2 + (piccolo ? 2 : 6);
  const passoY = piccolo ? 36 : 46;
  const margine = radius + 2;

  const minX = Math.min(...nodi.map((n) => n.x));
  const maxX = Math.max(...nodi.map((n) => n.x));
  const maxY = Math.max(...nodi.map((n) => n.y));
  const width = (maxX - minX) * passoX + margine * 2;
  const height = maxY * passoY + margine * 2;
  const px = (n: PositionedNode) => (n.x - minX) * passoX + margine;
  const py = (n: PositionedNode) => n.y * passoY + margine;

  const edges: TreeLayoutEdge[] = [];
  for (const n of nodi) {
    for (const figlio of [n.sin, n.des]) {
      if (figlio) {
        edges.push({ x1: px(n), y1: py(n), x2: px(figlio), y2: py(figlio) });
      }
    }
  }

  const nodes: TreeLayoutNode[] = nodi.map((n) => ({
    chiave: n.chiave,
    cx: px(n),
    cy: py(n),
  }));

  return { width, height, radius, nodes, edges };
}
