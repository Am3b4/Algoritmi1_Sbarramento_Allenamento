import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { newSeed, rng } from '../../engine/rng';
import { creaTentativo } from '../../engine/scoring';
import {
  tipiConDomande,
  titoloLezione,
  type CatalogIndex,
  type FormatoDomanda,
  type TipoDomanda,
} from '../../engine/types';
import type { Archive } from '../../storage/archive';
import {
  clearPracticeSession,
  getPracticeSession,
  navigateHash,
  startSprintSession,
  startTrainingSession,
  type PracticeSession,
} from '../app-data';
import { BookmarkButton } from '../components/BookmarkButton';
import { OpenQuestionBox } from '../components/OpenQuestionBox';
import { OptionGroup } from '../components/OptionGroup';
import { QuestionBody } from '../components/QuestionBody';
import { ExplanationBox, OutcomeBadge, QuestionMeta, ReportButton } from '../components/ReviewCard';
import { ETICHETTE_FREQUENZA } from '../config';
import { href } from '../router';
import type { AppPageProps } from './Home';

function PracticeRunner(props: {
  catalog: CatalogIndex;
  archive: Archive;
  session: PracticeSession;
}) {
  const { catalog, archive, session } = props;
  const [, setVersion] = useState(0);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const forceRender = useCallback(() => setVersion((v) => v + 1), []);

  const finish = useCallback(() => {
    const id = session.id;
    const hadAnswers = session.fatte > 0;
    clearPracticeSession();
    navigateHash(hadAnswers ? `#/correzione/${encodeURIComponent(id)}` : href('home'));
  }, [session]);

  const advance = useCallback(() => {
    const nextQ = session.generatore ? session.generatore.prossima() : session.coda?.shift();
    if (!nextQ) {
      finish();
      return;
    }
    session.attuale = {
      d: nextQ,
      ordine: rng(newSeed()).shuffle([0, 1, 2, 3]),
      scelta: null,
      testo: '',
      inizio: Date.now(),
      tentativo: null,
      soluzione: false,
    };
    forceRender();
    window.scrollTo(0, 0);
  }, [finish, forceRender, session]);

  useEffect(() => {
    if (!session.attuale) advance();
  }, [advance, session]);

  const registerAttempt = useCallback(
    async (details: { scelta?: number | null; testo?: string; punti?: 0 | 1 | 2 }) => {
      const curr = session.attuale;
      if (!curr) return;
      const attempt = creaTentativo(curr.d, {
        ...details,
        secondi: Math.round((Date.now() - curr.inizio) / 1000),
        modalita: session.modalita,
        sessione: session.id,
        quando: new Date().toISOString(),
      });
      curr.tentativo = attempt;
      session.fatte++;
      if (attempt.esito === 'giusta' || attempt.esito === 'aperta-2') session.giuste++;
      await archive.aggiungiTentativi([attempt]);
      forceRender();
    },
    [archive, forceRender, session],
  );

  const curr = session.attuale;
  useEffect(() => {
    if (curr?.tentativo) {
      nextBtnRef.current?.focus({ preventScroll: true });
    }
  }, [curr?.tentativo]);

  useEffect(() => {
    const onAppCorrect = () => {
      const a = session.attuale;
      if (!a) return;
      if (a.tentativo) advance();
      else if (a.d.formato === 'multipla' && a.scelta != null) {
        void registerAttempt({ scelta: a.scelta });
      }
    };
    const onAppNav = (e: Event) => {
      const delta = (e as CustomEvent<number>).detail;
      if (delta === 1 && session.attuale?.tentativo) advance();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.matches('textarea, input')) return;
      const a = session.attuale;
      if (!a) return;

      const pos =
        '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());

      if (pos >= 0 && a.d.formato === 'multipla' && !a.tentativo) {
        const mapped = a.ordine[pos];
        if (mapped !== undefined) {
          e.preventDefault();
          a.scelta = mapped;
          forceRender();
        }
        return;
      }

      if (e.key === 'Enter' && !target?.matches('button, a')) {
        if (a.tentativo) {
          e.preventDefault();
          advance();
        } else if (a.d.formato === 'multipla' && a.scelta != null) {
          e.preventDefault();
          void registerAttempt({ scelta: a.scelta });
        }
      }
    };

    window.addEventListener('app:correct', onAppCorrect);
    window.addEventListener('app:nav', onAppNav);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('app:correct', onAppCorrect);
      window.removeEventListener('app:nav', onAppNav);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [advance, forceRender, registerAttempt, session]);

  if (!curr) return null;

  const d = curr.d;
  const answered = curr.tentativo !== null;
  const idx = session.fatte + (answered ? 0 : 1);
  const countText = session.totale ? `Domanda ${idx} di ${session.totale}` : `Domanda ${idx}`;

  return (
    <>
      <div class="exam-bar">
        <span>
          <strong>{session.modalita === 'ripasso' ? 'Ripasso' : 'Allenamento'}</strong> ·{' '}
          {countText}
          {session.fatte > 0 ? ` · ${session.giuste} giuste su ${session.fatte}` : ''}
        </span>
        <button type="button" class="btn" onClick={finish}>
          Termina
        </button>
      </div>

      <article class="q-card">
        <div class="q-head" role="status">
          {answered && curr.tentativo ? <OutcomeBadge tentativo={curr.tentativo} /> : <span />}
          <BookmarkButton archive={archive} idDomanda={d.id} />
        </div>
        {answered && <QuestionMeta catalog={catalog} domanda={d} />}
        <QuestionBody domanda={d} />

        {d.formato === 'multipla' ? (
          <>
            <OptionGroup
              key={d.id}
              domanda={d}
              ordine={curr.ordine}
              scelta={answered ? (curr.tentativo?.scelta ?? null) : curr.scelta}
              corretta={answered}
              onSelect={(idxOpt) => {
                if (answered) return;
                curr.scelta = idxOpt;
                forceRender();
              }}
            />
            {!answered && (
              <div class="toolbar" style={{ marginTop: '14px' }}>
                <button
                  type="button"
                  class="btn"
                  onClick={() => void registerAttempt({ scelta: null })}
                >
                  Non lo so
                </button>
                <button
                  type="button"
                  class="btn primary"
                  disabled={curr.scelta == null}
                  onClick={() => void registerAttempt({ scelta: curr.scelta })}
                >
                  Conferma
                </button>
              </div>
            )}
          </>
        ) : !answered ? (
          !curr.soluzione ? (
            <>
              <div style={{ marginTop: '12px' }}>
                <label for="risposta-aperta-pratica">
                  La tua funzione (puoi anche scriverla su carta)
                </label>
                <textarea
                  id="risposta-aperta-pratica"
                  class="open-textarea"
                  rows={10}
                  spellcheck={false}
                  autocapitalize="off"
                  autocomplete="off"
                  placeholder="def funzione(...):"
                  value={curr.testo}
                  onInput={(e) => {
                    curr.testo = e.currentTarget.value;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab' && !e.shiftKey) {
                      e.preventDefault();
                      const el = e.currentTarget;
                      el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end');
                      curr.testo = el.value;
                    } else if (e.key === 'Escape') {
                      e.currentTarget.blur();
                    }
                  }}
                />
              </div>
              <div class="toolbar" style={{ marginTop: '12px' }}>
                <button
                  type="button"
                  class="btn primary"
                  onClick={() => {
                    curr.soluzione = true;
                    forceRender();
                  }}
                >
                  Mostra la soluzione
                </button>
              </div>
            </>
          ) : (
            <OpenQuestionBox
              domanda={d}
              risposta={curr.testo}
              onRate={(voto) => void registerAttempt({ testo: curr.testo, punti: voto })}
            />
          )
        ) : (
          <OpenQuestionBox
            domanda={d}
            risposta={curr.testo}
            voto={Number(curr.tentativo?.esito.slice(-1)) as 0 | 1 | 2}
            onRate={(voto) => {
              if (!curr.tentativo) return;
              const wasFull = curr.tentativo.esito === 'aperta-2';
              curr.tentativo.esito = `aperta-${voto}`;
              session.giuste += (voto === 2 ? 1 : 0) - (wasFull ? 1 : 0);
              void archive.valutaAperta(session.id, d.id, voto);
              forceRender();
            }}
          />
        )}

        {answered && curr.tentativo && (
          <>
            <ExplanationBox catalog={catalog} domanda={d} tentativo={curr.tentativo} />
            <ReportButton domanda={d} />
          </>
        )}
      </article>

      {answered && (
        <div class="toolbar">
          <span class="spacer" />
          <button ref={nextBtnRef} type="button" class="btn primary" onClick={advance}>
            Avanti →
          </button>
        </div>
      )}
    </>
  );
}

