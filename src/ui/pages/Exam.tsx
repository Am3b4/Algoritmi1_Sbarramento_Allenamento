import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { formatDurata, idSessione } from '../../engine/date-utils';
import { newSeed, rng } from '../../engine/rng';
import {
  creaTentativo,
  durataSimulazioneSecondi,
  riepilogoSimulazione,
} from '../../engine/scoring';
import { componiSimulazione } from '../../engine/selection';
import { EXAM_RULES, type CatalogIndex, type Domanda } from '../../engine/types';
import type { Archive, SessioneSimulazione } from '../../storage/archive';
import { navigateHash } from '../app-data';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { OptionGroup } from '../components/OptionGroup';
import { QuestionBody } from '../components/QuestionBody';
import type { AppPageProps } from './Home';

function hasAnswer(session: SessioneSimulazione, d: Domanda): boolean {
  const r = session.risposte[d.id];
  if (!r) return false;
  return d.formato === 'multipla' ? r.scelta != null : r.testo.trim() !== '';
}

function createNewSession(catalog: CatalogIndex, archive: Archive): SessioneSimulazione {
  const domande = componiSimulazione(catalog, archive.tentativi());
  const now = Date.now();
  const imp = archive.impostazioni();
  const durata = durataSimulazioneSecondi(imp.minuti, imp.dsaExtraTime);
  const rand = rng(newSeed());

  const ordini: SessioneSimulazione['ordini'] = {};
  const risposte: SessioneSimulazione['risposte'] = {};
  const tempi: SessioneSimulazione['tempi'] = {};

  for (const d of domande) {
    if (d.formato === 'multipla') {
      ordini[d.id] = rand.shuffle([0, 1, 2, 3]);
    }
    risposte[d.id] = { scelta: null, incerta: false, testo: '' };
    tempi[d.id] = 0;
  }

  return {
    id: idSessione(),
    domande: domande.map((d) => d.id),
    ordini,
    risposte,
    tempi,
    indice: 0,
    inizio: now,
    scadenza: now + durata * 1000,
    durata,
  };
}

