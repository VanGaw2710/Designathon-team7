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

export type PieChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  data: ChartRow[];
  /** Khoá tên phần — giá trị là khoá trong config (nhãn + màu) */
  nameKey: string;
  valueKey: string;
  /** Tỉ lệ lỗ giữa 0…0,8 — 0 = pie, ~0,6 = donut */
  innerRadius?: number;
  /** Số lớn giữa donut (mặc định = tổng). Phần đang chọn đè lên */
  centerValue?: string;
  centerLabel?: string;
  /** Nhãn % trên phần đủ lớn */
  labels?: boolean;
  valueFormat?: ChartFormatter;
  tooltipIndicator?: ChartTooltipIndicator;
};

const TAU = Math.PI * 2;
const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

/** Cung từ góc a0 → a1 (radian, 0 = 12 giờ, theo chiều kim đồng hồ) */
export function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (sweep >= TAU - 1e-6) {
    // vòng đủ — vẽ 2 nửa
    const mid = a0 + Math.PI;
    return arcPath(cx, cy, r0, r1, a0, mid) + arcPath(cx, cy, r0, r1, mid, a0 + TAU - 1e-6);
  }
  const large = sweep > Math.PI ? 1 : 0;
  const [x1, y1] = pt(cx, cy, r1, a0);
  const [x2, y2] = pt(cx, cy, r1, a1);
  if (r0 <= 0) return `M${cx},${cy}L${x1},${y1}A${r1},${r1} 0 ${large} 1 ${x2},${y2}Z`;
  const [x3, y3] = pt(cx, cy, r0, a1);
  const [x4, y4] = pt(cx, cy, r0, a0);
  return `M${x1},${y1}A${r1},${r1} 0 ${large} 1 ${x2},${y2}L${x3},${y3}A${r0},${r0} 0 ${large} 0 ${x4},${y4}Z`;
}

