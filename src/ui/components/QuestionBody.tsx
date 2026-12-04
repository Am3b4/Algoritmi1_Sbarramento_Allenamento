import { analizzaCorpoDomanda, type InlinePart } from '../../engine/content-parser';
import type { Domanda } from '../../engine/types';
import { ArrayCells } from './ArrayCells';
import { TreeSvg } from './TreeSvg';

export function InlineParts(props: { parts: readonly InlinePart[] }) {
  return (
    <>
      {props.parts.map((part, i) => {
        if (part.kind === 'text') return <span key={i}>{part.value}</span>;
        if (part.kind === 'tree') {
          return (
            <code key={i} class="mono">
              {part.notazione}
            </code>
          );
        }
        return <ArrayCells key={i} elementi={part.elementi} punctuation={part.punctuation} />;
      })}
    </>
  );
}

export function QuestionBody(props: { domanda: Pick<Domanda, 'testo' | 'codice' | 'albero'> }) {
  const parsed = analizzaCorpoDomanda(props.domanda);

  return (
    <div class="statement question-body">
      {parsed.blocks.map((block, i) =>
        block.kind === 'code' ? (
          <pre key={i} class="code-box" tabIndex={0}>
            <code>{block.code}</code>
          </pre>
        ) : (
          <p key={i}>
            <InlineParts parts={block.parts} />
          </p>
        ),
      )}
      {parsed.codeBlock && (
        <pre class="code-box" tabIndex={0}>
          <code>{parsed.codeBlock}</code>
        </pre>
      )}
      {parsed.explicitTree &&
        ('nodo' in parsed.explicitTree ? (
          <TreeSvg nodo={parsed.explicitTree.nodo} descrizione={parsed.explicitTree.notazione} />
        ) : (
          <pre class="code-box" tabIndex={0}>
            <code>{parsed.explicitTree.rawCode}</code>
          </pre>
        ))}
      {parsed.inlineFigures.length > 0 && (
        <div class="tree-figures">
          {parsed.inlineFigures.map((fig, i) => (
            <TreeSvg key={i} nodo={fig.nodo} descrizione={fig.notazione} />
          ))}
        </div>
      )}
    </div>
  );
}
