'use client';

import { useState, type KeyboardEvent } from 'react';
import { cn } from '@zen/lib/cn';
import {
  CHART_TEXT,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  chartColor,
  chartLabel,
  formatChartNumber,
  formatChartPercent,
  toNumber,
  useChart,
  type ChartContainerProps,
  type ChartFormatter,
  type ChartRow,
  type ChartTooltipIndicator,
} from '@zen/foundation/chart/Chart';
import { arcPath } from '@zen/recipes/ui/pie-chart/PieChart';

export type RadialChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  data: ChartRow[];
  /** Khoá tên vòng — giá trị là khoá trong config */
  nameKey: string;
  valueKey: string;
  /** Giá trị đầy vòng (mặc định 100 — tiến độ %) */
  max?: number;
  /** full = vòng tròn · half = nửa vòng (gauge) */
  shape?: 'full' | 'half';
  /** Số lớn ở giữa (mặc định = giá trị vòng ngoài) */
  centerValue?: string;
  centerLabel?: string;
  valueFormat?: ChartFormatter;
  tooltipIndicator?: ChartTooltipIndicator;
};

function Plot({ width, height, data, nameKey, valueKey, max = 100, shape = 'full', centerValue, centerLabel, valueFormat = formatChartNumber, tooltipIndicator }: RadialChartProps & { width: number; height: number }) {
  const { config, hidden, announce } = useChart();
  const [active, setActive] = useState<number | null>(null);
  const rows = data.map((r) => ({ key: String(r[nameKey]), v: Math.max(0, toNumber(r[valueKey]) ?? 0) })).filter((r) => !hidden.has(r.key));
  const half = shape === 'half';
  const R = Math.max(16, half ? Math.min(width / 2, height - 12) - 6 : Math.min(width, height) / 2 - 6);
  const cx = width / 2;
  const cy = half ? height - 6 : height / 2;
  const span = half ? Math.PI : Math.PI * 2;
  const start = half ? -Math.PI / 2 : 0;
  const n = rows.length;
  const thick = Math.max(6, Math.min(16, (R * 0.55) / Math.max(1, n)));
  const gap = n > 1 ? 4 : 0;
  const pct = (v: number) => Math.min(1, v / (max || 1));
  const say = (j: number | null) => {
    setActive(j);
    if (j === null) return;
    announce(`${chartLabel(config, rows[j].key)}: ${valueFormat(rows[j].v)} / ${valueFormat(max)}`);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!n) return;
    const map: Record<string, number | null> = {
      ArrowRight: active === null ? 0 : (active + 1) % n,
      ArrowDown: active === null ? 0 : (active + 1) % n,
      ArrowLeft: active === null ? n - 1 : (active - 1 + n) % n,
      ArrowUp: active === null ? n - 1 : (active - 1 + n) % n,
      Escape: null,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    say(map[e.key]);
  };
  const a = active !== null ? rows[active] : null;
  const inner = R - n * thick - (n - 1) * gap;
  const big = a ? valueFormat(a.v) : centerValue ?? (rows[0] ? (max === 100 ? formatChartPercent(rows[0].v) : valueFormat(rows[0].v)) : '');
  const sub = a ? chartLabel(config, a.key) : centerLabel;
  return (
    <div data-ds="Plot" className="relative size-full rounded-zen-xs" tabIndex={0} role="group" aria-roledescription="biểu đồ vòng" aria-label="Dùng phím mũi tên để đọc từng vòng" onKeyDown={onKey} onBlur={() => setActive(null)} data-id="radial-chart-frame">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block select-none" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)} aria-hidden>
        {rows.map((r, j) => {
          const r1 = R - j * (thick + gap);
          const r0 = r1 - thick;
          const end = start + span * pct(r.v);
          const dim = active !== null && active !== j;
          return (
            <g key={r.key} className={CHART_TEXT[chartColor(config, r.key)]} onPointerEnter={() => setActive(j)} onPointerDown={() => setActive(j)} data-series={r.key}>
              <path d={arcPath(cx, cy, r0, r1, start, start + span - (half ? 0 : 1e-4))} className="fill-(color:--zen-bg-color-neutral_pale)" />
              {r.v > 0 && (
                <path
                  d={arcPath(cx, cy, r0, r1, start, end)}
                  className={cn('fill-current transition-opacity duration-(--transition-duration-zen-fast)', 'animate-zen-fade-in', dim && 'opacity-40')}
                  style={{ animationDelay: `${j * 60}ms` }}
                />
              )}
            </g>
          );
        })}
        {inner > 28 && (
          <g className="pointer-events-none">
            <text x={cx} y={half ? cy - (sub ? 22 : 8) : cy - (sub ? 6 : 0)} textAnchor="middle" dominantBaseline="middle" className="fill-(color:--zen-object-color-primary) text-zen-heading_4 font-zen-bold tabular-nums">
              {big}
            </text>
            {sub && (
              <text x={cx} y={half ? cy - 2 : cy + 16} textAnchor="middle" dominantBaseline="middle" className="fill-(color:--zen-object-color-tertiary) text-zen-body_sm">
                {sub}
              </text>
            )}
          </g>
        )}
      </svg>
      {a && inner <= 28 && (
        <ChartTooltip x={cx} y={0} width={width}>
          <ChartTooltipContent items={[{ key: a.key, label: chartLabel(config, a.key), value: `${valueFormat(a.v)} / ${valueFormat(max)}`, color: chartColor(config, a.key) }]} indicator={tooltipIndicator} />
        </ChartTooltip>
      )}
    </div>
  );
}

/**
 * RadialChart — tiến độ / tỉ lệ so với mức đầy (max) theo vòng; nhiều hàng = các vòng đồng tâm (ngoài → trong).
 * half = gauge nửa vòng. ≤ 4 vòng. Animation: vòng lộ dần lệch nhịp 60ms · rê vào 1 vòng thì vòng khác mờ, số giữa đổi theo.
 */
export function RadialChart(props: RadialChartProps) {
  const { data, nameKey, valueKey, config, max = 100, valueFormat = formatChartNumber, dataId = 'radial-chart', ...rest } = props;
  const table = {
    head: ['Vòng', 'Giá trị', 'Mức đầy'],
    rows: data.map((r) => [chartLabel(config, String(r[nameKey])), valueFormat(toNumber(r[valueKey]) ?? 0), valueFormat(max)]),
  };
  return (
    <ChartContainer {...rest} config={config} legendKeys={data.map((r) => String(r[nameKey]))} table={table} dataId={dataId} dataDs="RadialChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} />}
    </ChartContainer>
  );
}