async function finalizeSession(
  catalog: CatalogIndex,
  archive: Archive,
  session: SessioneSimulazione,
  tempoScaduto: boolean,
): Promise<void> {
  const quando = new Date().toISOString();
  const tentativi = session.domande
    .map((id) => {
      const d = catalog.domande.get(id);
      if (!d) return null;
      const r = session.risposte[id] ?? { scelta: null, incerta: false, testo: '' };
      return creaTentativo(d, {
        scelta: r.scelta,
        incerta: r.incerta,
        testo: r.testo,
        secondi: Math.round(session.tempi[id] ?? 0),
        modalita: 'simulazione',
        sessione: session.id,
        quando,
      });
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  await archive.aggiungiTentativi(tentativi);
  await archive.aggiungiSimulazione({
    sessione: session.id,
    quando,
    ...riepilogoSimulazione(tentativi),
    secondi: Math.min(session.durata, Math.round((Date.now() - session.inizio) / 1000)),
    durata: session.durata,
    tempoScaduto,
    domande: session.domande,
  });
  await archive.cancellaSessione();
  navigateHash(`#/correzione/${encodeURIComponent(session.id)}`);
}

function ExamRunner(props: {
  catalog: CatalogIndex;
  archive: Archive;
  initialSession: SessioneSimulazione;
}) {
  const { catalog, archive, initialSession } = props;
  const sessionRef = useRef<SessioneSimulazione>(structuredClone(initialSession));
  const lastTickRef = useRef<number>(Date.now());
  const closedRef = useRef<boolean>(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [, setVersion] = useState(0);
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, (initialSession.scadenza - Date.now()) / 1000),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const forceRender = useCallback(() => setVersion((v) => v + 1), []);

  const recordTime = useCallback(() => {
    const s = sessionRef.current;
    const currentId = s.domande[s.indice];
    const now = Date.now();
    if (currentId) {
      s.tempi[currentId] = (s.tempi[currentId] ?? 0) + (now - lastTickRef.current) / 1000;
    }
    lastTickRef.current = now;
  }, []);

  const persist = useCallback(() => {
    recordTime();
    void archive.salvaSessione(sessionRef.current);
  }, [archive, recordTime]);

  const submit = useCallback(
    (tempoScaduto: boolean) => {
      if (closedRef.current) return;
      closedRef.current = true;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      recordTime();
      void finalizeSession(catalog, archive, sessionRef.current, tempoScaduto);
    },
    [archive, catalog, recordTime],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const rem = Math.max(0, (sessionRef.current.scadenza - Date.now()) / 1000);
      setRemaining(rem);
      if (rem <= 0 && !closedRef.current) {
        submit(true);
      }
    }, 500);

    return () => {
      clearInterval(interval);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (!closedRef.current) {
        recordTime();
        void archive.salvaSessione(sessionRef.current);
      }
    };
  }, [archive, recordTime, submit]);

  const goTo = useCallback(
    (idx: number) => {
      const s = sessionRef.current;
      if (idx < 0 || idx >= s.domande.length) return;
      persist();
      s.indice = idx;
      forceRender();
      window.scrollTo(0, 0);
    },
    [forceRender, persist],
  );

  const chooseOption = useCallback(
    (optIndex: number) => {
      const s = sessionRef.current;
      const d = catalog.domande.get(s.domande[s.indice] ?? '');
      if (!d || d.formato !== 'multipla') return;
      const r = s.risposte[d.id];
      if (!r) return;
      r.scelta = r.scelta === optIndex ? null : optIndex;
      persist();
      forceRender();
    },
    [catalog, forceRender, persist],
  );

  useEffect(() => {
    const onAppNav = (e: Event) => {
      const delta = (e as CustomEvent<number>).detail;
      if (delta === 1 || delta === -1) goTo(sessionRef.current.indice + delta);
    };
    const onAppCorrect = () => setConfirmOpen(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmOpen || document.querySelector('dialog[open]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.matches('textarea, input')) return;

      const s = sessionRef.current;
      const d = catalog.domande.get(s.domande[s.indice] ?? '');
      if (!d) return;

      const keyPos =
        '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());

      if (keyPos >= 0 && d.formato === 'multipla') {
        const mapped = s.ordini[d.id]?.[keyPos];
        if (mapped !== undefined) {
          e.preventDefault();
          chooseOption(mapped);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(s.indice + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(s.indice - 1);
      } else if (e.key === 'Enter' && !target?.matches('button, a')) {
        e.preventDefault();
        if (s.indice === s.domande.length - 1) setConfirmOpen(true);
        else goTo(s.indice + 1);
      }
    };

    window.addEventListener('app:nav', onAppNav);
    window.addEventListener('app:correct', onAppCorrect);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('app:nav', onAppNav);
      window.removeEventListener('app:correct', onAppCorrect);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [catalog, chooseOption, confirmOpen, goTo]);

  const s = sessionRef.current;
  const n = s.domande.length;
  const d = catalog.domande.get(s.domande[s.indice] ?? '');
  if (!d) return null;

  const r = s.risposte[d.id] ?? { scelta: null, incerta: false, testo: '' };
  const isLast = s.indice === n - 1;
  const blankCount = s.domande.filter((id) => {
    const q = catalog.domande.get(id);
    return q ? !hasAnswer(s, q) : false;
  }).length;

  const confirmMsg =
    blankCount === 0
      ? 'Hai risposto a tutte le domande.'
      : blankCount === 1
        ? 'Hai lasciato 1 domanda in bianco.'
        : `Hai lasciato ${blankCount} domande in bianco.`;

  return (
    <>
      <div class="exam-bar">
        <span
          class={`exam-timer${remaining <= 120 ? ' urgent' : ''}`}
          role="timer"
          aria-label="Tempo rimasto"
        >
          {formatDurata(Math.ceil(remaining))}
        </span>
        <span>
          Domanda {s.indice + 1} di {n}
        </span>
        <button type="button" class="btn primary" onClick={() => setConfirmOpen(true)}>
          Consegna
        </button>
      </div>

      <nav class="exam-grid" aria-label="Domande della prova">
        {s.domande.map((id, i) => {
          const q = catalog.domande.get(id);
          const ans = q ? hasAnswer(s, q) : false;
          const resp = s.risposte[id];
          const unc = resp?.incerta ?? false;
          let cls = 'exam-cell';
          if (ans) cls += ' is-answered';
          if (unc) cls += ' is-uncertain';
          if (i === s.indice) cls += ' is-current';
          return (
            <button
              key={id}
              type="button"
              class={cls}
              aria-current={i === s.indice ? 'true' : undefined}
              aria-label={`Domanda ${i + 1}: ${ans ? 'risposta data' : 'in bianco'}${unc ? ', non sicuro' : ''}`}
              onClick={() => goTo(i)}
            >
              <span>{i + 1}</span>
              <span class="exam-mark" aria-hidden="true">
                {unc ? '?' : ans ? '✓' : ''}
              </span>
            </button>
          );
        })}
      </nav>

      <article class="q-card">
        <div class="q-head">
          <h2>
            Domanda {s.indice + 1}
            {d.formato === 'aperta' && <span class="muted"> · domanda aperta</span>}
          </h2>
        </div>

        <QuestionBody domanda={d} />

        {d.formato === 'multipla' ? (
          <OptionGroup
            domanda={d}
            ordine={s.ordini[d.id] ?? [0, 1, 2, 3]}
            scelta={r.scelta}
            onSelect={chooseOption}
          />
        ) : (
          <div>
            <label for="risposta-aperta-exam">
              La tua funzione (puoi anche scriverla su carta: la valuterai dopo la consegna)
            </label>
            <textarea
              id="risposta-aperta-exam"
              class="open-textarea"
              rows={10}
              spellcheck={false}
              autocapitalize="off"
              autocomplete="off"
              placeholder="def funzione(...):"
              value={r.testo}
              onInput={(e) => {
                r.testo = e.currentTarget.value;
                forceRender();
                if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
                saveTimerRef.current = setTimeout(persist, 800);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Tab' && !e.shiftKey) {
                  e.preventDefault();
                  const el = e.currentTarget;
                  el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end');
                  r.testo = el.value;
                  forceRender();
                } else if (e.key === 'Escape') {
                  e.currentTarget.blur();
                }
              }}
            />
          </div>
        )}

        <div class="toolbar" style={{ marginTop: '14px' }}>
          {d.formato === 'multipla' && (
            <button
              type="button"
              class="btn"
              onClick={() => {
                if (r.scelta != null) chooseOption(r.scelta);
              }}
            >
              Lascia in bianco
            </button>
          )}
          <button
            type="button"
            class="btn"
            aria-pressed={r.incerta ? 'true' : 'false'}
            onClick={() => {
              r.incerta = !r.incerta;
              persist();
              forceRender();
            }}
          >
            Non sono sicuro
          </button>
        </div>
      </article>

      <div class="toolbar">
        <button
          type="button"
          class="btn"
          disabled={s.indice === 0}
          onClick={() => goTo(s.indice - 1)}
        >
          ← Precedente
        </button>
        <span class="spacer" />
        {isLast ? (
          <button type="button" class="btn primary" onClick={() => setConfirmOpen(true)}>
            Consegna
          </button>
        ) : (
          <button type="button" class="btn primary" onClick={() => goTo(s.indice + 1)}>
            Successiva →
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Consegnare la prova?"
        message={confirmMsg}
        confirmLabel="Consegna"
        cancelLabel="Continua"
        onConfirm={() => {
          setConfirmOpen(false);
          submit(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export function Exam(props: AppPageProps) {
  const { catalog, archive } = props;
  const [expiredSubmitting, setExpiredSubmitting] = useState(false);

  const rawSession = archive.sessioneInCorso();
  const validSession =
    rawSession && rawSession.domande.every((id) => catalog.domande.has(id)) ? rawSession : null;

  useEffect(() => {
    if (rawSession && !validSession) {
      void archive.cancellaSessione();
    }
  }, [archive, rawSession, validSession]);

  useEffect(() => {
    if (validSession && Date.now() >= validSession.scadenza && !expiredSubmitting) {
      setExpiredSubmitting(true);
      void finalizeSession(catalog, archive, validSession, true);
    }
  }, [archive, catalog, expiredSubmitting, validSession]);

  if (!validSession) {
    const imp = archive.impostazioni();
    const minutiEffettivi = Math.round(durataSimulazioneSecondi(imp.minuti, imp.dsaExtraTime) / 60);

    return (
      <>
        <h1>Simulazione</h1>
        <ul class="rules-list">
          <li>
            15 domande nell’ordine del programma: 14 a risposta multipla e una aperta (funzione
            ricorsiva da scrivere).
          </li>
          <li>
            {minutiEffettivi} minuti
            {imp.dsaExtraTime ? ` (${imp.minuti} min + 30% tempo aggiuntivo DSA)` : ''}. Allo
            scadere la prova si consegna da sola.
          </li>
          <li>
            Risposta giusta +2, sbagliata −1, in bianco 0. Si passa con {EXAM_RULES.soglia} su{' '}
            {EXAM_RULES.massimo}.
          </li>
          <li>
            Puoi saltare avanti e indietro tra le domande e segnare quelle su cui non sei sicuro.
          </li>
          <li>
            La domanda aperta la valuti tu dopo la consegna, confrontandola con la soluzione. Puoi
            scriverla anche su carta.
          </li>
        </ul>
        <p class="hint">
          Da tastiera: <kbd>1</kbd>–<kbd>4</kbd> (o <kbd>a</kbd>–<kbd>d</kbd>) per scegliere,{' '}
          <kbd>Invio</kbd> per avanzare, <kbd>←</kbd> <kbd>→</kbd> per spostarti.
        </p>
        <p class="toolbar">
          <button
            type="button"
            class="btn primary"
            onClick={() => {
              const s = createNewSession(catalog, archive);
              void archive.salvaSessione(s);
            }}
          >
            Inizia la simulazione
          </button>
        </p>
      </>
    );
  }

  if (expiredSubmitting || Date.now() >= validSession.scadenza) {
    return (
      <section class="notice" role="status">
        Tempo scaduto: consegna automatica della prova in corso…
      </section>
    );
  }

  return (
    <ExamRunner
      key={validSession.id}
      catalog={catalog}
      archive={archive}
      initialSession={validSession}
    />
  );
}
