// Logica pura per schede di teoria: indici per ancora, ricerca full-text e lookup per lezione.

export type TheoryArea = 'fondamenti' | 'ricorrenze' | 'ordinamento' | 'strutture-dati';

export interface TheorySheet {
  id: string;
  lezione: number;
  topicId: string;
  title: string;
  area: TheoryArea;
  markdown: string;
}

export interface TheoryHeading {
  depth: 2 | 3;
  text: string;
  anchor: string;
}

const HEADING_RE = /^(#{2,3})\s+(.+?)\s*\{#([a-z0-9-]+)\}\s*$/;

/** Estrae le intestazioni H2/H3 con ancora esplicita {#slug} dal Markdown. */
export function extractHeadings(markdown: string): TheoryHeading[] {
  const out: TheoryHeading[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = HEADING_RE.exec(line.trim());
    if (!m) continue;
    const depth = m[1]?.length === 3 ? 3 : 2;
    const text = (m[2] ?? '').trim();
    const anchor = m[3] ?? '';
    if (text && anchor) out.push({ depth, text, anchor });
  }
  return out;
}

/** Ricerca full-text multi-termine (AND logico, case-insensitive) su titolo e contenuto. */
export function searchTheory(sheets: readonly TheorySheet[], query: string): TheorySheet[] {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);
  if (terms.length === 0) return [...sheets];

  return sheets.filter((sheet) => {
    const haystack = `${sheet.title}\n${sheet.markdown}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function findSheetByLesson(
  sheets: readonly TheorySheet[],
  lezione: number,
): TheorySheet | undefined {
  return sheets.find((s) => s.lezione === lezione);
}
