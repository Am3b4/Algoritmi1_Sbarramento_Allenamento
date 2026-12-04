import type { DomandaAperta } from '../../engine/types';

export function OpenQuestionBox(props: {
  domanda: DomandaAperta;
  risposta?: string;
  voto?: 0 | 1 | 2 | null;
  onRate: (voto: 0 | 1 | 2) => void;
}) {
  const { domanda, risposta = '', voto = null, onRate } = props;

  return (
    <div class="open-box">
      <div class="open-compare">
        <div>
          <h4>La tua risposta</h4>
          {risposta.trim() ? (
            <pre class="code-box" tabIndex={0}>
              <code>{risposta}</code>
            </pre>
          ) : (
            <p class="muted">
              Niente di scritto qui. Se l’hai scritta su carta, confrontala con la soluzione.
            </p>
          )}
        </div>
        <div>
          <h4>Soluzione di riferimento</h4>
          <pre class="code-box" tabIndex={0}>
            <code>{domanda.soluzione}</code>
          </pre>
        </div>
      </div>

      <h4>Lista di controllo</h4>
      <ul class="check-list">
        {domanda.controlli.map((c, i) => (
          <li key={i}>
            <label class="check">
              <input type="checkbox" />
              <span>{c}</span>
            </label>
          </li>
        ))}
      </ul>

      <div class="vote-group" role="group" aria-label="Quanti punti ti dai?">
        <span>Quanti punti ti dai?</span>
        {([0, 1, 2] as const).map((v) => (
          <button
            key={v}
            type="button"
            class="btn"
            aria-pressed={voto === v ? 'true' : 'false'}
            onClick={() => onRate(v)}
          >
            {v === 1 ? '1 punto' : `${v} punti`}
          </button>
        ))}
      </div>
    </div>
  );
}
