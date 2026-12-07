import { useEffect, useState } from 'preact/hooks';
import { formatDataOra } from '../../engine/date-utils';
import { findSheetByLesson, type TheorySheet } from '../../engine/theory';
import {
  testoTrappola,
  titoloLezione,
  type CatalogIndex,
  type Domanda,
  type EsitoTentativo,
  type Tentativo,
} from '../../engine/types';
import type { Archive } from '../../storage/archive';
import { ETICHETTE_FREQUENZA, linkSegnalazione } from '../config';
import { copyText } from '../toast';
import { BookmarkButton } from './BookmarkButton';
import { OpenQuestionBox } from './OpenQuestionBox';
import { OptionGroup } from './OptionGroup';
import { QuestionBody } from './QuestionBody';

const ESITI: Record<EsitoTentativo, { icona: string; testo: string; cls: string }> = {
  giusta: { icona: '✓', testo: 'Giusta', cls: 'ok' },
  sbagliata: { icona: '✗', testo: 'Sbagliata', cls: 'ko' },
  bianca: { icona: '○', testo: 'In bianco', cls: 'blank' },
  'aperta-0': { icona: '✗', testo: 'Aperta: 0 punti', cls: 'ko' },
  'aperta-1': { icona: '◐', testo: 'Aperta: 1 punto', cls: 'partial' },
  'aperta-2': { icona: '✓', testo: 'Aperta: 2 punti', cls: 'ok' },
};

export function OutcomeBadge(props: { tentativo: Pick<Tentativo, 'esito' | 'daValutare'> }) {
  if (props.tentativo.daValutare) {
    return (
      <span class="outcome-badge pending">
        <span aria-hidden="true">✎</span> Da valutare
      </span>
    );
  }
  const e = ESITI[props.tentativo.esito] ?? ESITI.bianca;
  return (
    <span class={`outcome-badge ${e.cls}`}>
      <span aria-hidden="true">{e.icona}</span> {e.testo}
    </span>
  );
}

type TheoryDrawerComp = typeof import('./TheoryDrawer').TheoryDrawer;

export function QuestionMeta(props: { catalog: CatalogIndex; domanda: Domanda }) {
  const tipo = props.catalog.tipi.get(props.domanda.tipo);
  const [sheet, setSheet] = useState<TheorySheet | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [DrawerComp, setDrawerComp] = useState<TheoryDrawerComp | null>(null);

  useEffect(() => {
    if (!tipo) return;
    let alive = true;
    void import('../../../content/theory')
      .then((m) => {
        if (!alive) return;
        setSheet(findSheetByLesson(m.THEORY_SHEETS, tipo.lezione) ?? null);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [tipo]);

  useEffect(() => {
    if (!drawerOpen || DrawerComp) return;
    let alive = true;
    void import('./TheoryDrawer')
      .then((m) => {
        if (alive) setDrawerComp(() => m.TheoryDrawer);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [drawerOpen, DrawerComp]);

  if (!tipo) return null;
  return (
    <>
      <p class="q-type">
        <strong>{tipo.titolo}</strong> · Lezione {tipo.lezione}:{' '}
        {titoloLezione(props.catalog, tipo.lezione)} · {ETICHETTE_FREQUENZA[tipo.frequenza]}
        {sheet && (
          <>
            {' · '}
            <button type="button" class="linklike no-print" onClick={() => setDrawerOpen(true)}>
              Vedi teoria
            </button>
          </>
        )}
      </p>
      {DrawerComp && (
        <DrawerComp open={drawerOpen} sheet={sheet} onClose={() => setDrawerOpen(false)} />
      )}
    </>
  );
}

export function ExplanationBox(props: {
  catalog: CatalogIndex;
  domanda: Domanda;
  tentativo?: Pick<Tentativo, 'errore'> | null;
}) {
  const trappola = props.tentativo
    ? testoTrappola(props.catalog, props.domanda.tipo, props.tentativo.errore)
    : null;
  return (
    <div class="explanation-box">
      {trappola && (
        <p class="trap-callout">
          <strong>L’errore che hai fatto: </strong>
          {trappola}
        </p>
      )}
      <p>
        <strong>Spiegazione. </strong>
        {props.domanda.spiegazione}
      </p>
    </div>
  );
}

export function ReportButton(props: { domanda: Pick<Domanda, 'id' | 'tipo'> }) {
  const url = linkSegnalazione(props.domanda);
  if (url) {
    return (
      <a class="report-link" href={url} target="_blank" rel="noopener noreferrer">
        Segnala un errore ({props.domanda.id})
      </a>
    );
  }
  return (
    <button
      type="button"
      class="linklike report-link"
      onClick={() =>
        copyText(
          props.domanda.id,
          `Codice ${props.domanda.id} copiato: comunicalo a chi gestisce il sito.`,
        )
      }
    >
      Segnala un errore ({props.domanda.id})
    </button>
  );
}

export function ReviewCard(props: {
  catalog: CatalogIndex;
  tentativo: Tentativo;
  archive?: Archive;
  numero?: number;
  conData?: boolean;
  onRateOpen?: (voto: 0 | 1 | 2) => void;
}) {
  const { catalog, tentativo, archive, numero, conData = false, onRateOpen } = props;
  const domanda = catalog.domande.get(tentativo.domanda);

  if (!domanda) {
    return (
      <article class="q-card">
        <div class="q-head">
          <h3>{numero ? `Domanda ${numero}` : tentativo.domanda}</h3>
          <OutcomeBadge tentativo={tentativo} />
        </div>
        <p class="muted">La domanda {tentativo.domanda} non è più nell’archivio.</p>
      </article>
    );
  }

  const mAperta = /^aperta-(\d)$/.exec(tentativo.esito);
  const votoCorrente: 0 | 1 | 2 | null =
    mAperta && !tentativo.daValutare ? (Number(mAperta[1]) as 0 | 1 | 2) : null;

  return (
    <article class="q-card" id={`d-${domanda.id}`}>
      <div class="q-head">
        <h3>
          {numero ? `Domanda ${numero}` : formatDataOra(tentativo.quando)}
          {tentativo.incerta ? <span class="muted"> · non eri sicuro</span> : null}
        </h3>
        <span class="toolbar">
          {archive && <BookmarkButton archive={archive} idDomanda={domanda.id} />}
          <OutcomeBadge tentativo={tentativo} />
        </span>
      </div>
      {conData && numero && <p class="muted small">{formatDataOra(tentativo.quando)}</p>}
      <QuestionMeta catalog={catalog} domanda={domanda} />
      <QuestionBody domanda={domanda} />

      {domanda.formato === 'multipla' ? (
        <OptionGroup
          key={domanda.id}
          domanda={domanda}
          ordine={[0, 1, 2, 3]}
          scelta={tentativo.scelta ?? null}
          corretta
        />
      ) : onRateOpen ? (
        <OpenQuestionBox
          domanda={domanda}
          risposta={tentativo.risposta ?? ''}
          voto={votoCorrente}
          onRate={onRateOpen}
        />
      ) : (
        <div class="open-box">
          <h4>Soluzione di riferimento</h4>
          <pre class="code-box" tabIndex={0}>
            <code>{domanda.soluzione}</code>
          </pre>
        </div>
      )}

      <ExplanationBox catalog={catalog} domanda={domanda} tentativo={tentativo} />
      <ReportButton domanda={domanda} />
    </article>
  );
}
