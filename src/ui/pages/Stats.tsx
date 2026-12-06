import { useRef, useState } from 'preact/hooks';
import {
  conSegno,
  formatData,
  formatDataOra,
  formatDurata,
  giornoLocale,
  numeroIt,
  percento,
  voto,
} from '../../engine/date-utils';
import { durataSimulazioneSecondi } from '../../engine/scoring';
import {
  altriNumeri,
  attivitaGiornaliera,
  backupScaduto,
  perArgomento,
  perLezione,
  perTipo,
  prontezzaEsame,
  riepilogoAndamento,
  tipiMaiProvati,
  trappole,
  ultimiTentativi,
} from '../../engine/stats';
import {
  chiaveArgomento,
  EXAM_RULES,
  type CatalogIndex,
  type Tentativo,
  type TipoDomanda,
} from '../../engine/types';
import type { Archive } from '../../storage/archive';
import { startTrainingSession } from '../app-data';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Countdown } from '../components/Countdown';
import { ReviewCard } from '../components/ReviewCard';
import { TrendChart } from '../components/TrendChart';
import { ETICHETTE_FREQUENZA, repoGithub } from '../config';
import { href } from '../router';
import { showToast } from '../toast';
import type { AppPageProps } from './Home';

type DetailLevel = 'lezione' | 'argomento' | 'tipo';

function AccuracyMeasure(props: { accuratezza: number | null }) {
  if (props.accuratezza === null) {
    return <span class="muted small">nessuna risposta</span>;
  }
  const pct = Math.round(props.accuratezza * 100);
  return (
    <span class="stat-measure">
      <span class="stat-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span>{percento(props.accuratezza)}</span>
    </span>
  );
}

function ExpandableStatRow(props: {
  catalog: CatalogIndex;
  archive: Archive;
  tentativi: readonly Tentativo[];
  titolo: string;
  sottotitolo: string | null;
  accuratezza: number | null;
  filtroTipo: (t: TipoDomanda) => boolean;
  etichetta: string;
}) {
  const { catalog, archive, tentativi, titolo, sottotitolo, accuratezza, filtroTipo, etichetta } =
    props;
  const [opened, setOpened] = useState(false);

  const tipi = opened
    ? [...catalog.tipi.values()].filter((t) => filtroTipo(t) && catalog.perTipo.has(t.id))
    : [];
  const ultimi = opened ? ultimiTentativi(catalog, tentativi, filtroTipo, 5) : [];

  return (
    <details
      class="stat-details"
      onToggle={(e) => {
        if ((e.currentTarget as HTMLDetailsElement).open && !opened) setOpened(true);
      }}
    >
      <summary>
        <span>
          <strong>{titolo}</strong>
          {sottotitolo && <span class="muted small"> · {sottotitolo}</span>}
        </span>
        <AccuracyMeasure accuratezza={accuratezza} />
      </summary>
      {opened && (
        <div class="stat-details-body">
          <p class="toolbar">
            <button
              type="button"
              class="btn primary"
              onClick={() =>
                startTrainingSession(
                  catalog,
                  archive,
                  tipi.map((t) => t.id),
                  etichetta,
                )
              }
            >
              Allenati su questo
            </button>
          </p>
          {ultimi.length > 0 ? (
            <>
              <h4>
                {ultimi.length === 1 ? 'L’ultima risposta' : `Le ultime ${ultimi.length} risposte`}
              </h4>
              {ultimi.map((t, i) => (
                <ReviewCard
                  key={`${t.sessione}-${t.domanda}-${i}`}
                  catalog={catalog}
                  tentativo={t}
                />
              ))}
            </>
          ) : (
            <p class="muted">Non hai ancora risposto a domande di questo gruppo.</p>
          )}
        </div>
      )}
    </details>
  );
}

