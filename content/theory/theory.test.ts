import { describe, expect, it } from 'vitest';
import { extractHeadings, searchTheory } from '../../src/engine/theory';
import { mdToHtml } from '../../src/ui/markdown';
import { TOPICS } from '../topics';
import { THEORY_SHEETS } from './index';

function stripCodeFences(md: string): string {
  return md.replace(/```[\s\S]*?```/g, '');
}

describe('schede di teoria L01-L16', () => {
  it('contiene tutte le 16 schede ordinate e allineate a TOPICS', () => {
    expect(TOPICS).toHaveLength(16);
    expect(THEORY_SHEETS).toHaveLength(16);
    expect(THEORY_SHEETS.map((s) => s.id)).toEqual(
      Array.from({ length: 16 }, (_, i) => `L${String(i + 1).padStart(2, '0')}`),
    );
    expect(THEORY_SHEETS.map((s) => s.topicId)).toEqual(TOPICS.map((t) => t.id));
  });

  it('ha ancore valide senza duplicati, HTML pulito e nessun contenuto vietato', () => {
    for (const sheet of THEORY_SHEETS) {
      expect(sheet.markdown.trim().length, `${sheet.id} vuoto`).toBeGreaterThan(200);

      const headings = extractHeadings(sheet.markdown);
      expect(headings.length, `poche sezioni in ${sheet.id}`).toBeGreaterThanOrEqual(3);

      const anchors = headings.map((h) => h.anchor);
      expect(new Set(anchors).size, `ancore duplicate in ${sheet.id}`).toBe(anchors.length);

      const prose = stripCodeFences(sheet.markdown);
      for (const line of prose.split(/\r?\n/)) {
        if (/^#{1,6}\s/.test(line.trim())) {
          expect(line, `titolo senza ancora {#...} in ${sheet.id}: ${line}`).toMatch(
            /^#{2,3}\s+.+\s\{#[a-z0-9-]+\}$/,
          );
        }
      }

      const html = mdToHtml(sheet.markdown);
      expect(html, `ancora grezza rimasta in HTML per ${sheet.id}`).not.toMatch(/\{#[a-z0-9-]+\}/);
      expect(sheet.markdown, `sintassi LaTeX $ trovata in ${sheet.id}`).not.toContain('$');
      expect(sheet.markdown, `riferimento docente non consentito in ${sheet.id}`).not.toMatch(
        /\bmonti\b/i,
      );
    }
  });

  it('supporta la ricerca full-text su concetti chiave delle 16 lezioni', () => {
    expect(searchTheory(THEORY_SHEETS, 'master theorem').map((s) => s.id)).toEqual(['L05']);
    expect(searchTheory(THEORY_SHEETS, 'counting sort').map((s) => s.id)).toEqual(['L07']);
    expect(searchTheory(THEORY_SHEETS, 'min-heap heappop').map((s) => s.id)).toEqual(['L09']);
    expect(searchTheory(THEORY_SHEETS, 'deleted rehashing').map((s) => s.id)).toEqual(['L13']);
    expect(searchTheory(THEORY_SHEETS, 'rotazione bf').map((s) => s.id)).toEqual(['L15']);
    expect(searchTheory(THEORY_SHEETS, 'b-albero split').map((s) => s.id)).toEqual(['L16']);
  });
});
