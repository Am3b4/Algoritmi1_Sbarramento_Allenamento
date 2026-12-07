import { formatData, numeroIt, percento, voto } from '../../engine/date-utils';
import { durataSimulazioneSecondi } from '../../engine/scoring';
import { inScadenza } from '../../engine/selection';
import { backupScaduto, prontezzaEsame, riepilogoAndamento, tipiDeboli } from '../../engine/stats';
import { EXAM_RULES, type CatalogIndex } from '../../engine/types';
import type { Archive } from '../../storage/archive';
import { startTrainingSession } from '../app-data';
import { Countdown } from '../components/Countdown';
import { href, type RouteId } from '../router';

export interface AppPageProps {
  params: string[];
  catalog: CatalogIndex;
  archive: Archive;
}

export function Home(props: AppPageProps) {
  const { catalog, archive } = props;
  const tentativi = archive.tentativi();
  const andamento = riepilogoAndamento(archive.simulazioni());
  const prontezza = prontezzaEsame(catalog, tentativi);
  const scadute = inScadenza(catalog, tentativi, new Date(), {
    dismissedIds: archive.reviewDismissed(),
    resetAfter: archive.reviewResetAt(),
  }).length;
  const deboli = tipiDeboli(catalog, tentativi, 3);
  const inCorso = archive.sessioneInCorso();
  const imp = archive.impostazioni();
  const minutiEffettivi = Math.round(durataSimulazioneSecondi(imp.minuti, imp.dsaExtraTime) / 60);
  const preferitiCount = archive.preferiti().length;
  const showBackupDue = backupScaduto(tentativi.length, archive.lastExportAt());

  const cards: {
    route: RouteId;
    params?: string[];
    title: string;
    text: string;
    badge?: string;
  }[] = [
    {
      route: 'allenamento',
      title: 'Allenamento mirato',
      text: 'Scegli lezioni, argomenti o tipi. Senza tempo, con la spiegazione dopo ogni risposta.',
    },
    {
      route: 'allenamento',
      params: ['sprint'],
      title: 'Sprint lampo',
      text: '10 domande veloci sulle tue 3 tipologie più deboli.',
    },
    {
      route: 'simulazione',
      title: 'Simulazione',
      text: `Come il test vero: 14 domande a risposta multipla e una aperta, ${minutiEffettivi} minuti.`,
      badge: imp.dsaExtraTime ? 'DSA +30%' : undefined,
    },
    {
      route: 'ripasso',
      title: 'Ripasso errori',
      text: 'Dieci domande: quelle che hai sbagliato e i tipi in cui vai peggio.',
      badge: scadute > 0 ? `${scadute} in scadenza` : undefined,
    },
    {
      route: 'teoria',
      title: 'Teoria',
      text: '16 schede di teoria (L01–L16, inclusi B-alberi) con ricerca, ancore e pannello rapido.',
    },
    {
      route: 'esercizi',
      title: 'Esercizi scritti (Parte 2)',
      text: '22 problemi originali su array, ordinamenti, heap, liste e alberi (inclusi B-alberi) con correzione a 3 livelli e simulazione da 20 punti.',
    },
    {
      route: 'statistiche',
      title: 'Statistiche e backup',
      text: 'Prontezza, heatmap, punti deboli, durata prova ed esportazione JSON.',
    },
    {
      route: 'preferiti',
      title: 'Preferiti',
      text: 'Le domande salvate con ☆ da rivedere prima dello sbarramento.',
      badge: preferitiCount > 0 ? `${preferitiCount}` : undefined,
    },
  ];

  return (
    <>
      <p class="hub-back">
        <a href="https://am3b4.github.io/AllenamentoInformatica/">← Tutte le materie</a>
      </p>
      <h1>Algoritmi 1 — Allenamento</h1>
      <p class="lead">
        {catalog.domande.size} domande su {catalog.lezioni.length} lezioni. Test di sbarramento: 15
        domande in 15 minuti (+2 se giusta, −1 se sbagliata, 0 in bianco), soglia{' '}
        {EXAM_RULES.soglia} su {EXAM_RULES.massimo}.
      </p>

      <Countdown archive={archive} />

      {inCorso && (
        <a class="banner-link" href={href('simulazione')}>
          <strong>Hai una simulazione in corso.</strong> Il tempo continua a scorrere: riprendila →
        </a>
      )}

      {showBackupDue && (
        <p class="notice" role="status">
          I dati sono salvati solo in questo browser:{' '}
          <a href={href('statistiche')}>esporta un backup</a> (l’ultimo ha più di 14 giorni o non
          c’è).
        </p>
      )}

      {andamento || prontezza ? (
        <section class="kpi-grid" aria-label="I tuoi risultati">
          {andamento && (
            <>
              <div class="kpi-box">
                <div class="kpi-label">Ultima simulazione</div>
                <div class="kpi-value">
                  {voto(andamento.ultimo.punteggio)}/{EXAM_RULES.massimo}
                </div>
                <div class="kpi-note">
                  {andamento.ultimo.punteggio >= EXAM_RULES.soglia
                    ? '✓ Superata'
                    : '✗ Non superata'}{' '}
                  · {formatData(andamento.ultimo.quando)}
                </div>
              </div>
              <div class="kpi-box">
                <div class="kpi-label">
                  {andamento.quanteInMedia > 1
                    ? `Media delle ultime ${andamento.quanteInMedia}`
                    : 'Media'}
                </div>
                <div class="kpi-value">{numeroIt(andamento.mediaUltime)}</div>
                <div class="kpi-note">
                  {percento(andamento.superate)} superate su {andamento.numero}
                </div>
              </div>
            </>
          )}
          {prontezza && (
            <div class="kpi-box">
              <div class="kpi-label">Prontezza stimata</div>
              <div class="kpi-value">
                {numeroIt(prontezza.punteggioStimato)}/{EXAM_RULES.massimo}
              </div>
              <div class="kpi-note">
                {prontezza.sufficiente ? '✓ Sopra soglia' : 'Sotto soglia'} ·{' '}
                {percento(prontezza.accuratezza)} su {prontezza.campione}
              </div>
            </div>
          )}
          <div class="kpi-box">
            <div class="kpi-label">Ripasso di oggi</div>
            <div class="kpi-value">{scadute}</div>
            <div class="kpi-note">
              {scadute === 1 ? 'domanda in scadenza' : 'domande in scadenza'}
            </div>
          </div>
        </section>
      ) : (
        <p class="notice">
          Non hai ancora fatto simulazioni. Comincia da una simulazione per vedere qui il tuo
          punteggio e i tipi di domanda da ripassare.
        </p>
      )}

      <ul class="cards">
        {cards.map((c) => (
          <li key={`${c.route}-${c.title}`}>
            <a class="card" href={href(c.route, ...(c.params ?? []))}>
              <strong>
                {c.title}
                {c.badge && <span class="card-badge">{c.badge}</span>}
              </strong>
              <span>{c.text}</span>
            </a>
          </li>
        ))}
      </ul>

      {deboli.length > 0 && (
        <section>
          <h2>
            {deboli.length === 1
              ? 'Il tipo di domanda in cui sbagli di più'
              : `I ${deboli.length} tipi di domanda in cui sbagli di più`}
          </h2>
          <ul class="weak-list">
            {deboli.map((r) => (
              <li key={r.tipo.id}>
                <button
                  type="button"
                  class="weak-btn"
                  onClick={() => startTrainingSession(catalog, archive, [r.tipo.id], r.tipo.titolo)}
                >
                  <span>
                    <strong>{r.tipo.titolo}</strong>
                    <span class="weak-meta">
                      {' '}
                      · Lezione {r.tipo.lezione} · {percento(r.accuratezza ?? 0)} nelle ultime{' '}
                      {r.recenti}
                    </span>
                  </span>
                  <span aria-hidden="true">Allenati →</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p class="disclaimer">
        Sito non ufficiale, fatto da studenti: non è collegato al corso né ai docenti. Le tue
        risposte restano solo in questo browser.
      </p>
    </>
  );
}
