import { titoloLezione, type Domanda } from '../../engine/types';
import { startQuestionListSession } from '../app-data';
import { href } from '../router';
import { showToast } from '../toast';
import type { AppPageProps } from './Home';

function previewText(raw: string, max = 140): string {
  const clean = raw.replace(/`+/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export function Bookmarks(props: AppPageProps) {
  const { catalog, archive } = props;
  const ids = archive.preferiti();
  const domande = ids
    .map((id) => catalog.domande.get(id))
    .filter((d): d is Domanda => d !== undefined);

  const perLezione = new Map<number, Domanda[]>();
  for (const d of domande) {
    const lez = catalog.tipi.get(d.tipo)?.lezione ?? 0;
    perLezione.set(lez, [...(perLezione.get(lez) ?? []), d]);
  }
  const gruppi = [...perLezione.entries()].sort(([a], [b]) => a - b);

  return (
    <section class="bookmarks">
      <h1>Preferiti</h1>
      <p class="lead">Domande salvate con ☆ da rivedere prima dello sbarramento.</p>

      {domande.length === 0 ? (
        <p class="notice">
          Non hai ancora domande salvate nei preferiti. Premi <strong>☆ Salva</strong> in{' '}
          <a href={href('allenamento')}>Allenamento</a> o nella correzione di una prova.
        </p>
      ) : (
        <>
          <p class="toolbar">
            <button
              type="button"
              class="btn primary"
              onClick={() => startQuestionListSession(domande, 'Domande preferite')}
            >
              Allenati sui preferiti ({domande.length})
            </button>
          </p>

          {gruppi.map(([lezione, list]) => (
            <section key={lezione}>
              <h2>
                Lezione {lezione}: {titoloLezione(catalog, lezione)}
              </h2>
              <ul class="review-list">
                {list.map((d) => {
                  const tipo = catalog.tipi.get(d.tipo);
                  return (
                    <li key={d.id} class="review-card">
                      <div class="q-head">
                        <strong>{tipo?.titolo ?? d.tipo}</strong>
                        <button
                          type="button"
                          class="btn small"
                          onClick={() => {
                            void archive
                              .rimuoviPreferito(d.id)
                              .then(() => showToast('Rimossa dai preferiti'));
                          }}
                        >
                          Rimuovi
                        </button>
                      </div>
                      <p class="muted small">{previewText(d.testo)}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </section>
  );
}
