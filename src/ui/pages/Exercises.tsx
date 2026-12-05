import { useEffect, useState } from 'preact/hooks';
import { WRITTEN_EXERCISES } from '../../../content/exercises';
import { formatDurata, voto } from '../../engine/date-utils';
import { analizzaAlbero } from '../../engine/tree-parser';
import { EXAM_RULES } from '../../engine/types';
import {
  analizzaPseudocodice,
  componiSimulazioneScritta,
  valutaQuickChecks,
  valutaRubricaDettagliata,
  votoComplessivoScritto,
  type ExerciseCategory,
  type RubricStatus,
  type WrittenExercise,
} from '../../engine/written';
import type { Archive } from '../../storage/archive';
import { TreeSvg } from '../components/TreeSvg';
import { showToast } from '../toast';
import type { AppPageProps } from './Home';

const CATEGORY_LABEL: Record<ExerciseCategory, string> = {
  'esercizio-1': 'Esercizio 1 · Array / Iterativi',
  'esercizio-2': 'Esercizio 2 · Ricorsione e ricorrenze',
};

const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = {
  1: 'Base',
  2: 'Medio',
  3: 'Avanzato',
};

const STATIC_ICON: Record<'pass' | 'warn' | 'fail', string> = {
  pass: '✓',
  warn: '⚠',
  fail: '✗',
};

interface ExerciseDraftState {
  draft: string;
  revealedHints: number;
  quickAnswers: Record<string, number>;
  rubricStatuses: Record<string, RubricStatus>;
  corrected: boolean;
  saved: boolean;
}

function emptyDraftState(): ExerciseDraftState {
  return {
    draft: '',
    revealedHints: 0,
    quickAnswers: {},
    rubricStatuses: {},
    corrected: false,
    saved: false,
  };
}

