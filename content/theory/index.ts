import type { TheorySheet } from '../../src/engine/theory';
import { TOPICS } from '../topics';

/**
 * Scopre automaticamente le schede Markdown `content/theory/L01.md` ... `L15.md`
 * abbinandole ai metadati in `content/topics.ts`.
 * Importare questo modulo solo da componenti/pagine lazy per non appesantire il bundle iniziale.
 */
const RAW_SHEETS = import.meta.glob<string>('./L*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const TOPIC_BY_LESSON = new Map(TOPICS.map((t) => [t.lezione, t]));

export const THEORY_SHEETS: readonly TheorySheet[] = Object.entries(RAW_SHEETS)
  .flatMap(([path, markdown]) => {
    const m = /\/L(\d{2})\.md$/i.exec(path);
    if (!m) return [];
    const lezione = Number(m[1]);
    const topic = TOPIC_BY_LESSON.get(lezione);
    const id = `L${String(lezione).padStart(2, '0')}`;
    return [
      {
        id,
        lezione,
        topicId: topic?.id ?? `lezione-${lezione}`,
        title: topic?.label ?? `Lezione ${lezione}`,
        area: topic?.area ?? 'fondamenti',
        markdown,
      } satisfies TheorySheet,
    ];
  })
  .sort((a, b) => a.lezione - b.lezione);
