import { componiRipasso, inScadenza } from '../../engine/selection';
import { startReviewSession } from '../app-data';
import type { AppPageProps } from './Home';

export function Review(props: AppPageProps) {
  const { catalog, archive } = props;
  const tentativi = archive.tentativi();
  const scadute = inScadenza(catalog, tentativi).length;
  const piano = componiRipasso(catalog, tentativi);

  return (
    <>
      <h1>Ripasso errori</h1>
      <p>
        {scadute > 0
          ? `Oggi hai ${scadute} ${scadute === 1 ? 'domanda' : 'domande'} in scadenza.`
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
    </>
  );
}
