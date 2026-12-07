import { useEffect, useMemo, useState } from 'preact/hooks';
import { THEORY_SHEETS } from '../../../content/theory';
import { TOPICS, type TopicDef } from '../../../content/topics';
import {
  extractHeadings,
  findSheetByLesson,
  searchTheory,
  type TheoryArea,
  type TheorySheet,
} from '../../engine/theory';
import { tipiConDomande } from '../../engine/types';
import { startTrainingSession } from '../app-data';
import { Md } from '../components/Md';
import { href } from '../router';
import type { AppPageProps } from './Home';

const AREA_LABELS: Record<'tutte' | TheoryArea, string> = {
  tutte: 'Tutte le aree',
  fondamenti: 'Fondamenti e costi',
  ricorrenze: 'Ricorrenze',
  ordinamento: 'Ricerca e ordinamento',
  'strutture-dati': 'Strutture dati',
};

function trainLesson(
  props: AppPageProps,
  lezione: number,
  title: string,
): { available: boolean; start: () => void } {
  const tipi = tipiConDomande(props.catalog)
    .filter((t) => t.lezione === lezione)
    .map((t) => t.id);
  return {
    available: tipi.length > 0,
    start: () =>
      startTrainingSession(props.catalog, props.archive, tipi, `Lezione ${lezione}: ${title}`),
  };
}

