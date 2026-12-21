'use client';

import { cn } from '@zen/lib/cn';
import {
  CHART_TEXT,
  CartesianFrame,
  ChartContainer,
  buildChartTable,
  chartColor,
  formatChartNumber,
  toNumber,
  useChart,
  useVisibleKeys,
  type CartesianScale,
  type ChartContainerProps,
  type ChartFormatter,
  type ChartRow,
  type ChartTooltipIndicator,
  type ChartValue,
} from '@zen/foundation/chart/Chart';

export type BarChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  data: ChartRow[];
  xKey: string;
  series?: string[];
  /** vertical = cột đứng · horizontal = thanh ngang (nhãn dài, nhiều danh mục) */
  orientation?: 'vertical' | 'horizontal';
  /** Chồng series trong 1 cột (âm chồng xuống dưới 0) */
  stacked?: boolean;
  /** Nhãn giá trị ở đầu cột */
  labels?: boolean;
  /** Nhấn 1 danh mục (chỉ số): cột đó giữ màu, các cột khác mờ — đúng luật "1 màu nhấn" */
  highlight?: number;
  grid?: boolean;
  valueFormat?: ChartFormatter;
  tickFormat?: ChartFormatter;
  xFormat?: (v: ChartValue) => string;
  tooltipIndicator?: ChartTooltipIndicator;
};

type Rect = { key: string; i: number; v: number; a: number; b: number };

function Marks({ data, keys, stacked, labels, highlight, valueFormat, s }: { data: ChartRow[]; keys: string[]; stacked: boolean; labels: boolean; highlight?: number; valueFormat: ChartFormatter; s: CartesianScale }) {
  const { config } = useChart();
  const inner = s.band * 0.72;
  const gap = keys.length > 1 && !stacked ? Math.min(4, inner * 0.08) : 0;
  const slot = stacked ? inner : (inner - gap * (keys.length - 1)) / Math.max(1, keys.length);
  const rects: Rect[] = [];
  data.forEach((r, i) => {
    let pos = 0;
    let neg = 0;
    keys.forEach((k) => {
      const v = toNumber(r[k]);
      if (v === null) return;
      if (stacked) {
        const from = v >= 0 ? pos : neg;
        const to = from + v;
        if (v >= 0) pos = to;
        else neg = to;
        rects.push({ key: k, i, v, a: from, b: to });
      } else rects.push({ key: k, i, v, a: 0, b: v });
    });
  });
  const grow = s.horizontal
    ? 'origin-left [transform-box:fill-box] animate-[zen-grow_var(--transition-duration-zen-slower)_var(--ease-zen-smooth)_both]'
    : 'origin-bottom [transform-box:fill-box] animate-[zen-grow-y_var(--transition-duration-zen-slower)_var(--ease-zen-smooth)_both]';
  return (
    <g data-ds="Marks">
      {rects.map((r) => {
        const ki = keys.indexOf(r.key);
        const c0 = s.cat(r.i) - inner / 2 + (stacked ? 0 : ki * (slot + gap));
        const p1 = s.val(Math.min(r.a, r.b));
        const p2 = s.val(Math.max(r.a, r.b));
        const len = Math.abs(p2 - p1);
        const x = s.horizontal ? Math.min(p1, p2) : c0;
        const y = s.horizontal ? c0 : Math.min(p1, p2);
        const w = s.horizontal ? len : slot;
        const h = s.horizontal ? slot : len;
        const dim = (highlight !== undefined && highlight !== r.i) || (s.active !== null && s.active !== r.i);
        const neg = r.v < 0;
        return (
          <g key={`${r.key}-${r.i}`} className={CHART_TEXT[chartColor(config, r.key)]} data-series={r.key}>
            <rect
              x={x}
              y={y}
              width={Math.max(0, w)}
              height={Math.max(0, h)}
              rx={Math.min(3, slot / 4)}
              className={cn('fill-current transition-opacity duration-(--transition-duration-zen-fast)', grow, neg && (s.horizontal ? 'origin-right' : 'origin-top'), dim && 'opacity-40')}
              style={{ animationDelay: `${r.i * 30}ms` }}
            />
            {labels && (!stacked || ki === keys.length - 1) && (
              <text
                x={s.horizontal ? (neg ? x - 6 : x + w + 6) : x + w / 2}
                y={s.horizontal ? y + h / 2 : neg ? y + h + 14 : y - 6}
                textAnchor={s.horizontal ? (neg ? 'end' : 'start') : 'middle'}
                dominantBaseline={s.horizontal ? 'middle' : 'auto'}
                className="animate-zen-fade-in fill-(color:--zen-object-color-secondary) text-zen-body_sm tabular-nums"
              >
                {valueFormat(stacked ? r.b : r.v)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Plot({ width, height, data, xKey, series, orientation, stacked, labels, highlight, grid, valueFormat = formatChartNumber, tickFormat, xFormat, tooltipIndicator }: BarChartProps & { width: number; height: number; series: string[] }) {
  const keys = useVisibleKeys(series);
  let lo = 0;
  let hi = 0;
  data.forEach((r) => {
    const vs = keys.map((k) => toNumber(r[k]) ?? 0);
    if (stacked) {
      hi = Math.max(hi, vs.filter((v) => v > 0).reduce((a, v) => a + v, 0));
      lo = Math.min(lo, vs.filter((v) => v < 0).reduce((a, v) => a + v, 0));
    } else {
      hi = Math.max(hi, ...vs);
      lo = Math.min(lo, ...vs);
    }
  });
  return (
    <CartesianFrame
      width={width}
      height={height}
      data={data}
      xKey={xKey}
      keys={keys}
      domain={[lo, hi]}
      scale="band"
      horizontal={orientation === 'horizontal'}
      grid={grid}
      valueFormat={valueFormat}
      tickFormat={tickFormat}
      xFormat={xFormat}
      tooltipIndicator={tooltipIndicator}
      dataId="bar-chart-frame"
      marks={(s) => <Marks data={data} keys={keys} stacked={!!stacked} labels={!!labels} highlight={highlight} valueFormat={valueFormat} s={s} />}
    />
  );
}

/**
 * BarChart — so sánh giá trị giữa danh mục. Cột đứng cho kỳ (tháng, tuần), thanh ngang cho danh mục tên dài.
 * Nhiều series = nhóm cột cạnh nhau, stacked = chồng. Hỗ trợ giá trị âm (đường 0 đậm).
 * Animation: cột mọc từ đường 0 lệch nhịp 30ms (zen-grow-y / zen-grow) · rê vào 1 cột thì cột khác mờ.
 */
export function BarChart(props: BarChartProps) {
  const { data, xKey, series, config, valueFormat = formatChartNumber, dataId = 'bar-chart', ...rest } = props;
  const keys = series ?? Object.keys(config);
  return (
    <ChartContainer {...rest} config={config} legendKeys={keys} table={buildChartTable(config, data, xKey, keys, valueFormat)} dataId={dataId} dataDs="BarChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} series={keys} />}
    </ChartContainer>
  );
}
