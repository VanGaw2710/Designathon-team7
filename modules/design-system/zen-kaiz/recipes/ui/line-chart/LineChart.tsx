'use client';

import { cn } from '@zen/lib/cn';
import {
  CHART_TEXT,
  CartesianFrame,
  ChartContainer,
  buildChartTable,
  chartColor,
  curvePath,
  formatChartNumber,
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

export type LineChartProps = Omit<ChartContainerProps, 'children' | 'table' | 'dataDs'> & {
  data: ChartRow[];
  /** Khoá danh mục (trục ngang) */
  xKey: string;
  /** Series vẽ (mặc định = mọi khoá config) */
  series?: string[];
  curve?: ChartCurve;
  /** Chấm tại mỗi điểm */
  dots?: boolean;
  /** Nhãn giá trị trên mỗi điểm */
  labels?: boolean;
  grid?: boolean;
  valueFormat?: ChartFormatter;
  tickFormat?: ChartFormatter;
  xFormat?: (v: ChartValue) => string;
  tooltipIndicator?: ChartTooltipIndicator;
};

/* Lộ dần trái → phải (zen-reveal-x) — giống sparkline MetricCard, không dùng dasharray */
const DRAW = 'animate-[zen-reveal-x_var(--transition-duration-zen-slower)_var(--ease-zen-standard)_both]';

function Marks({ data, keys, curve, dots, labels, valueFormat, s }: { data: ChartRow[]; keys: string[]; curve: ChartCurve; dots: boolean; labels: boolean; valueFormat: ChartFormatter; s: CartesianScale }) {
  const { config } = useChart();
  return (
    <g data-ds="Marks" className={DRAW}>
      {keys.map((k, si) => {
        const pts: (Pt | null)[] = data.map((r, i) => (toNumber(r[k]) === null ? null : [s.cat(i), s.val(toNumber(r[k])!)]));
        const color = CHART_TEXT[chartColor(config, k)];
        return (
          <g key={k} className={color} data-series={k}>
            {segments(pts).map((seg) => (
              <path key={seg.start} d={curvePath(seg.items, curve)} fill="none" stroke="currentColor" strokeWidth={si === 0 ? 2.5 : 2} strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {pts.map((p, i) => {
              if (!p) return null;
              const isActive = s.active === i;
              const lone = (i === 0 || !pts[i - 1]) && (i === pts.length - 1 || !pts[i + 1]);
              if (!dots && !isActive && !lone) return null;
              return <circle key={i} cx={p[0]} cy={p[1]} r={isActive ? 5 : 3.5} className={cn('fill-current stroke-(color:--zen-bg-color-layer-2)', isActive && 'origin-center animate-zen-pop [transform-box:fill-box]')} strokeWidth={2} />;
            })}
            {labels &&
              pts.map((p, i) =>
                p ? (
                  <text key={`l${i}`} x={p[0]} y={p[1] - 10} textAnchor="middle" className="fill-(color:--zen-object-color-secondary) text-zen-body_sm tabular-nums">
                    {valueFormat(toNumber(data[i][k])!)}
                  </text>
                ) : null,
              )}
          </g>
        );
      })}
    </g>
  );
}

function Plot({ width, height, data, xKey, series, curve, dots, labels, grid, valueFormat, tickFormat, xFormat, tooltipIndicator }: LineChartProps & { width: number; height: number; series: string[] }) {
  const keys = useVisibleKeys(series);
  const vals = data.flatMap((r) => keys.map((k) => toNumber(r[k]))).filter((v): v is number => v !== null);
  const domain: [number, number] = [Math.min(0, ...vals), Math.max(0, ...vals)];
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
      tickFormat={tickFormat}
      xFormat={xFormat}
      tooltipIndicator={tooltipIndicator}
      dataId="line-chart-frame"
      marks={(s) => <Marks data={data} keys={keys} curve={curve ?? 'monotone'} dots={!!dots} labels={!!labels} valueFormat={valueFormat ?? formatChartNumber} s={s} />}
    />
  );
}

/**
 * LineChart — xu hướng theo thời gian / thứ tự. 1 series = chart-1; nhiều series nhạt dần chart-2…4.
 * null = đứt đoạn (không nối qua chỗ thiếu số). Trục giá trị luôn chứa 0.
 * Animation: đường lộ dần trái → phải (zen-reveal-x) · chấm điểm đang chọn pop.
 */
export function LineChart(props: LineChartProps) {
  const { data, xKey, series, config, valueFormat = formatChartNumber, dataId = 'line-chart', ...rest } = props;
  const keys = series ?? Object.keys(config);
  return (
    <ChartContainer {...rest} config={config} legendKeys={keys} table={buildChartTable(config, data, xKey, keys, valueFormat)} dataId={dataId} dataDs="LineChart">
      {({ width, height }) => <Plot {...props} valueFormat={valueFormat} width={width} height={height} series={keys} />}
    </ChartContainer>
  );
}