function Plot({ width, height, data, nameKey, valueKey, innerRadius = 0, centerValue, centerLabel, labels, valueFormat = formatChartNumber, tooltipIndicator }: PieChartProps & { width: number; height: number }) {
  const { config, hidden, announce } = useChart();
  const [active, setActive] = useState<number | null>(null);
  const rows = data
    .map((r, i) => ({ i, key: String(r[nameKey]), v: Math.max(0, toNumber(r[valueKey]) ?? 0) }))
    .filter((r) => !hidden.has(r.key));
  const total = rows.reduce((a, r) => a + r.v, 0);
  const R = Math.max(10, Math.min(width, height) / 2 - 8);
  const r0 = R * Math.min(0.8, Math.max(0, innerRadius));
  const cx = width / 2;
  const cy = height / 2;
  let acc = 0;
  const slices = rows.map((r) => {
    const a0 = (acc / (total || 1)) * TAU;
    acc += r.v;
    const a1 = (acc / (total || 1)) * TAU;
    return { ...r, a0, a1, pct: total ? (r.v / total) * 100 : 0 };
  });
  const pctText = (p: number) => formatChartPercent(Math.round(p * 10) / 10);
  const say = (j: number | null) => {
    setActive(j);
    if (j === null) return;
    const s = slices[j];
    announce(`${chartLabel(config, s.key)}: ${valueFormat(s.v)}, ${pctText(s.pct)}`);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = slices.length;
    if (!n) return;
    const next: Record<string, number | null> = {
      ArrowRight: active === null ? 0 : (active + 1) % n,
      ArrowDown: active === null ? 0 : (active + 1) % n,
      ArrowLeft: active === null ? n - 1 : (active - 1 + n) % n,
      ArrowUp: active === null ? n - 1 : (active - 1 + n) % n,
      Home: 0,
      End: n - 1,
      Escape: null,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    say(next[e.key]);
  };
  const a = active !== null ? slices[active] : null;
  const tip = a ? pt(cx, cy, R * 0.75, (a.a0 + a.a1) / 2) : null;
  return (
    <div data-ds="Plot" className="relative size-full rounded-zen-xs" tabIndex={0} role="group" aria-roledescription="biểu đồ tròn" aria-label="Dùng phím mũi tên để đọc từng phần" onKeyDown={onKey} onBlur={() => setActive(null)} data-id="pie-chart-frame">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block select-none" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)} aria-hidden>
        <g className="origin-center [transform-box:fill-box] animate-zen-scale-in">
          {slices.map((s, j) => {
            const on = active === j;
            const grow = on ? 6 : 0;
            return (
              <path
                key={s.key}
                d={arcPath(cx, cy, r0, R + grow - 6, s.a0, s.a1)}
                className={cn(CHART_TEXT[chartColor(config, s.key)], 'fill-current stroke-(color:--zen-bg-color-layer-2) transition-opacity duration-(--transition-duration-zen-fast)', active !== null && !on && 'opacity-50')}
                strokeWidth={slices.length > 1 ? 2 : 0}
                strokeLinejoin="round"
                onPointerEnter={() => setActive(j)}
                onPointerDown={() => setActive(j)}
                data-series={s.key}
              />
            );
          })}
          {labels &&
            slices.map((s) => {
              if (s.pct < 6) return null;
              const [x, y] = pt(cx, cy, r0 ? (r0 + R - 6) / 2 : (R - 6) * 0.62, (s.a0 + s.a1) / 2);
              return (
                <text key={`l-${s.key}`} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className={cn('pointer-events-none text-zen-body_sm font-zen-medium tabular-nums', ['chart-1', 'chart-alt-1', 'chart-alt-2'].includes(chartColor(config, s.key)) ? 'fill-(color:--zen-object-color-oncolor)' : 'fill-(color:--zen-object-color-primary)')}>
                  {pctText(s.pct)}
                </text>
              );
            })}
        </g>
        {r0 > 24 && (
          <g className="pointer-events-none">
            <text x={cx} y={cy - (centerLabel || a ? 6 : 0)} textAnchor="middle" dominantBaseline="middle" className="fill-(color:--zen-object-color-primary) text-zen-heading_4 font-zen-bold tabular-nums">
              {a ? valueFormat(a.v) : centerValue ?? valueFormat(total)}
            </text>
            {(centerLabel || a) && (
              <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" className="fill-(color:--zen-object-color-tertiary) text-zen-body_sm">
                {a ? chartLabel(config, a.key) : centerLabel}
              </text>
            )}
          </g>
        )}
      </svg>
      {a && tip && !(r0 > 24) && (
        <ChartTooltip x={tip[0]} y={tip[1] - 16} width={width}>
          <ChartTooltipContent
            items={[{ key: a.key, label: chartLabel(config, a.key), value: `${valueFormat(a.v)} · ${pctText(a.pct)}`, color: chartColor(config, a.key) }]}
            indicator={tooltipIndicator}
          />
        </ChartTooltip>
      )}
    </div>
  );
}

/**
 * PieChart — cơ cấu của 1 tổng (≤ 5 phần; nhiều hơn → gộp "Khác" trước khi truyền). innerRadius > 0 = donut có số giữa.
 * Phần lớn nhất nên là chart-1 (nhấn), phần còn lại nhạt dần. Animation: scale-in khi hiện · phần đang chọn nở ra, phần khác mờ.
 */
export function PieChart(props: PieChartProps) {
  const { data, nameKey, valueKey, config, valueFormat = formatChartNumber, dataId = 'pie-chart', ...rest } = props;
  const total = data.reduce((a, r) => a + Math.max(0, toNumber(r[valueKey]) ?? 0), 0);
  const table = {
    head: ['Phần', 'Giá trị', 'Tỉ lệ'],
    rows: data.map((r) => {
      const v = Math.max(0, toNumber(r[valueKey]) ?? 0);
      return [chartLabel(config, String(r[nameKey])), valueFormat(v), formatChartPercent(total ? Math.round((v / total) * 1000) / 10 : 0)];
    }),
  };
  return (
    <ChartContainer {...rest} config={config} legendKeys={data.map((r) => String(r[nameKey]))} table={table} dataId={dataId} dataDs="PieChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} />}
    </ChartContainer>
  );
}
