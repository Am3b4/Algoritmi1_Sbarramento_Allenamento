import { componiRipasso, inScadenza } from '../../engine/selection';
import { titoloLezione } from '../../engine/types';
import { startReviewSession } from '../app-data';
import { showToast } from '../toast';
import type { AppPageProps } from './Home';

function previewText(raw: string, max = 120): string {
  const clean = raw.replace(/`+/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export function Review(props: AppPageProps) {
  const { catalog, archive } = props;
  const tentativi = archive.tentativi();
  const options = {
    dismissedIds: archive.reviewDismissed(),
    resetAfter: archive.reviewResetAt(),
  };
  const scadute = inScadenza(catalog, tentativi, new Date(), options);
  const piano = componiRipasso(catalog, tentativi, new Date(), Math.random, options);

  return (
    <>
      <h1>Ripasso errori</h1>
      <p>
        {scadute.length > 0
          ? `Oggi hai ${scadute.length} ${scadute.length === 1 ? 'domanda' : 'domande'} in scadenza.`
          : 'Oggi non hai domande in scadenza: il ripasso pesca dai tipi in cui vai peggio e da quelli che non hai mai provato.'}
      </p>

      <ul class="rules-list">
        <li>
          Questa sessione: {piano.dallaCoda}{' '}
          {piano.dallaCoda === 1 ? 'domanda già sbagliata' : 'domande già sbagliate'} e{' '}
          {piano.daiTipiDeboli} {piano.daiTipiDeboli === 1 ? 'nuova' : 'nuove'} dai tipi più deboli.
        </li>
        <li>
          Una domanda sbagliata o lasciata in bianco torna dopo 1 giorno; se la indovini torna dopo
          3 giorni, poi dopo 7. Alla terza risposta giusta esce dal ripasso.
        </li>
        <li>Se la sbagli di nuovo, riparte da capo.</li>
      </ul>

      <p class="toolbar">
        <button
          type="button"
          class="btn primary"
          disabled={piano.domande.length === 0}
          onClick={() => startReviewSession(catalog, archive)}
        >
          Inizia il ripasso
        </button>
      </p>

      {scadute.length > 0 && (
        <section>
          <h2>In scadenza oggi ({scadute.length})</h2>
          <ul class="review-list">
            {scadute.map((d) => {
              const tipo = catalog.tipi.get(d.tipo);
              return (
                <li key={d.id} class="review-card">
                  <div class="q-head">
                    <span>
                      <strong>{tipo?.titolo ?? d.tipo}</strong>
                      {tipo && (
                        <span class="muted small">
                          {' '}
                          · Lezione {tipo.lezione}: {titoloLezione(catalog, tipo.lezione)}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      class="btn small"
                      onClick={() => {
                        void archive
                          .rimuoviDalRipasso(d.id)
                          .then(() => showToast('Domanda rimossa dal ripasso'));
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
      )}
    </>
  );
}
