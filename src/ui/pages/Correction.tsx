import { formatDataOra, formatDurata, voto } from '../../engine/date-utils';
import { frazione, normalizzaDecimi, riepilogoSimulazione } from '../../engine/scoring';
import { EXAM_RULES } from '../../engine/types';
import { ReviewCard } from '../components/ReviewCard';
import { href } from '../router';
import { copyText } from '../toast';
import type { AppPageProps } from './Home';

export function Correction(props: AppPageProps) {
  const { params, catalog, archive } = props;
  const sessionId = params[0] ?? '';
  const simulazione = archive.simulazioni().find((s) => s.sessione === sessionId);
  let tentativi = archive.tentativiDi(sessionId);

  if (tentativi.length === 0) {
    return (
      <>
        <h1>Sessione non trovata</h1>
        <p>Non ci sono risposte registrate per questa sessione.</p>
        <p class="toolbar">
          <a class="btn primary" href={href('home')}>
            Torna alla Home
          </a>
        </p>
      </>
    );
  }

  if (simulazione?.domande) {
    const posto = new Map(simulazione.domande.map((id, i) => [id, i]));
    tentativi = [...tentativi].sort(
      (a, b) => (posto.get(a.domanda) ?? 99) - (posto.get(b.domanda) ?? 99),
    );
  }

  const rateOpen = (idDomanda: string, v: 0 | 1 | 2) => {
    void archive.valutaAperta(sessionId, idDomanda, v);
  };

  if (simulazione) {
    const r = riepilogoSimulazione(tentativi);
    const daValutare = tentativi.find((t) => t.daValutare);

    return (
      <>
        <h1>Correzione della simulazione</h1>
        <p class="muted">
          {formatDataOra(simulazione.quando)}
          {simulazione.tempoScaduto ? ' · consegnata allo scadere del tempo' : ''}
        </p>

        <section class={`score-hero ${r.superata ? 'ok' : 'ko'}`}>
          <div>
            <span class="score-big">{voto(r.punteggio)}</span>{' '}
            <span class="muted">/ {EXAM_RULES.massimo}</span>
            <div class="small muted">
              Normalizzato per scritto: {normalizzaDecimi(r.punteggio)} / 10
            </div>
          </div>
          <div>
            <strong>{r.superata ? '✓ Superata' : '✗ Non superata'}</strong>
            <span class="muted"> · soglia {EXAM_RULES.soglia}</span>
          </div>
        </section>

        {daValutare && (
          <a
            class="banner-link no-print"
            href={`#d-${daValutare.domanda}`}
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById(`d-${daValutare.domanda}`)
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <strong>Manca la domanda aperta.</strong> Confrontala con la soluzione e datti 0, 1 o 2
            punti: il punteggio si aggiorna ↓
          </a>
        )}

        <section class="kpi-grid">
          <div class="kpi-box">
            <div class="kpi-label">Giuste</div>
            <div class="kpi-value">{r.giuste}</div>
            <div class="kpi-note">+{r.giuste * 2} punti</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">Sbagliate</div>
            <div class="kpi-value">{r.sbagliate}</div>
            <div class="kpi-note">{r.sbagliate ? `−${r.sbagliate} punti` : '0 punti'}</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">In bianco</div>
            <div class="kpi-value">{r.bianche}</div>
            <div class="kpi-note">0 punti</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">Aperta</div>
            <div class="kpi-value">{r.apertaDaValutare ? '?' : (r.aperta ?? '–')}</div>
            <div class="kpi-note">{r.apertaDaValutare ? 'da valutare' : 'punti su 2'}</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">Tempo</div>
            <div class="kpi-value">{formatDurata(simulazione.secondi)}</div>
            <div class="kpi-note">su {formatDurata(simulazione.durata)}</div>
          </div>
        </section>

        <div class="toolbar no-print">
          <a class="btn" href={href('home')}>
            Home
          </a>
          <a class="btn" href={href('statistiche')}>
            Statistiche
          </a>
          <a class="btn primary" href={href('ripasso')}>
            Ripassa gli errori
          </a>
          <button type="button" class="btn" onClick={() => window.print()}>
            Stampa / Salva PDF
          </button>
          {simulazione.seed !== undefined && (
            <button
              type="button"
              class="btn"
              onClick={() =>
                copyText(
                  `${window.location.origin}${window.location.pathname}${href('simulazione', 'condivisa', String(simulazione.seed))}`,
                  'Link prova condivisa copiato negli appunti.',
                )
              }
            >
              Copia link prova
            </button>
          )}
        </div>

        <h2>Le domande</h2>
        {tentativi.map((t, i) => (
          <ReviewCard
            key={t.domanda}
            catalog={catalog}
            tentativo={t}
            archive={archive}
            numero={i + 1}
            onRateOpen={
              catalog.domande.get(t.domanda)?.formato === 'aperta'
                ? (val) => rateOpen(t.domanda, val)
                : undefined
            }
          />
        ))}
      </>
    );
  }

  const giuste = tentativi.filter((t) => frazione(t.esito) === 1).length;
  const sbagliate = tentativi.filter(
    (t) => t.esito === 'sbagliata' || t.esito === 'aperta-0' || t.esito === 'aperta-1',
  ).length;
  const bianche = tentativi.filter((t) => t.esito === 'bianca').length;
  const isReview = tentativi[0]?.modalita === 'ripasso';

  return (
    <>
      <h1>{isReview ? 'Ripasso finito' : 'Allenamento finito'}</h1>
      <p class="muted">{formatDataOra(tentativi[0]?.quando ?? '')}</p>

      <section class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">Giuste</div>
          <div class="kpi-value">
            {giuste} su {tentativi.length}
          </div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Sbagliate</div>
          <div class="kpi-value">{sbagliate}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">Non lo so</div>
          <div class="kpi-value">{bianche}</div>
        </div>
      </section>

      <p class="muted">
        Le domande sbagliate o lasciate in bianco torneranno nel ripasso tra un giorno.
      </p>

      <div class="toolbar no-print">
        <a class="btn" href={href('home')}>
          Home
        </a>
        <a class="btn" href={href('statistiche')}>
          Statistiche
        </a>
        <a class="btn primary" href={href('allenamento')}>
          Nuovo allenamento
        </a>
        <button type="button" class="btn" onClick={() => window.print()}>
          Stampa / Salva PDF
        </button>
      </div>

      <h2>Le domande</h2>
      {tentativi.map((t, i) => (
        <ReviewCard
          key={`${t.domanda}-${i}`}
          catalog={catalog}
          tentativo={t}
          numero={i + 1}
          onRateOpen={
            catalog.domande.get(t.domanda)?.formato === 'aperta'
              ? (val) => rateOpen(t.domanda, val)
              : undefined
          }
        />
      ))}
    </>
  );
}