function TriCheckbox(props: {
  checkedCount: number;
  totalCount: number;
  label: string;
  onToggle: (checked: boolean) => void;
}) {
  const { checkedCount, totalCount, label, onToggle } = props;
  const ref = useRef<HTMLInputElement>(null);
  const all = totalCount > 0 && checkedCount === totalCount;
  const some = checkedCount > 0 && checkedCount < totalCount;

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = some;
  }, [some]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={all}
      aria-label={label}
      onChange={(e) => onToggle(e.currentTarget.checked)}
    />
  );
}

const savedFilter = {
  tipi: new Set<string>(),
  soloAlta: false,
  formato: 'tutte' as 'tutte' | FormatoDomanda,
  aperte: new Set<number>(),
};

function FilterView(props: { catalog: CatalogIndex; archive: Archive }) {
  const { catalog, archive } = props;
  const [, setVersion] = useState(0);
  const bump = () => setVersion((v) => v + 1);
  const hasActiveFilters = savedFilter.soloAlta || savedFilter.formato !== 'tutte';
  const [filtersOpen, setFiltersOpen] = useState(
    () => hasActiveFilters || typeof window === 'undefined' || window.innerWidth > 780,
  );
  const resetFilters = () => {
    savedFilter.soloAlta = false;
    savedFilter.formato = 'tutte';
    bump();
  };

  const tutti = tipiConDomande(catalog);
  const matchesFilters = (t: TipoDomanda) =>
    (!savedFilter.soloAlta || t.frequenza === 'alta') &&
    (savedFilter.formato === 'tutte' || t.formato === savedFilter.formato);

  const toggleTypes = (tipi: readonly TipoDomanda[], active: boolean) => {
    for (const t of tipi) {
      if (active) savedFilter.tipi.add(t.id);
      else savedFilter.tipi.delete(t.id);
    }
    bump();
  };

  const effettivi = tutti.filter((t) => savedFilter.tipi.has(t.id) && matchesFilters(t));
  const totaleDomande = effettivi.reduce(
    (sum, t) => sum + (catalog.perTipo.get(t.id)?.length ?? 0),
    0,
  );

  const start = () => {
    const lezioni = [...new Set(effettivi.map((t) => t.lezione))];
    const etichetta =
      effettivi.length === 1
        ? (effettivi[0]?.titolo ?? 'Allenamento')
        : lezioni.length === 1 && lezioni[0] !== undefined
          ? `Lezione ${lezioni[0]}: ${titoloLezione(catalog, lezioni[0])}`
          : `${effettivi.length} tipi di ${lezioni.length} lezioni`;
    startTrainingSession(
      catalog,
      archive,
      effettivi.map((t) => t.id),
      etichetta,
    );
  };

  return (
    <>
      <h1>Allenamento mirato</h1>
      <p class="muted">
        Scegli lezioni intere, oppure aprile per scegliere argomenti e singoli tipi di domanda. I
        tipi si alternano e arrivano prima le domande che non hai mai visto.
      </p>

      <p class="toolbar">
        <button type="button" class="btn" onClick={() => startSprintSession(catalog, archive)}>
          ⚡ Sprint lampo (10 domande)
        </button>
      </p>

      <details
        class="filters"
        open={filtersOpen}
        onToggle={(e) => setFiltersOpen(e.currentTarget.open)}
      >
        <summary>Filtri {hasActiveFilters && <span class="badge">attivi</span>}</summary>
        <div class="filter-box">
          <label class="check">
            <input
              type="checkbox"
              checked={savedFilter.soloAlta}
              onChange={(e) => {
                savedFilter.soloAlta = e.currentTarget.checked;
                bump();
              }}
            />
            <span>
              Solo frequenza alta{' '}
              <span class="muted">(i tipi già usciti nelle prove ufficiali)</span>
            </span>
          </label>

          <label class="check">
            <span>Formato</span>
            <select
              value={savedFilter.formato}
              onChange={(e) => {
                savedFilter.formato = e.currentTarget.value as 'tutte' | FormatoDomanda;
                bump();
              }}
            >
              <option value="tutte">Tutte</option>
              <option value="multipla">Solo a risposta multipla</option>
              <option value="aperta">Solo aperte</option>
            </select>
          </label>

          <div class="toolbar">
            <button type="button" class="btn small" onClick={() => toggleTypes(tutti, true)}>
              Seleziona tutto
            </button>
            <button type="button" class="btn small" onClick={() => toggleTypes(tutti, false)}>
              Deseleziona tutto
            </button>
            {hasActiveFilters && (
              <button type="button" class="btn small" onClick={resetFilters}>
                Azzera filtri
              </button>
            )}
          </div>
        </div>
      </details>

      <ul class="lesson-list">
        {catalog.lezioni.map((lezione) => {
          const tipiLez = tutti.filter((t) => t.lezione === lezione.numero);
          if (tipiLez.length === 0) return null;
          const isOpen = savedFilter.aperte.has(lezione.numero);
          const scelti = tipiLez.filter((t) => savedFilter.tipi.has(t.id)).length;
          const argomenti = [...new Set(tipiLez.map((t) => t.argomento))];

          return (
            <li key={lezione.numero} class="lesson-item">
              <div class="lesson-head">
                <TriCheckbox
                  checkedCount={scelti}
                  totalCount={tipiLez.length}
                  label={`Lezione ${lezione.numero}: ${lezione.titolo}`}
                  onToggle={(checked) => toggleTypes(tipiLez, checked)}
                />
                <button
                  type="button"
                  class="lesson-toggle"
                  aria-expanded={isOpen ? 'true' : 'false'}
                  onClick={() => {
                    if (isOpen) savedFilter.aperte.delete(lezione.numero);
                    else savedFilter.aperte.add(lezione.numero);
                    bump();
                  }}
                >
                  <span>
                    <strong>{lezione.numero}. </strong>
                    {lezione.titolo}
                  </span>
                  <span class="muted small">
                    {scelti > 0 ? `${scelti} di ${tipiLez.length} tipi` : `${tipiLez.length} tipi`}{' '}
                    {isOpen ? '▴' : '▾'}
                  </span>
                </button>
              </div>

              {isOpen && (
                <div class="lesson-body">
                  {argomenti.map((argomento) => {
                    const delArg = tipiLez.filter((t) => t.argomento === argomento);
                    const sceltiArg = delArg.filter((t) => savedFilter.tipi.has(t.id)).length;
                    return (
                      <div key={argomento}>
                        <label class="topic-row">
                          <TriCheckbox
                            checkedCount={sceltiArg}
                            totalCount={delArg.length}
                            label={`Argomento ${argomento}`}
                            onToggle={(checked) => toggleTypes(delArg, checked)}
                          />
                          <span>{argomento}</span>
                        </label>
                        <ul class="type-list">
                          {delArg.map((t) => (
                            <li key={t.id}>
                              <label class="type-row">
                                <input
                                  type="checkbox"
                                  checked={savedFilter.tipi.has(t.id)}
                                  onChange={(e) => toggleTypes([t], e.currentTarget.checked)}
                                />
                                <span>
                                  {t.titolo}{' '}
                                  {t.frequenza !== 'media' && (
                                    <span class="badge">
                                      {ETICHETTE_FREQUENZA[t.frequenza].toLowerCase()}
                                    </span>
                                  )}{' '}
                                  {t.formato === 'aperta' && <span class="badge">aperta</span>}
                                </span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div class="sticky-bar">
        <span>
          {effettivi.length > 0
            ? `${effettivi.length} ${effettivi.length === 1 ? 'tipo' : 'tipi'} · ${totaleDomande} domande`
            : savedFilter.tipi.size > 0
              ? 'Nessun tipo scelto supera i filtri'
              : 'Scegli almeno una lezione'}
        </span>
        <button type="button" class="btn primary" disabled={effettivi.length === 0} onClick={start}>
          Inizia
        </button>
      </div>
    </>
  );
}

export function Training(props: AppPageProps) {
  const { params, catalog, archive } = props;
  const isPractice = params[0] === 'pratica';
  const isSprint = params[0] === 'sprint';
  const session = isPractice ? getPracticeSession() : null;

  useEffect(() => {
    if (isSprint) {
      if (!startSprintSession(catalog, archive)) {
        navigateHash(href('allenamento'));
      }
    } else if (isPractice && !session) {
      navigateHash(href('allenamento'));
    }
  }, [archive, catalog, isPractice, isSprint, session]);

  if (isSprint) return <p class="muted">Avvio Sprint lampo…</p>;

  if (isPractice) {
    if (!session) return null;
    return <PracticeRunner catalog={catalog} archive={archive} session={session} />;
  }

  return <FilterView catalog={catalog} archive={archive} />;
}
