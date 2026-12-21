'use client';

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@zen/lib/cn';
import {
  CHART_TEXT,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  buildChartTable,
  chartColor,
  chartLabel,
  formatChartNumber,
  niceTicks,
  toNumber,
  useChart,
  useVisibleKeys,
  type ChartContainerProps,
  type ChartFormatter,
  type ChartRow,
  type ChartTooltipIndicator,
  type ChartValue,
} from '@zen/foundation/chart/Chart';

export type RadarChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  /** Mỗi hàng = 1 trục (tiêu chí) */
  data: ChartRow[];
  /** Khoá tên trục */
  xKey: string;
  series?: string[];
  /** Mức đầy (mặc định = mốc tròn trên giá trị lớn nhất) */
  max?: number;
  /** Lưới đa giác hoặc vòng tròn */
  grid?: 'polygon' | 'circle' | 'none';
  dots?: boolean;
  valueFormat?: ChartFormatter;
  xFormat?: (v: ChartValue) => string;
  tooltipIndicator?: ChartTooltipIndicator;
};

function Plot({ width, height, data, xKey, series, max, grid = 'polygon', dots, valueFormat = formatChartNumber, xFormat = (v) => String(v ?? ''), tooltipIndicator }: RadarChartProps & { width: number; height: number; series: string[] }) {
  const { config, announce } = useChart();
  const keys = useVisibleKeys(series);
  const [active, setActive] = useState<number | null>(null);
  const n = data.length;
  const labels = data.map((r) => xFormat(r[xKey]));
  const longest = Math.min(14, Math.max(1, ...labels.map((l) => l.length)));
  const R = Math.max(16, Math.min(width / 2 - longest * 7 - 12, height / 2 - 24));
  const cx = width / 2;
  const cy = height / 2;
  const top = max ?? niceTicks(0, Math.max(0, ...data.flatMap((r) => keys.map((k) => toNumber(r[k]) ?? 0))), 4).at(-1)!;
  const ang = (i: number) => (i / Math.max(1, n)) * Math.PI * 2;
  const at = (i: number, v: number) => {
    const r = (Math.max(0, v) / (top || 1)) * R;
    return [cx + r * Math.sin(ang(i)), cy - r * Math.cos(ang(i))] as const;
  };
  const levels = [0.25, 0.5, 0.75, 1];
  const say = (i: number | null) => {
    setActive(i);
    if (i === null) return;
    announce(`${labels[i]}: ${keys.map((k) => `${chartLabel(config, k)} ${toNumber(data[i][k]) === null ? '—' : valueFormat(toNumber(data[i][k])!)}`).join(', ')}`);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!n) return;
    const map: Record<string, number | null> = {
      ArrowRight: active === null ? 0 : (active + 1) % n,
      ArrowDown: active === null ? 0 : (active + 1) % n,
      ArrowLeft: active === null ? n - 1 : (active - 1 + n) % n,
      ArrowUp: active === null ? n - 1 : (active - 1 + n) % n,
      Home: 0,
      End: n - 1,
      Escape: null,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    say(map[e.key]);
  };
  // Rê chuột: chọn trục gần nhất theo góc
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    if (!n) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left - cx;
    const y = e.clientY - b.top - cy;
    let a = Math.atan2(x, -y);
    if (a < 0) a += Math.PI * 2;
    setActive(Math.round(a / ((Math.PI * 2) / n)) % n);
  };
  const tip = active !== null ? at(active, top) : null;
  return (
    <div data-ds="Plot" className="relative size-full rounded-zen-xs" tabIndex={0} role="group" aria-roledescription="biểu đồ radar" aria-label="Dùng phím mũi tên để đọc từng tiêu chí" onKeyDown={onKey} onBlur={() => setActive(null)} data-id="radar-chart-frame">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block touch-pan-y select-none" onPointerMove={pick} onPointerDown={pick} onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)} aria-hidden>
        {grid !== 'none' && (
          <g className="fill-none stroke-(color:--zen-chart-grid)">
            {levels.map((l) =>
              grid === 'circle' ? (
                <circle key={l} cx={cx} cy={cy} r={R * l} />
              ) : (
                <polygon key={l} points={data.map((_, i) => at(i, top * l).join(',')).join(' ')} />
              ),
            )}
            {data.map((_, i) => {
              const [x, y] = at(i, top);
              return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className={cn(active === i && 'stroke-(color:--zen-chart-axis)')} />;
            })}
          </g>
        )}
        <g className="origin-center [transform-box:fill-box] animate-zen-scale-in">
          {keys.map((k, si) => {
            const pts = data.map((r, i) => at(i, toNumber(r[k]) ?? 0));
            return (
              <g key={k} className={CHART_TEXT[chartColor(config, k)]} data-series={k}>
                <polygon points={pts.map((p) => p.join(',')).join(' ')} className="fill-current stroke-current" fillOpacity={si === 0 ? 0.35 : 0.2} strokeWidth={2} strokeLinejoin="round" />
                {(dots || active !== null) &&
                  pts.map((p, i) => (dots || active === i ? <circle key={i} cx={p[0]} cy={p[1]} r={active === i ? 4.5 : 3} className="fill-current stroke-(color:--zen-bg-color-layer-2)" strokeWidth={1.5} /> : null))}
              </g>
            );
          })}
        </g>
        <g className="text-zen-body_sm">
          {labels.map((l, i) => {
            const a = ang(i);
            const [x, y] = [cx + (R + 10) * Math.sin(a), cy - (R + 10) * Math.cos(a)];
            const s = Math.sin(a);
            return (
              <text
                key={i}
                x={x}
                y={y}
                textAnchor={Math.abs(s) < 0.2 ? 'middle' : s > 0 ? 'start' : 'end'}
                dominantBaseline={Math.cos(a) > 0.5 ? 'auto' : Math.cos(a) < -0.5 ? 'hanging' : 'middle'}
                className={cn('fill-(color:--zen-chart-axis)', active === i && 'fill-(color:--zen-object-color-primary) font-zen-medium')}
              >
                {l.length > 14 ? `${l.slice(0, 13)}…` : l}
              </text>
            );
          })}
        </g>
      </svg>
      {active !== null && tip && (
        <ChartTooltip x={tip[0]} y={Math.max(0, tip[1] - 12)} width={width}>
          <ChartTooltipContent
            title={labels[active]}
            items={keys.map((k) => ({ key: k, label: chartLabel(config, k), value: toNumber(data[active][k]) === null ? '—' : valueFormat(toNumber(data[active][k])!), color: chartColor(config, k) }))}
            indicator={tooltipIndicator}
          />
        </ChartTooltip>
      )}
    </div>
  );
}

/**
 * RadarChart — so nhiều tiêu chí cùng thang đo (3–8 trục) cho 1–3 series. Lưới đa giác hoặc tròn.
 * Animation: lớp dữ liệu scale-in từ tâm · rê / phím chọn trục, tooltip hiện mọi series của trục đó.
 */
export function RadarChart(props: RadarChartProps) {
  const { data, xKey, series, config, valueFormat = formatChartNumber, dataId = 'radar-chart', ...rest } = props;
  const keys = series ?? Object.keys(config);
  return (
    <ChartContainer {...rest} config={config} legendKeys={keys} table={buildChartTable(config, data, xKey, keys, valueFormat, 'Tiêu chí')} dataId={dataId} dataDs="RadarChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} series={keys} />}
    </ChartContainer>
  );
}
