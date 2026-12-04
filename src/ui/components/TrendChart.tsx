import { useEffect, useRef, useState } from 'preact/hooks';
import { formatData, formatDataOra, numeroIt, voto } from '../../engine/date-utils';
import { mediaMobile } from '../../engine/stats';
import { EXAM_RULES, type SimulazioneRecord } from '../../engine/types';

const HEIGHT = 220;
const MARGIN = { top: 14, right: 14, bottom: 26, left: 32 };

export function TrendChart(props: { simulazioni: readonly SimulazioneRecord[] }) {
  const { simulazioni } = props;
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(520);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const next = Math.max(260, Math.round(el.clientWidth - 24));
      setWidth((prev) => (prev === next ? prev : next));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (simulazioni.length === 0) return null;

  const n = simulazioni.length;
  const medie = mediaMobile(simulazioni);
  const minimo = Math.min(
    0,
    Math.floor(Math.min(...simulazioni.map((s) => s.punteggio)) / 10) * 10,
  );
  const inner = {
    x: MARGIN.left,
    y: MARGIN.top,
    w: width - MARGIN.left - MARGIN.right,
    h: HEIGHT - MARGIN.top - MARGIN.bottom,
  };
  const px = (i: number) => inner.x + (n === 1 ? inner.w / 2 : (i * inner.w) / (n - 1));
  const py = (v: number) => inner.y + inner.h * (1 - (v - minimo) / (EXAM_RULES.massimo - minimo));
  const pathOf = (vals: readonly number[]) =>
    vals.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');

  const ticks: number[] = [];
  for (let v = minimo; v <= EXAM_RULES.massimo; v += 10) ticks.push(v);

  const labelIndices = n === 1 ? [0] : n === 2 ? [0, 1] : [0, Math.floor((n - 1) / 2), n - 1];

  const handlePointer = (e: PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPos = e.clientX - rect.left;
    const idx =
      n === 1
        ? 0
        : Math.max(0, Math.min(n - 1, Math.round(((xPos - inner.x) / inner.w) * (n - 1))));
    setHoverIdx(idx);
  };

  const hovered = hoverIdx !== null ? simulazioni[hoverIdx] : undefined;
  const hoveredMedia = hoverIdx !== null ? medie[hoverIdx] : undefined;

  return (
    <div ref={wrapRef} class="chart-wrap">
      <div class="chart-legend">
        <span>
          <span class="chart-swatch s1" aria-hidden="true" />
          Punteggio
        </span>
        {n > 1 && (
          <span>
            <span class="chart-swatch s2" aria-hidden="true" />
            Media delle ultime 5
          </span>
        )}
      </div>

      <svg
        ref={svgRef}
        class="chart-svg"
        viewBox={`0 0 ${width} ${HEIGHT}`}
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`Punteggi di ${n} simulazioni; i dettagli sono nella tabella dello storico qui sotto.`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setHoverIdx(null)}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line
              class={v === 0 ? 'base-line' : 'grid-line'}
              x1={inner.x}
              x2={inner.x + inner.w}
              y1={py(v)}
              y2={py(v)}
            />
            <text
              class="tick"
              x={inner.x - 6}
              y={py(v)}
              text-anchor="end"
              dominant-baseline="central"
            >
              {v < 0 ? `−${-v}` : v}
            </text>
          </g>
        ))}

        {labelIndices.map((i) => {
          const sim = simulazioni[i];
          if (!sim) return null;
          const anchor = n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
          return (
            <text key={i} class="tick" x={px(i)} y={HEIGHT - 8} text-anchor={anchor}>
              {formatData(sim.quando)}
            </text>
          );
        })}

        <line
          class="pass-line"
          x1={inner.x}
          x2={inner.x + inner.w}
          y1={py(EXAM_RULES.soglia)}
          y2={py(EXAM_RULES.soglia)}
        />
        <text class="pass-label" x={inner.x + 4} y={py(EXAM_RULES.soglia) - 5}>
          Soglia {EXAM_RULES.soglia}
        </text>

        {hoverIdx !== null && (
          <line
            class="crosshair"
            x1={px(hoverIdx)}
            x2={px(hoverIdx)}
            y1={inner.y}
            y2={inner.y + inner.h}
          />
        )}

        {n > 1 && <path class="series-s2" d={pathOf(medie)} />}
        {n > 1 && <path class="series-s1" d={pathOf(simulazioni.map((s) => s.punteggio))} />}

        {simulazioni.map((s, i) => (
          <circle
            key={s.sessione}
            class="point"
            cx={px(i)}
            cy={py(s.punteggio)}
            r={hoverIdx === i ? 6 : 4}
          />
        ))}
      </svg>

      {hoverIdx !== null && hovered && hoveredMedia !== undefined && (
        <div
          class="chart-tooltip"
          style={{
            left: `${Math.max(85, Math.min(width - 85, px(hoverIdx) + 12))}px`,
            top: `${Math.max(44, Math.min(py(hovered.punteggio), py(hoveredMedia)) + 28)}px`,
          }}
        >
          <div class="muted">
            Simulazione {hoverIdx + 1} · {formatDataOra(hovered.quando)}
          </div>
          <div>
            <strong>{voto(hovered.punteggio)}</strong> su {EXAM_RULES.massimo} ·{' '}
            {hovered.punteggio >= EXAM_RULES.soglia ? 'superata' : 'non superata'}
          </div>
          {n > 1 && <div>{numeroIt(hoveredMedia)} media delle ultime 5</div>}
        </div>
      )}
    </div>
  );
}
