'use client';

import { useId } from 'react';
import {
  CHART_TEXT,
  CartesianFrame,
  ChartContainer,
  buildChartTable,
  chartColor,
  curvePath,
  formatChartCompact,
  formatChartNumber,
  formatChartPercent,
  segments,
  toNumber,
  useChart,
  useVisibleKeys,
  type CartesianScale,
  type ChartContainerProps,
  type ChartCurve,
  type ChartFormatter,
  type ChartRow,
  type ChartTooltipIndicator,
  type ChartValue,
  type Pt,
} from '@zen/foundation/chart/Chart';

export type AreaChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  data: ChartRow[];
  xKey: string;
  series?: string[];
  curve?: ChartCurve;
  /** Chồng các series lên nhau (tổng = đỉnh vùng trên cùng) */
  stacked?: boolean;
  /** Chồng + quy về 100% — xem tỉ trọng theo thời gian (bật luôn stacked) */
  expand?: boolean;
  grid?: boolean;
  valueFormat?: ChartFormatter;
  tickFormat?: ChartFormatter;
  xFormat?: (v: ChartValue) => string;
  tooltipIndicator?: ChartTooltipIndicator;
};

const DRAW = 'animate-[zen-reveal-x_var(--transition-duration-zen-slower)_var(--ease-zen-standard)_both]';

type Layer = { key: string; lo: (number | null)[]; hi: (number | null)[] };

/** Tính đáy / đỉnh từng lớp. Chồng: cộng dồn theo thứ tự series (null tính 0 khi chồng). Expand: chia tổng × 100 */
function layers(data: ChartRow[], keys: string[], stacked: boolean, expand: boolean): Layer[] {
  const base = data.map(() => 0);
  const total = data.map((r) => keys.reduce((a, k) => a + Math.max(0, toNumber(r[k]) ?? 0), 0) || 1);
  return keys.map((k) => {
    const lo: (number | null)[] = [];
    const hi: (number | null)[] = [];
    data.forEach((r, i) => {
      const raw = toNumber(r[k]);
      if (!stacked) {
        lo.push(raw === null ? null : 0);
        hi.push(raw);
        return;
      }
      const v = expand ? ((raw ?? 0) / total[i]) * 100 : raw ?? 0;
      lo.push(base[i]);
      base[i] += v;
      hi.push(base[i]);
    });
    return { key: k, lo, hi };
  });
}

function Marks({ list, curve, s }: { list: Layer[]; curve: ChartCurve; s: CartesianScale }) {
  const { config } = useChart();
  const uid = useId().replace(/:/g, '');
  return (
    <g data-ds="Marks" className={DRAW}>
      {/* Vẽ lớp dưới trước; lớp trên đè — series đầu (nhấn) ở đáy */}
      {list.map((l, li) => {
        const tops: (Pt | null)[] = l.hi.map((v, i) => (v === null ? null : [s.cat(i), s.val(v)]));
        const color = CHART_TEXT[chartColor(config, l.key)];
        return (
          <g key={l.key} className={color} data-series={l.key}>
            <defs>
              <linearGradient id={`${uid}-${li}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.45} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0.08} />
              </linearGradient>
            </defs>
            {segments(tops.map((p, i) => (p ? i : null))).map((seg) => {
              const top = seg.items.map((i) => tops[i]!) as Pt[];
              const bottom = seg.items.map((i) => [s.cat(i), s.val(l.lo[i] ?? 0)] as Pt).reverse();
              const d = `${curvePath(top, curve)}${curvePath(bottom, curve, false)}Z`;
              return (
                <g key={seg.start}>
                  <path d={d} fill={`url(#${uid}-${li})`} />
                  <path d={curvePath(top, curve)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
                </g>
              );
            })}
            {s.active !== null && tops[s.active] && <circle cx={tops[s.active]![0]} cy={tops[s.active]![1]} r={4.5} className="origin-center animate-zen-pop fill-current stroke-(color:--zen-bg-color-layer-2) [transform-box:fill-box]" strokeWidth={2} />}
          </g>
        );
      })}
    </g>
  );
}

function Plot({ width, height, data, xKey, series, curve, stacked, expand, grid, valueFormat = formatChartNumber, tickFormat, xFormat, tooltipIndicator }: AreaChartProps & { width: number; height: number; series: string[] }) {
  const keys = useVisibleKeys(series);
  const stack = !!stacked || !!expand;
  const list = layers(data, keys, stack, !!expand);
  const all = list.flatMap((l) => [...l.hi, ...l.lo]).filter((v): v is number => v !== null);
  const domain: [number, number] = expand ? [0, 100] : [Math.min(0, ...all), Math.max(0, ...all)];
  return (
    <CartesianFrame
      width={width}
      height={height}
      data={data}
      xKey={xKey}
      keys={keys}
      domain={domain}
      scale="point"
      grid={grid}
      valueFormat={valueFormat}
      tickFormat={tickFormat ?? (expand ? formatChartPercent : formatChartCompact)}
      xFormat={xFormat}
      tooltipIndicator={tooltipIndicator}
      tooltipValue={
        expand
          ? (row, k) => {
              const v = toNumber(row[k]);
              const t = keys.reduce((a, kk) => a + Math.max(0, toNumber(row[kk]) ?? 0), 0) || 1;
              return v === null ? '—' : `${valueFormat(v)} · ${formatChartPercent(Math.round((v / t) * 1000) / 10)}`;
            }
          : undefined
      }
      dataId="area-chart-frame"
      marks={(s) => <Marks list={list} curve={curve ?? 'monotone'} s={s} />}
    />
  );
}

/**
 * AreaChart — độ lớn theo thời gian khi phần diện tích có nghĩa (tổng, tỉ trọng). Chồng (stacked) cho thành phần của tổng,
 * expand cho tỉ trọng 100%. Animation: vùng + đường lộ dần trái → phải.
 */
export function AreaChart(props: AreaChartProps) {
  const { data, xKey, series, config, valueFormat = formatChartNumber, dataId = 'area-chart', ...rest } = props;
  const keys = series ?? Object.keys(config);
  return (
    <ChartContainer {...rest} config={config} legendKeys={keys} table={buildChartTable(config, data, xKey, keys, valueFormat)} dataId={dataId} dataDs="AreaChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} series={keys} />}
    </ChartContainer>
  );
}
