import { useState } from 'preact/hooks';
import { WRITTEN_EXERCISES } from '../../../content/exercises';
import { analizzaAlbero } from '../../engine/tree-parser';
import { valutaRubrica } from '../../engine/written';
import { TreeSvg } from '../components/TreeSvg';
import { href } from '../router';

export function Exercises() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  if (WRITTEN_EXERCISES.length === 0) {
    return (
      <>
        <h1>Esercizi scritti (Parte 2)</h1>
        <p class="lead">
          Allenamento dedicato ai problemi estesi dello scritto (10 punti ciascuno): progettazione
          di algoritmi, pseudocodice commentato, equazioni di ricorrenza e analisi di complessità.
        </p>
        <section class="notice" role="status">
          <strong>Nessun esercizio caricato al momento.</strong> Questa sezione è già predisposta e
          verrà popolata con esercizi originali non appena saranno disponibili gli appelli in{' '}
          <code>Esami/</code>.
        </section>
        <p class="toolbar" style={{ marginTop: '18px' }}>
          <a class="btn primary" href={href('simulazione')}>
            Vai alla Simulazione Sbarramento
          </a>
          <a class="btn" href={href('allenamento')}>
            Allenamento mirato
          </a>
        </p>
      </>
    );
  }

  const exercise = WRITTEN_EXERCISES[selectedIdx] ?? WRITTEN_EXERCISES[0]!;
  const treeNode = exercise.tree ? analizzaAlbero(exercise.tree) : null;
  const rubricEval = valutaRubrica(exercise.rubric, checkedIds);

  const selectExercise = (idx: number) => {
    setSelectedIdx(idx);
    setDraft('');
    setRevealedHints(0);
    setShowSolution(false);
    setCheckedIds([]);
  };

  const toggleCheck = (id: string, checked: boolean) => {
    setCheckedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id),
    );
  };

  return (
    <>
      <h1>Esercizi scritti (Parte 2)</h1>
      {WRITTEN_EXERCISES.length > 1 && (
        <div class="tabs-bar" role="tablist" aria-label="Scegli esercizio">
          {WRITTEN_EXERCISES.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              role="tab"
              aria-selected={i === selectedIdx ? 'true' : 'false'}
              onClick={() => selectExercise(i)}
            >
              {ex.title}
            </button>
          ))}
        </div>
      )}

      <article class="q-card">
        <div class="q-head">
          <h2>{exercise.title}</h2>
          <span class="badge">{exercise.points} punti</span>
        </div>
        <p class="q-type">{exercise.topic}</p>
        <div class="statement question-body">
          <p>{exercise.statement}</p>
        </div>

        {exercise.constraints.length > 0 && (
          <ul class="rules-list">
            {exercise.constraints.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        )}

        {treeNode && <TreeSvg nodo={treeNode} descrizione={exercise.tree} />}

        <div style={{ marginTop: '12px' }}>
          <label for="written-draft">Il tuo svolgimento (pseudocodice, ricorrenza e costi)</label>
          <textarea
            id="written-draft"
            class="open-textarea"
            rows={10}
            spellcheck={false}
            autocapitalize="off"
            autocomplete="off"
            placeholder="def algoritmo(...):"
            value={draft}
            onInput={(e) => setDraft(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Tab' && !e.shiftKey) {
                e.preventDefault();
                const el = e.currentTarget;
                el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end');
                setDraft(el.value);
              } else if (e.key === 'Escape') {
                e.currentTarget.blur();
              }
            }}
          />
        </div>

        <div class="toolbar" style={{ marginTop: '12px' }}>
          {revealedHints < exercise.hints.length && (
            <button
              type="button"
              class="btn"
              onClick={() => setRevealedHints((n) => Math.min(exercise.hints.length, n + 1))}
            >
              Mostra aiuto ({revealedHints + 1}/{exercise.hints.length})
            </button>
          )}
          <button type="button" class="btn primary" onClick={() => setShowSolution((s) => !s)}>
            {showSolution ? 'Nascondi soluzione e griglia' : 'Mostra soluzione e griglia'}
          </button>
        </div>

        {revealedHints > 0 && (
          <div class="explanation-box">
            <h3>Aiuti</h3>
            <ul class="rules-list">
              {exercise.hints.slice(0, revealedHints).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        )}

        {showSolution && (
          <div class="explanation-box">
            <h3>Soluzione di riferimento</h3>
            <p>{exercise.solution.idea}</p>
            <pre class="code-box" tabIndex={0}>
              <code>{exercise.solution.pseudocode}</code>
            </pre>
            {exercise.solution.recurrence && (
              <p>
                <strong>Ricorrenza: </strong>
                {exercise.solution.recurrence}
              </p>
            )}
            <p>
              <strong>Complessità: </strong>
              {exercise.solution.complexity}
            </p>

            <h3>Griglia di autovalutazione</h3>
            <ul class="check-list">
              {exercise.rubric.map((item) => (
                <li key={item.id}>
                  <label class="check">
                    <input
                      type="checkbox"
                      checked={checkedIds.includes(item.id)}
                      onChange={(e) => toggleCheck(item.id, e.currentTarget.checked)}
                    />
                    <span>
                      {item.label} <span class="badge">+{item.points} pt</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <p>
              <strong>
                Punteggio stimato: {rubricEval.earned} / {rubricEval.max}
              </strong>
            </p>
          </div>
        )}
      </article>
    </>
  );
}