function ExerciseWorkspace(props: {
  exercise: WrittenExercise;
  state: ExerciseDraftState;
  onChange: (next: ExerciseDraftState) => void;
  onSaveAttempt?: (score: number, maxScore: number) => Promise<void>;
  readOnlyQuickChecks?: boolean;
}) {
  const { exercise, state, onChange, onSaveAttempt } = props;
  const staticResults = state.corrected
    ? analizzaPseudocodice(state.draft, exercise.staticRules)
    : [];
  const quickEval = valutaQuickChecks(exercise.quickChecks, state.quickAnswers);
  const rubricEval = valutaRubricaDettagliata(exercise.rubric, state.rubricStatuses);

  const setQuickAnswer = (qId: string, optionIdx: number) => {
    onChange({
      ...state,
      quickAnswers: { ...state.quickAnswers, [qId]: optionIdx },
    });
  };

  const setRubricStatus = (rId: string, status: RubricStatus) => {
    onChange({
      ...state,
      saved: false,
      rubricStatuses: { ...state.rubricStatuses, [rId]: status },
    });
  };

  return (
    <article class="q-card">
      <div class="q-head">
        <h2>{exercise.title}</h2>
        <span class="badge">
          {exercise.points} punti · {DIFFICULTY_LABEL[exercise.difficulty]}
        </span>
      </div>
      <p class="q-type">
        <strong>{CATEGORY_LABEL[exercise.category]}</strong> · {exercise.topic}
      </p>

      <div class="statement question-body">
        <p>{exercise.statement}</p>
      </div>

      {exercise.examples.length > 0 && (
        <div class="example-grid">
          {exercise.examples.map((ex, i) => (
            <div key={i} class="example-card">
              <div>
                <strong>Esempio {i + 1}</strong>
              </div>
              <div class="mono small">Input: {ex.input}</div>
              <div class="mono small">Output: {ex.output}</div>
              {ex.note && <div class="muted small">{ex.note}</div>}
            </div>
          ))}
        </div>
      )}

      {exercise.trees && exercise.trees.length > 0 && (
        <div class="tree-example-grid">
          {exercise.trees.map((t, i) => {
            const parsed = analizzaAlbero(t.notation);
            return (
              <div key={i} class="tree-example-card">
                <div class="small">
                  <strong>{t.label}</strong> · atteso: <span class="mono">{t.expected}</span>
                </div>
                {parsed && <TreeSvg nodo={parsed} descrizione={`${t.label} ${t.notation}`} />}
              </div>
            );
          })}
        </div>
      )}

      {exercise.constraints.length > 0 && (
        <>
          <h3>Requisiti dell’esercizio</h3>
          <ul class="rules-list">
            {exercise.constraints.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </>
      )}

      <div class="no-print" style={{ marginTop: '14px' }}>
        <label for={`draft-${exercise.id}`}>
          <strong>Il tuo svolgimento</strong> (pseudocodice commentato, ricorrenza e costi — puoi
          anche scrivere su carta e usare comunque verifiche e griglia)
        </label>
        <textarea
          id={`draft-${exercise.id}`}
          class="open-textarea"
          rows={11}
          spellcheck={false}
          autocapitalize="off"
          autocomplete="off"
          placeholder="def algoritmo(...):"
          value={state.draft}
          onInput={(e) => onChange({ ...state, draft: e.currentTarget.value, saved: false })}
          onKeyDown={(e) => {
            if (e.key === 'Tab' && !e.shiftKey) {
              e.preventDefault();
              const el = e.currentTarget;
              el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end');
              onChange({ ...state, draft: el.value, saved: false });
            } else if (e.key === 'Escape') {
              e.currentTarget.blur();
            }
          }}
        />
      </div>

      {exercise.hints.length > 0 && (
        <div class="toolbar no-print" style={{ marginTop: '10px' }}>
          {state.revealedHints < exercise.hints.length && (
            <button
              type="button"
              class="btn"
              onClick={() =>
                onChange({
                  ...state,
                  revealedHints: Math.min(exercise.hints.length, state.revealedHints + 1),
                })
              }
            >
              Mostra aiuto ({state.revealedHints + 1}/{exercise.hints.length})
            </button>
          )}
        </div>
      )}

      {state.revealedHints > 0 && (
        <div class="explanation-box">
          <h3>Aiuti progressivi</h3>
          <ul class="rules-list">
            {exercise.hints.slice(0, state.revealedHints).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      {exercise.quickChecks.length > 0 && (
        <section style={{ marginTop: '16px' }}>
          <h3>Verifica oggettiva rapida (prima di leggere la soluzione)</h3>
          {exercise.quickChecks.map((q, qi) => {
            const chosen = state.quickAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} class="quick-check-card">
                <p style={{ marginTop: 0 }}>
                  <strong>
                    {qi + 1}. {q.prompt}
                  </strong>
                </p>
                <div role="radiogroup" aria-label={q.prompt}>
                  {q.options.map((opt, oi) => (
                    <label key={oi} class="check">
                      <input
                        type="radio"
                        name={`${exercise.id}-${q.id}`}
                        checked={chosen === oi}
                        disabled={state.corrected}
                        onChange={() => setQuickAnswer(q.id, oi)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {state.corrected && (
                  <div class={`feedback ${isCorrect ? 'ok' : 'ko'}`}>
                    <strong>
                      {isCorrect
                        ? '✓ Risposta esatta'
                        : `✗ Risposta corretta: ${q.options[q.correctIndex]}`}
                    </strong>
                    <div>{q.explanation}</div>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {!state.corrected && (
        <div class="toolbar no-print" style={{ marginTop: '14px' }}>
          <button
            type="button"
            class="btn primary"
            onClick={() => onChange({ ...state, corrected: true })}
          >
            Correggi il mio svolgimento
          </button>
        </div>
      )}

      {state.corrected && (
        <div class="explanation-box">
          <h3>1. Controllo automatico vincoli pseudocodice</h3>
          <ul class="check-list-static">
            {staticResults.map((res) => (
              <li key={res.kind} class={`static-item ${res.status}`}>
                <span>
                  <strong aria-hidden="true">{STATIC_ICON[res.status]}</strong>{' '}
                  <strong>{res.label}</strong>
                </span>
                <span class="small">{res.detail}</span>
              </li>
            ))}
          </ul>

          {exercise.quickChecks.length > 0 && (
            <p>
              <strong>2. Verifica oggettiva:</strong> {quickEval.correct} corrette su{' '}
              {quickEval.total} ({quickEval.answered} risposte date).
            </p>
          )}

          <h3>3. Confronto con la soluzione di riferimento</h3>
          <div class="open-compare">
            <div>
              <h4>Il tuo svolgimento</h4>
              {state.draft.trim() ? (
                <pre class="code-box" tabIndex={0}>
                  <code>{state.draft}</code>
                </pre>
              ) : (
                <p class="muted">Nessun testo inserito (svolto su carta).</p>
              )}
            </div>
            <div>
              <h4>Soluzione di riferimento</h4>
              <pre class="code-box" tabIndex={0}>
                <code>{exercise.solution.pseudocode}</code>
              </pre>
            </div>
          </div>

          {exercise.solution.naiveApproach && (
            <p>
              <strong>Prima idea (meno efficiente): </strong>
              {exercise.solution.naiveApproach}
            </p>
          )}
          <p>
            <strong>Idea ottimale: </strong>
            {exercise.solution.idea}
          </p>
          {exercise.solution.recurrence && (
            <p>
              <strong>Equazione di ricorrenza: </strong>
              <span class="mono">{exercise.solution.recurrence}</span>
            </p>
          )}
          {exercise.solution.recurrenceSteps && (
            <p>
              <strong>Risoluzione: </strong>
              {exercise.solution.recurrenceSteps}
            </p>
          )}
          <p>
            <strong>Complessità temporale: </strong>
            {exercise.solution.complexity} · <strong>Spazio: </strong>
            {exercise.solution.spaceComplexity}
          </p>

          <h3>
            Griglia di autovalutazione ({rubricEval.earned} / {rubricEval.max} punti)
          </h3>
          <ul class="rubric-list">
            {exercise.rubric.map((item) => {
              const current = state.rubricStatuses[item.id] ?? 'none';
              return (
                <li key={item.id} class="rubric-row">
                  <span>
                    {item.label} <span class="badge">{item.points} pt</span>
                  </span>
                  <div class="rubric-btns no-print" role="group" aria-label={item.label}>
                    {(
                      [
                        ['none', '0 pt'],
                        ['partial', `Metà (${item.points / 2})`],
                        ['full', `Pieni (${item.points})`],
                      ] as const
                    ).map(([status, label]) => (
                      <button
                        key={status}
                        type="button"
                        class="btn small"
                        aria-pressed={current === status ? 'true' : 'false'}
                        onClick={() => setRubricStatus(item.id, status)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          <div class="toolbar no-print">
            {onSaveAttempt && (
              <button
                type="button"
                class="btn primary"
                onClick={() => void onSaveAttempt(rubricEval.earned, rubricEval.max)}
              >
                {state.saved ? 'Valutazione salvata ✓' : 'Salva valutazione'}
              </button>
            )}
            <button type="button" class="btn" onClick={() => window.print()}>
              Stampa / Salva PDF
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

function Part2SimulationView(props: { archive: Archive }) {
  const { archive } = props;
  const [simExercises, setSimExercises] = useState<WrittenExercise[] | null>(null);
  const [states, setStates] = useState<Record<string, ExerciseDraftState>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [withTimer, setWithTimer] = useState(true);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(120 * 60);
  const [submitted, setSubmitted] = useState(false);

  const lastSbarramento = archive.simulazioni()[archive.simulazioni().length - 1];
  const [sbarramentoInput, setSbarramentoInput] = useState<number>(
    lastSbarramento ? Math.max(0, lastSbarramento.punteggio) : 21,
  );

  useEffect(() => {
    if (!simExercises || !withTimer || deadline === null || submitted) return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSec(rem);
      if (rem <= 0) {
        setSubmitted(true);
        setStates((prev) => {
          const next = { ...prev };
          for (const ex of simExercises) {
            next[ex.id] = { ...(next[ex.id] ?? emptyDraftState()), corrected: true };
          }
          return next;
        });
      }
    }, 500);
    return () => clearInterval(id);
  }, [simExercises, withTimer, deadline, submitted]);

  const startSim = () => {
    const picked = componiSimulazioneScritta(WRITTEN_EXERCISES);
    const initialStates: Record<string, ExerciseDraftState> = {};
    for (const ex of picked) initialStates[ex.id] = emptyDraftState();
    setSimExercises(picked);
    setStates(initialStates);
    setActiveIdx(0);
    setSubmitted(false);
    setDeadline(withTimer ? Date.now() + 120 * 60 * 1000 : null);
    setRemainingSec(120 * 60);
  };

  const submitAll = () => {
    if (!simExercises) return;
    setSubmitted(true);
    setStates((prev) => {
      const next = { ...prev };
      for (const ex of simExercises) {
        next[ex.id] = { ...(next[ex.id] ?? emptyDraftState()), corrected: true };
      }
      return next;
    });
  };

  if (!simExercises) {
    return (
      <section class="q-card">
        <h2>Simulazione Parte 2 (2 esercizi · 20 punti)</h2>
        <p>
          Estrae 1 esercizio di tipo 1 (array / progettazione) e 1 esercizio di tipo 2 (ricorsione
          su alberi o liste e ricorrenze), come nei compiti scritti ufficiali.
        </p>
        <label class="check">
          <input
            type="checkbox"
            checked={withTimer}
            onChange={(e) => setWithTimer(e.currentTarget.checked)}
          />
          <span>Usa cronometro reale da 120 minuti</span>
        </label>
        <p class="toolbar" style={{ marginTop: '12px' }}>
          <button type="button" class="btn primary" onClick={startSim}>
            Avvia simulazione Parte 2
          </button>
        </p>
      </section>
    );
  }

  const scores = simExercises.map(
    (ex) => valutaRubricaDettagliata(ex.rubric, states[ex.id]?.rubricStatuses ?? {}).earned,
  );
  const combined = votoComplessivoScritto(sbarramentoInput, scores);
  const activeEx = simExercises[activeIdx] ?? simExercises[0]!;
  const activeState = states[activeEx.id] ?? emptyDraftState();

  return (
    <>
      <div class="exam-bar no-print">
        {withTimer && !submitted ? (
          <span
            class={`exam-timer${remainingSec <= 300 ? ' urgent' : ''}`}
            role="timer"
            aria-label="Tempo rimasto"
          >
            {formatDurata(remainingSec)}
          </span>
        ) : (
          <strong>{submitted ? 'Correzione Parte 2' : 'Simulazione senza timer'}</strong>
        )}
        <div class="toolbar">
          {simExercises.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              class="btn small"
              aria-pressed={i === activeIdx ? 'true' : 'false'}
              onClick={() => setActiveIdx(i)}
            >
              Esercizio {i + 1}
            </button>
          ))}
        </div>
        {!submitted ? (
          <button type="button" class="btn primary" onClick={submitAll}>
            Consegna e correggi
          </button>
        ) : (
          <button type="button" class="btn" onClick={() => setSimExercises(null)}>
            Nuova simulazione
          </button>
        )}
      </div>

      {submitted && (
        <section class={`score-hero ${combined.superato ? 'ok' : 'ko'}`}>
          <div>
            <div class="small muted">
              Parte 2: {combined.eserciziTotale} / 20 · Sbarramento ({voto(sbarramentoInput)}/30 →{' '}
              {combined.sbarramentoDecimi}/10)
            </div>
            <span class="score-big">{combined.votoFinale} / 30</span>{' '}
            <strong>{combined.superato ? '✓ Esame superato' : '✗ Sotto soglia 18'}</strong>
          </div>
          <label class="check no-print">
            <span>Voto sbarramento (/30):</span>
            <input
              type="number"
              min={0}
              max={EXAM_RULES.massimo}
              value={sbarramentoInput}
              onChange={(e) =>
                setSbarramentoInput(
                  Math.min(EXAM_RULES.massimo, Math.max(0, Number(e.currentTarget.value) || 0)),
                )
              }
            />
          </label>
        </section>
      )}

      <ExerciseWorkspace
        exercise={activeEx}
        state={activeState}
        onChange={(next) => setStates((prev) => ({ ...prev, [activeEx.id]: next }))}
        onSaveAttempt={
          submitted
            ? async (score, maxScore) => {
                await archive.salvaWrittenAttempt({
                  exerciseId: activeEx.id,
                  quando: new Date().toISOString(),
                  draft: activeState.draft,
                  quickAnswers: activeState.quickAnswers,
                  rubricStatuses: activeState.rubricStatuses,
                  score,
                  maxScore,
                });
                setStates((prev) => ({
                  ...prev,
                  [activeEx.id]: { ...(prev[activeEx.id] ?? activeState), saved: true },
                }));
                showToast(`Valutazione ${activeEx.id} salvata (${score}/${maxScore}).`);
              }
            : undefined
        }
      />
    </>
  );
}

export function Exercises(props: AppPageProps) {
  const { archive } = props;
  const [mode, setMode] = useState<'catalog' | 'sim'>('catalog');
  const [filterCat, setFilterCat] = useState<'all' | ExerciseCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [states, setStates] = useState<Record<string, ExerciseDraftState>>({});

  const attempts = archive.writtenAttempts();
  const bestByExercise = new Map<string, number>();
  for (const a of attempts) {
    const prev = bestByExercise.get(a.exerciseId) ?? -1;
    if (a.score > prev) bestByExercise.set(a.exerciseId, a.score);
  }

  const selectedExercise = selectedId
    ? WRITTEN_EXERCISES.find((e) => e.id === selectedId)
    : undefined;

  const filtered = WRITTEN_EXERCISES.filter((e) => filterCat === 'all' || e.category === filterCat);
  const part1Count = WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-1').length;
  const part2Count = WRITTEN_EXERCISES.filter((e) => e.category === 'esercizio-2').length;

  return (
    <>
      <h1>Esercizi scritti (Parte 2)</h1>
      <p class="lead">
        {WRITTEN_EXERCISES.length} esercizi originali modellati sugli appelli scritti (10 punti
        ciascuno) con correzione guidata a 3 livelli: vincoli pseudocodice, verifiche oggettive e
        griglia pesata.
      </p>

      <div class="tabs-bar no-print" role="tablist" aria-label="Modalità esercizi Parte 2">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'catalog' ? 'true' : 'false'}
          onClick={() => setMode('catalog')}
        >
          Catalogo esercizi ({WRITTEN_EXERCISES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'sim' ? 'true' : 'false'}
          onClick={() => setMode('sim')}
        >
          Simulazione Parte 2 (20 pt)
        </button>
      </div>

      {mode === 'sim' ? (
        <Part2SimulationView archive={archive} />
      ) : selectedExercise ? (
        <>
          <div class="toolbar no-print">
            <button type="button" class="btn" onClick={() => setSelectedId(null)}>
              ← Torna all’elenco esercizi
            </button>
          </div>
          <ExerciseWorkspace
            exercise={selectedExercise}
            state={states[selectedExercise.id] ?? emptyDraftState()}
            onChange={(next) => setStates((prev) => ({ ...prev, [selectedExercise.id]: next }))}
            onSaveAttempt={async (score, maxScore) => {
              const cur = states[selectedExercise.id] ?? emptyDraftState();
              await archive.salvaWrittenAttempt({
                exerciseId: selectedExercise.id,
                quando: new Date().toISOString(),
                draft: cur.draft,
                quickAnswers: cur.quickAnswers,
                rubricStatuses: cur.rubricStatuses,
                score,
                maxScore,
              });
              setStates((prev) => ({
                ...prev,
                [selectedExercise.id]: { ...cur, saved: true },
              }));
              showToast(`Valutazione salvata (${score}/${maxScore} punti).`);
            }}
          />
        </>
      ) : (
        <>
          <div class="tabs-bar no-print" role="group" aria-label="Filtra per tipologia">
            {(
              [
                ['all', `Tutti (${WRITTEN_EXERCISES.length})`],
                ['esercizio-1', `Esercizio 1 · Array / Iterativi (${part1Count})`],
                ['esercizio-2', `Esercizio 2 · Ricorsione e ricorrenze (${part2Count})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={filterCat === val ? 'true' : 'false'}
                onClick={() => setFilterCat(val)}
              >
                {label}
              </button>
            ))}
          </div>

          <ul class="cards">
            {filtered.map((ex) => {
              const best = bestByExercise.get(ex.id);
              return (
                <li key={ex.id}>
                  <button
                    type="button"
                    class="card"
                    style={{ width: '100%', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
                    onClick={() => setSelectedId(ex.id)}
                  >
                    <strong>
                      {ex.id} · {ex.title}
                      {best !== undefined && (
                        <span class="card-badge">
                          {best}/{ex.points}
                        </span>
                      )}
                    </strong>
                    <span>
                      {CATEGORY_LABEL[ex.category]} · {DIFFICULTY_LABEL[ex.difficulty]}
                    </span>
                    <span class="small">{ex.topic}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
