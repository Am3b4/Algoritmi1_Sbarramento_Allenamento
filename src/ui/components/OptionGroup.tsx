import { analizzaRiga, arrayIntero, opzioniComeArray } from '../../engine/content-parser';
import { alberoIntero } from '../../engine/tree-parser';
import type { DomandaMultipla } from '../../engine/types';
import { ArrayCells } from './ArrayCells';
import { InlineParts } from './QuestionBody';
import { TreeSvg } from './TreeSvg';

const LETTERE = ['a', 'b', 'c', 'd'];

function OptionContent(props: { testo: string; comeArray: boolean }) {
  const trimmed = props.testo.trim();
  const wholeTree = alberoIntero(trimmed);
  if (wholeTree) {
    return <TreeSvg nodo={wholeTree} piccolo descrizione={props.testo} />;
  }
  if (props.comeArray) {
    const arr = arrayIntero(props.testo);
    if (arr) return <ArrayCells elementi={arr} />;
  }
  const parsed = analizzaRiga(props.testo, false);
  return (
    <span>
      <InlineParts parts={parsed.parts} />
      {parsed.figures.map((fig, i) => (
        <TreeSvg key={i} nodo={fig.nodo} piccolo descrizione={fig.notazione} />
      ))}
    </span>
  );
}

export function OptionGroup(props: {
  domanda: DomandaMultipla;
  ordine: readonly number[];
  scelta?: number | null;
  corretta?: boolean;
  onSelect?: (indice: number) => void;
}) {
  const { domanda, ordine, scelta = null, corretta = false, onSelect } = props;
  const comeArray = opzioniComeArray(domanda.opzioni);

  return (
    <div class="opt-group" key={domanda.id} role="radiogroup" aria-label="Opzioni di risposta">
      {ordine.map((indice, posto) => {
        const optionText = domanda.opzioni[indice] ?? '';
        const isRight = indice === domanda.corretta;
        const isSelected = indice === scelta;

        let cls = 'opt-btn';
        if (corretta) {
          cls += ' opt-locked';
          if (isRight) cls += ' opt-ok';
          else if (isSelected) cls += ' opt-ko';
        } else if (isSelected) {
          cls += ' is-selected';
        }

        return (
          <button
            key={`${domanda.id}-${indice}`}
            type="button"
            role="radio"
            aria-checked={isSelected ? 'true' : 'false'}
            aria-disabled={corretta ? 'true' : undefined}
            class={cls}
            onClick={corretta ? undefined : () => onSelect?.(indice)}
          >
            <span
              class={!corretta && isSelected ? 'opt-letter is-selected' : 'opt-letter'}
              aria-hidden="true"
            >
              {LETTERE[posto] ?? ''}
            </span>
            <span class="opt-content">
              <OptionContent testo={optionText} comeArray={comeArray} />
              {corretta && isRight && (
                <span class="opt-note ok">
                  <span aria-hidden="true">✓</span>{' '}
                  {isSelected ? 'Giusta: è la tua risposta' : 'Risposta giusta'}
                </span>
              )}
              {corretta && !isRight && isSelected && (
                <span class="opt-note ko">
                  <span aria-hidden="true">✗</span> La tua risposta
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
