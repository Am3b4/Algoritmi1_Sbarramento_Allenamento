import { layoutAlbero, type TreeNode } from '../../engine/tree-parser';

export function TreeSvg(props: { nodo: TreeNode; piccolo?: boolean; descrizione?: string }) {
  const { nodo, piccolo = false, descrizione = '' } = props;
  const layout = layoutAlbero(nodo, { piccolo });
  const label = descrizione ? `Albero ${descrizione}` : 'Albero';

  return (
    <span class={piccolo ? 'tree-fig small' : 'tree-fig'}>
      <svg
        class={piccolo ? 'tree-svg small' : 'tree-svg'}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        width={layout.width}
        height={layout.height}
        role="img"
        aria-label={label}
      >
        {layout.edges.map((e, i) => (
          <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} />
        ))}
        {layout.nodes.map((n, i) => (
          <g key={i}>
            <circle cx={n.cx} cy={n.cy} r={layout.radius} />
            <text x={n.cx} y={n.cy} text-anchor="middle" dominant-baseline="central">
              {n.chiave}
            </text>
          </g>
        ))}
      </svg>
    </span>
  );
}