function downloadJson(filename: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type ResetMode = 'stats' | 'review' | 'all';

const RESET_INFO: Record<ResetMode, { title: string; msg: string; label: string }> = {
  stats: {
    title: 'Azzerare statistiche e storico?',
    msg: 'Verranno cancellate le risposte registrate, lo storico delle simulazioni e i tentativi scritti. I preferiti, il tema e le preferenze di accessibilità resteranno invariati.',
    label: 'Azzera statistiche',
  },
  review: {
    title: 'Svuotare la coda di ripasso?',
    msg: 'Le domande attualmente in coda verranno rimosse dal ripasso spaziato. Solo gli errori futuri entreranno in ripasso. Statistiche e preferiti resteranno invariati.',
    label: 'Svuota ripasso',
  },
  all: {
    title: 'Azzerare tutti i progressi?',
    msg: 'Verranno cancellati risposte, simulazioni, esercizi scritti, preferiti, coda di ripasso e data dell’appello da questo browser. Tema e accessibilità resteranno invariati.',
    label: 'Azzera tutto',
  },
};

function heatLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count < 5) return 1;
  if (count < 15) return 2;
  if (count < 30) return 3;
  return 4;
}

export function Stats(props: AppPageProps) {
  const { catalog, archive } = props;
  const [level, setLevel] = useState<DetailLevel>('lezione');
  const [showAllTraps, setShowAllTraps] = useState(false);
  const [confirmResetMode, setConfirmResetMode] = useState<ResetMode | null>(null);
  const [confirmDeleteSim, setConfirmDeleteSim] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tentativi = archive.tentativi();
  const simulazioni = archive.simulazioni();
  const imp = archive.impostazioni();
  const andamento = riepilogoAndamento(simulazioni);
  const prontezza = prontezzaEsame(catalog, tentativi);
  const activity = attivitaGiornaliera(tentativi, 84);
  const altri = altriNumeri(tentativi);
  const tutteTrappole = trappole(catalog, tentativi);
  const visibleTraps = showAllTraps ? tutteTrappole : tutteTrappole.slice(0, 8);
  const repo = repoGithub();
  const showBackupDue = backupScaduto(tentativi.length, archive.lastExportAt());

  const risposteCount = (n: number) => (n === 1 ? '1 risposta' : `${n} risposte`);
  const effectiveMinutes = Math.round(durataSimulazioneSecondi(imp.minuti, imp.dsaExtraTime) / 60);

  const handleImportFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const res = await archive.importa(parsed);
      showToast(`Importate ${res.tentativi} risposte e ${res.simulazioni} simulazioni nuove.`);
    } catch (err) {
      showToast(
        err instanceof SyntaxError
          ? 'Il file non è un JSON valido.'
          : err instanceof Error
            ? err.message
            : 'Importazione non riuscita.',
      );
    }
  };

  return (
    <>
      <h1>Statistiche e impostazioni</h1>
      <Countdown archive={archive} editable />

      {showBackupDue && (
        <p class="notice" role="status">
          I tuoi dati sono solo in questo browser e non fai un backup da più di 14 giorni (o mai):{' '}
          <button
            type="button"
            class="linklike"
            onClick={() => document.getElementById('backup-h')?.scrollIntoView()}
          >
            vai al backup
          </button>
          .
        </p>
      )}

      {tentativi.length === 0 ? (
        <section>
          <p>
            Qui vedrai l’andamento delle simulazioni, le lezioni e i tipi di domanda in cui sbagli
            di più e gli errori tipici in cui cadi. Per ora non hai ancora risposto a nessuna
            domanda.
          </p>
          <p class="toolbar">
            <a class="btn primary" href={href('simulazione')}>
              Fai una simulazione
            </a>
            <a class="btn" href={href('allenamento')}>
              Allenati su un argomento
            </a>
          </p>
        </section>
      ) : (
        <>
          <section>
            <h2>Sto migliorando?</h2>
            {andamento ? (
              <>
                <div class="kpi-grid">
                  <div class="kpi-box">
                    <div class="kpi-label">Ultimo punteggio</div>
                    <div class="kpi-value">
                      {voto(andamento.ultimo.punteggio)}/{EXAM_RULES.massimo}
                    </div>
                    <div class="kpi-note">
                      {andamento.ultimo.punteggio >= EXAM_RULES.soglia
                        ? '✓ Superata'
                        : '✗ Non superata'}
                    </div>
                  </div>
                  <div class="kpi-box">
                    <div class="kpi-label">
                      {andamento.quanteInMedia > 1
                        ? `Media delle ultime ${andamento.quanteInMedia}`
                        : 'Media'}
                    </div>
                    <div class="kpi-value">{numeroIt(andamento.mediaUltime)}</div>
                    <div class="kpi-note">soglia {EXAM_RULES.soglia}</div>
                  </div>
                  <div class="kpi-box">
                    <div class="kpi-label">Simulazioni superate</div>
                    <div class="kpi-value">{percento(andamento.superate)}</div>
                    <div class="kpi-note">su {andamento.numero}</div>
                  </div>
                </div>

                <h3>Punteggio delle simulazioni (su {EXAM_RULES.massimo})</h3>
                <TrendChart simulazioni={simulazioni} />

                <details class="stat-details">
                  <summary>
                    <strong>Storico delle simulazioni ({simulazioni.length})</strong>
                  </summary>
                  <div class="stat-details-body scroll-x">
                    <table class="history">
                      <thead>
                        <tr>
                          <th scope="col">Data</th>
                          <th scope="col">Punti</th>
                          <th scope="col">Esito</th>
                          <th scope="col">Tempo</th>
                          <th scope="col">Azione</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...simulazioni].reverse().map((s) => (
                          <tr key={s.sessione}>
                            <td>{formatDataOra(s.quando)}</td>
                            <td>{voto(s.punteggio)}</td>
                            <td>
                              {s.punteggio >= EXAM_RULES.soglia ? '✓ Superata' : '✗ Non superata'}
                              {s.apertaDaValutare ? ' (aperta da valutare)' : ''}
                              {s.condivisa ? ' · condivisa' : ''}
                            </td>
                            <td>{formatDurata(s.secondi)}</td>
                            <td class="toolbar">
                              <a href={href('correzione', s.sessione)}>Rivedi</a>
                              <button
                                type="button"
                                class="btn small danger"
                                onClick={() => setConfirmDeleteSim(s.sessione)}
                              >
                                Elimina
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            ) : (
              <p class="muted">
                Non hai ancora fatto simulazioni: il grafico dei punteggi comparirà dopo la prima.
              </p>
            )}
          </section>

          <section>
            <h2>Prontezza e attività</h2>
            {prontezza ? (
              <div class="kpi-grid">
                <div class="kpi-box">
                  <div class="kpi-label">Punteggio stimato</div>
                  <div class="kpi-value">
                    {numeroIt(prontezza.punteggioStimato)}/{EXAM_RULES.massimo}
                  </div>
                  <div class="kpi-note">
                    {prontezza.sufficiente ? '✓ Sopra soglia' : 'Sotto soglia'} (soglia{' '}
                    {EXAM_RULES.soglia})
                  </div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">Accuratezza recente</div>
                  <div class="kpi-value">{percento(prontezza.accuratezza)}</div>
                  <div class="kpi-note">ultime {prontezza.campione} risposte</div>
                </div>
              </div>
            ) : (
              <p class="muted">
                Rispondi ad almeno 5 domande per vedere la stima di prontezza sullo sbarramento.
              </p>
            )}
            <figure class="heatmap-wrap">
              <div class="heatmap" role="img" aria-label="Attività delle ultime 12 settimane">
                {activity.map((d) => (
                  <span
                    key={d.giorno}
                    class={`heat-cell l${heatLevel(d.count)}`}
                    title={`${d.giorno}: ${d.count} ${d.count === 1 ? 'risposta' : 'risposte'}`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <figcaption class="small muted">
                Ultime 12 settimane: {activity.filter((d) => d.count > 0).length} giorni attivi,{' '}
                {activity.reduce((s, d) => s + d.count, 0)} risposte.{' '}
                <a href={href('allenamento', 'sprint')}>Sprint sui punti deboli →</a>
              </figcaption>
            </figure>
          </section>

          <section>
            <h2>Dove sbaglio?</h2>
            <div class="tabs-bar" role="tablist" aria-label="Livello di dettaglio">
              {(
                [
                  ['lezione', 'Per lezione'],
                  ['argomento', 'Per argomento'],
                  ['tipo', 'Per tipo'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  role="tab"
                  aria-selected={level === val ? 'true' : 'false'}
                  onClick={() => setLevel(val)}
                >
                  {label}
                </button>
              ))}
            </div>

            {level === 'lezione' &&
              perLezione(catalog, tentativi).map((r) => (
                <ExpandableStatRow
                  key={r.lezione}
                  catalog={catalog}
                  archive={archive}
                  tentativi={tentativi}
                  titolo={`${r.lezione}. ${r.titolo}`}
                  sottotitolo={r.risposte ? risposteCount(r.risposte) : null}
                  accuratezza={r.accuratezza}
                  filtroTipo={(t) => t.lezione === r.lezione}
                  etichetta={`Lezione ${r.lezione}: ${r.titolo}`}
                />
              ))}

            {level === 'argomento' &&
              (() => {
                const rows = perArgomento(catalog, tentativi);
                if (rows.length === 0) return <p class="muted">Ancora nessuna risposta.</p>;
                return rows.map((r) => (
                  <ExpandableStatRow
                    key={r.chiave}
                    catalog={catalog}
                    archive={archive}
                    tentativi={tentativi}
                    titolo={r.argomento}
                    sottotitolo={`Lezione ${r.lezione} · ${risposteCount(r.risposte)}`}
                    accuratezza={r.accuratezza}
                    filtroTipo={(t) => chiaveArgomento(t) === r.chiave}
                    etichetta={r.argomento}
                  />
                ));
              })()}

            {level === 'tipo' &&
              (() => {
                const rows = perTipo(catalog, tentativi);
                const maiProvati = tipiMaiProvati(catalog, tentativi);
                return (
                  <>
                    <p class="muted">
                      In ordine di priorità di ripasso: prima i tipi in cui sbagli di più e che
                      escono più spesso. La percentuale conta le ultime 10 risposte.
                    </p>
                    {rows.map((r) => (
                      <ExpandableStatRow
                        key={r.tipo.id}
                        catalog={catalog}
                        archive={archive}
                        tentativi={tentativi}
                        titolo={r.tipo.titolo}
                        sottotitolo={`Lezione ${r.tipo.lezione} · ${risposteCount(r.tentativi)} · ultima il ${formatData(r.ultimo ?? '')} · ${ETICHETTE_FREQUENZA[r.tipo.frequenza].toLowerCase()}`}
                        accuratezza={r.accuratezza}
                        filtroTipo={(t) => t.id === r.tipo.id}
                        etichetta={r.tipo.titolo}
                      />
                    ))}
                    {maiProvati.length > 0 && (
                      <div style={{ marginTop: '14px' }}>
                        <p>
                          {maiProvati.length} tipi di domanda su {catalog.tipi.size} non li hai mai
                          provati.
                        </p>
                        <button
                          type="button"
                          class="btn"
                          onClick={() =>
                            startTrainingSession(
                              catalog,
                              archive,
                              maiProvati.map((t) => t.id),
                              'Tipi mai provati',
                            )
                          }
                        >
                          Allenati sui tipi mai provati
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
          </section>

          <section>
            <h2>Come sbaglio?</h2>
            {tutteTrappole.length === 0 ? (
              <p class="muted">
                Quando sbagli una domanda, qui compare l’errore tipico che porta a quella risposta,
                con il numero di volte in cui ci sei caduto.
              </p>
            ) : (
              <>
                <ul class="trap-list">
                  {visibleTraps.map((t) => (
                    <li key={`${t.tipo.id}-${t.codice}`} class="trap-item">
                      <p>
                        <strong>{t.volte === 1 ? '1 errore' : `${t.volte} errori`}</strong> su{' '}
                        {t.erroriDelTipo} in «{t.tipo.titolo}»{' '}
                        <span class="muted">· Lezione {t.tipo.lezione}</span>
                      </p>
                      <span class="stat-bar" aria-hidden="true">
                        <span
                          style={{ width: `${Math.round((t.volte / t.erroriDelTipo) * 100)}%` }}
                        />
                      </span>
                      <p>{t.testo}</p>
                      <button
                        type="button"
                        class="btn small"
                        onClick={() =>
                          startTrainingSession(catalog, archive, [t.tipo.id], t.tipo.titolo)
                        }
                      >
                        Allenati su questo tipo
                      </button>
                    </li>
                  ))}
                </ul>
                {tutteTrappole.length > 8 && !showAllTraps && (
                  <button type="button" class="btn" onClick={() => setShowAllTraps(true)}>
                    Mostra le altre {tutteTrappole.length - 8}
                  </button>
                )}
              </>
            )}
          </section>

          <section>
            <h2>Altri numeri</h2>
            {altri.risposteSimulazione > 0 ? (
              <div class="kpi-grid">
                <div class="kpi-box">
                  <div class="kpi-label">Tempo medio per domanda</div>
                  <div class="kpi-value">{Math.round(altri.secondiPerDomanda ?? 0)} s</div>
                  <div class="kpi-note">
                    {(altri.secondiPerDomanda ?? 0) <= 60
                      ? '✓ sotto i 60 secondi'
                      : '✗ deve stare sotto i 60 secondi'}
                  </div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">Risposte in bianco</div>
                  <div class="kpi-value">{percento(altri.bianche ?? 0)}</div>
                  <div class="kpi-note">in simulazione</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">Saldo risposte incerte</div>
                  <div class="kpi-value">
                    {altri.incerte.numero > 0 ? `${conSegno(altri.incerte.saldo)} punti` : '–'}
                  </div>
                  <div class="kpi-note">
                    {altri.incerte.numero > 0
                      ? `${altri.incerte.giuste} giuste su ${altri.incerte.numero} segnate «non sono sicuro»`
                      : 'segna «non sono sicuro» in simulazione per misurarlo'}
                  </div>
                </div>
              </div>
            ) : (
              <p class="muted">
                Tempo per domanda, risposte in bianco e saldo delle risposte incerte si calcolano
                sulle simulazioni.
              </p>
            )}
          </section>
        </>
      )}

      <section class="settings-section">
        <h2>Impostazioni simulazione</h2>
        <p>
          <label for="sim-minutes">
            Durata base in minuti <span class="muted">(nel test vero sono 15)</span>
          </label>
        </p>
        <p>
          <input
            id="sim-minutes"
            type="number"
            min={5}
            max={60}
            step={1}
            inputmode="numeric"
            value={imp.minuti}
            onChange={(e) => {
              const next = Math.min(
                60,
                Math.max(5, Math.round(Number(e.currentTarget.value)) || 15),
              );
              e.currentTarget.value = String(next);
              void archive.salvaImpostazioni({ minuti: next });
            }}
          />
        </p>
        <label class="check">
          <input
            type="checkbox"
            checked={imp.dsaExtraTime}
            onChange={(e) =>
              void archive.salvaImpostazioni({ dsaExtraTime: e.currentTarget.checked })
            }
          />
          <span>
            <strong>Tempo aggiuntivo DSA (+30%)</strong> — durata effettiva: {effectiveMinutes}{' '}
            minuti
          </span>
        </label>
      </section>

      <section class="settings-section" aria-labelledby="backup-h">
        <h2 id="backup-h">I tuoi dati (Backup JSON)</h2>
        <p>
          In questo browser ci sono {tentativi.length} risposte e {simulazioni.length} simulazioni.
          Restano solo qui: per passare da un dispositivo all’altro, esporta un file e importalo
          sull’altro (senza doppioni).
        </p>
        <div class="toolbar">
          <button
            type="button"
            class="btn"
            onClick={() => {
              downloadJson(`algo1-dati-${giornoLocale()}.json`, JSON.stringify(archive.esporta()));
              void archive.segnaEsportazione();
              showToast('Backup JSON esportato.');
            }}
          >
            Esporta i dati
          </button>
          <button type="button" class="btn" onClick={() => fileInputRef.current?.click()}>
            Importa i dati
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={handleImportFile}
          />
        </div>
        <h3>Azzera progressi</h3>
        <p class="hint">Tema e preferenze di accessibilità restano sempre invariati.</p>
        <div class="toolbar">
          <button
            type="button"
            class="btn"
            disabled={tentativi.length === 0 && simulazioni.length === 0}
            onClick={() => setConfirmResetMode('stats')}
          >
            Azzera statistiche e storico
          </button>
          <button type="button" class="btn" onClick={() => setConfirmResetMode('review')}>
            Svuota ripasso
          </button>
          <button type="button" class="btn danger" onClick={() => setConfirmResetMode('all')}>
            Azzera tutti i progressi
          </button>
        </div>
      </section>

      <section class="settings-section">
        <h2>Informazioni</h2>
        <p>
          {catalog.domande.size} domande di {catalog.tipi.size} tipi, su {catalog.lezioni.length}{' '}
          lezioni. Sito non ufficiale, fatto da studenti: non è collegato al corso né ai docenti.
        </p>
        <p>
          Hai trovato una domanda sbagliata? Usa «Segnala un errore» sotto la sua spiegazione.
          {repo && (
            <>
              {' '}
              Il codice e le domande sono su{' '}
              <a href={`https://github.com/${repo}`} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              .
            </>
          )}
        </p>
      </section>

      <ConfirmDialog
        open={confirmDeleteSim !== null}
        title="Eliminare questa simulazione?"
        message="La simulazione verrà rimossa dallo storico. Non si può annullare."
        confirmLabel="Elimina"
        danger
        onConfirm={() => {
          const targetId = confirmDeleteSim;
          setConfirmDeleteSim(null);
          if (targetId) {
            void archive
              .eliminaSimulazione(targetId)
              .then(() => showToast('Simulazione eliminata dallo storico.'));
          }
        }}
        onCancel={() => setConfirmDeleteSim(null)}
      />

      <ConfirmDialog
        open={confirmResetMode !== null}
        title={confirmResetMode ? RESET_INFO[confirmResetMode].title : ''}
        message={confirmResetMode ? RESET_INFO[confirmResetMode].msg : ''}
        confirmLabel={confirmResetMode ? RESET_INFO[confirmResetMode].label : 'Conferma'}
        danger={confirmResetMode === 'all'}
        onConfirm={() => {
          const mode = confirmResetMode;
          setConfirmResetMode(null);
          if (mode === 'stats') {
            void archive.azzeraStatistiche().then(() => showToast('Statistiche azzerate.'));
          } else if (mode === 'review') {
            void archive.azzeraRipasso().then(() => showToast('Coda di ripasso svuotata.'));
          } else if (mode === 'all') {
            void archive.azzera().then(() => showToast('Tutti i progressi sono stati azzerati.'));
          }
        }}
        onCancel={() => setConfirmResetMode(null)}
      />
    </>
  );
}