function TheoryEmptyView(props: AppPageProps) {
  return (
    <>
      <h1>Teoria</h1>
      <p class="lead">
        Schede sintetiche di riferimento per le 15 lezioni di Algoritmi 1, consultabili sia qui che
        durante l’allenamento.
      </p>
      <section class="notice" role="status">
        <strong>Nessuna scheda di teoria caricata al momento.</strong> Questa sezione è già
        predisposta e verrà popolata appena caricherai le lezioni PDF in <code>Lezioni/</code> e
        verranno create le schede <code>content/theory/L01.md</code>…<code>L15.md</code>.
      </section>

      <h2>Programma delle 15 lezioni</h2>
      <ul class="weak-list">
        {TOPICS.map((topic: TopicDef) => {
          const trainer = trainLesson(props, topic.lezione, topic.label);
          return (
            <li key={topic.id}>
              <div class="weak-btn" style={{ cursor: 'default' }}>
                <span>
                  <strong>
                    {topic.lezione}. {topic.label}
                  </strong>
                  <span class="weak-meta"> · {AREA_LABELS[topic.area]}</span>{' '}
                  <span class="badge">In arrivo</span>
                </span>
                {trainer.available && (
                  <button type="button" class="btn small" onClick={trainer.start}>
                    Allenati →
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TheoryDetailView(props: AppPageProps & { sheet: TheorySheet; anchor?: string }) {
  const { sheet, anchor } = props;
  const headings = useMemo(() => extractHeadings(sheet.markdown), [sheet.markdown]);
  const trainer = trainLesson(props, sheet.lezione, sheet.title);

  const idx = THEORY_SHEETS.findIndex((s) => s.id === sheet.id);
  const prevSheet = idx > 0 ? THEORY_SHEETS[idx - 1] : undefined;
  const nextSheet = idx >= 0 && idx < THEORY_SHEETS.length - 1 ? THEORY_SHEETS[idx + 1] : undefined;

  useEffect(() => {
    if (!anchor) return;
    const el = document.getElementById(anchor);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      el.focus({ preventScroll: true });
    }
  }, [anchor, sheet.id]);

  return (
    <>
      <div class="toolbar no-print">
        <a class="btn" href={href('teoria')}>
          ← Tutte le lezioni
        </a>
        <span class="spacer" />
        {trainer.available && (
          <button type="button" class="btn primary" onClick={trainer.start}>
            Allenati su questa lezione
          </button>
        )}
        <button type="button" class="btn" onClick={() => window.print()}>
          Stampa / Salva PDF
        </button>
      </div>

      <h1>
        Lezione {sheet.lezione} · {sheet.title}
      </h1>
      <p class="muted">{AREA_LABELS[sheet.area]}</p>

      {headings.length > 0 && (
        <nav class="q-card no-print" aria-label="Indice della scheda">
          <strong>In questa scheda</strong>
          <ul class="rules-list" style={{ marginBottom: 0 }}>
            {headings.map((h) => (
              <li key={h.anchor} style={h.depth === 3 ? { marginLeft: '18px' } : undefined}>
                <a href={href('teoria', sheet.id, h.anchor)}>{h.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <article class="q-card theory-card">
        <Md src={sheet.markdown} class="theory-body" />
      </article>

      <div class="toolbar no-print theory-nav">
        {prevSheet ? (
          <a class="btn" href={href('teoria', prevSheet.id)}>
            ← Lez. {prevSheet.lezione}: {prevSheet.title}
          </a>
        ) : (
          <span />
        )}
        <span class="spacer" />
        {nextSheet && (
          <a class="btn" href={href('teoria', nextSheet.id)}>
            Lez. {nextSheet.lezione}: {nextSheet.title} →
          </a>
        )}
      </div>
    </>
  );
}

export function Theory(props: AppPageProps) {
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState<'tutte' | TheoryArea>('tutte');

  if (THEORY_SHEETS.length === 0) {
    return <TheoryEmptyView {...props} />;
  }

  const sheetParam = props.params[0];
  if (sheetParam) {
    const normalized = sheetParam.toUpperCase();
    const numMatch = /^L?(\d+)$/i.exec(sheetParam);
    const sheet =
      THEORY_SHEETS.find((s) => s.id.toUpperCase() === normalized) ??
      (numMatch ? findSheetByLesson(THEORY_SHEETS, Number(numMatch[1])) : undefined);

    if (!sheet) {
      return (
        <section class="notice" role="alert">
          <h1>Scheda non trovata</h1>
          <p>La scheda «{sheetParam}» non è ancora disponibile.</p>
          <a class="btn primary" href={href('teoria')}>
            Torna all’indice di teoria
          </a>
        </section>
      );
    }

    return <TheoryDetailView {...props} sheet={sheet} anchor={props.params[1]} />;
  }

  const filtered = searchTheory(THEORY_SHEETS, query).filter(
    (s) => areaFilter === 'tutte' || s.area === areaFilter,
  );
  const availableByLesson = new Map(filtered.map((s) => [s.lezione, s]));
  const isFiltering = query.trim().length > 0 || areaFilter !== 'tutte';

  return (
    <>
      <h1>Teoria</h1>
      <p class="lead">
        {THEORY_SHEETS.length} schede disponibili su {TOPICS.length} lezioni del corso.
      </p>

      <div class="filter-box">
        <label class="check" style={{ flex: '1 1 240px' }}>
          <span class="visually-hidden">Cerca nella teoria</span>
          <input
            type="search"
            style={{ width: '100%' }}
            placeholder="Cerca argomento, algoritmo, complessità…"
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
        <div class="tabs-bar" role="group" aria-label="Filtra per area" style={{ margin: 0 }}>
          {(Object.keys(AREA_LABELS) as ('tutte' | TheoryArea)[]).map((area) => (
            <button
              key={area}
              type="button"
              aria-pressed={areaFilter === area ? 'true' : 'false'}
              onClick={() => setAreaFilter(area)}
            >
              {AREA_LABELS[area]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p class="muted">Nessuna scheda corrisponde ai filtri attuali.</p>
      ) : isFiltering ? (
        <ul class="cards">
          {filtered.map((s) => (
            <li key={s.id}>
              <a class="card" href={href('teoria', s.id)}>
                <strong>
                  {s.lezione}. {s.title}
                </strong>
                <span>{AREA_LABELS[s.area]}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <ul class="cards">
          {TOPICS.map((topic) => {
            const sheet = availableByLesson.get(topic.lezione);
            if (!sheet) {
              return (
                <li key={topic.id}>
                  <div class="card" style={{ opacity: 0.72 }}>
                    <strong>
                      {topic.lezione}. {topic.label}
                    </strong>
                    <span>{AREA_LABELS[topic.area]} · In arrivo</span>
                  </div>
                </li>
              );
            }
            return (
              <li key={topic.id}>
                <a class="card" href={href('teoria', sheet.id)}>
                  <strong>
                    {sheet.lezione}. {sheet.title}
                  </strong>
                  <span>{AREA_LABELS[sheet.area]}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
