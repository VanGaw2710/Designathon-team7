'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cn } from '@zen/lib/cn';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconAlertCircleLine, IconBarChart01Line, IconGrid01Line } from '@zen/foundation/icon/icons';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@zen/foundation/table/Table';

/* ================================================================
   Màu — 1 màu chính Brand (chart-1 nhấn → chart-4 mờ), màu kề Plum · Crimson chỉ khi buộc khác màu (zen-kaiz/CLAUDE.md)
   Map tĩnh — Tailwind không sinh class ghép động
   ================================================================ */
export type ChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-alt-1' | 'chart-alt-2';
const ORDER: ChartColor[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4'];
/** text-* — dùng với fill-current / stroke-current trong SVG */
export const CHART_TEXT: Record<ChartColor, string> = {
  'chart-1': 'text-(color:--zen-chart-1)',
  'chart-2': 'text-(color:--zen-chart-2)',
  'chart-3': 'text-(color:--zen-chart-3)',
  'chart-4': 'text-(color:--zen-chart-4)',
  'chart-alt-1': 'text-(color:--zen-chart-alt_1)',
  'chart-alt-2': 'text-(color:--zen-chart-alt_2)',
};
/** bg-* — chấm màu legend / tooltip */
export const CHART_BG: Record<ChartColor, string> = {
  'chart-1': 'bg-(color:--zen-chart-1)',
  'chart-2': 'bg-(color:--zen-chart-2)',
  'chart-3': 'bg-(color:--zen-chart-3)',
  'chart-4': 'bg-(color:--zen-chart-4)',
  'chart-alt-1': 'bg-(color:--zen-chart-alt_1)',
  'chart-alt-2': 'bg-(color:--zen-chart-alt_2)',
};

export type ChartSeriesConfig = {
  /** Tên hiện ở legend, tooltip, bảng dữ liệu */
  label: string;
  /** Mặc định theo thứ tự khoá: chart-1 → chart-4 */
  color?: ChartColor;
  icon?: IconGlyph;
};
/** Khoá series → nhãn + màu. Độc lập dữ liệu (như shadcn ChartConfig) */
export type ChartConfig = Record<string, ChartSeriesConfig>;
export type ChartValue = string | number | null | undefined;
export type ChartRow = Record<string, ChartValue>;
export type ChartFormatter = (value: number) => string;

export function chartColor(config: ChartConfig, key: string): ChartColor {
  const c = config[key]?.color;
  if (c) return c;
  const i = Object.keys(config).indexOf(key);
  return ORDER[Math.max(0, i) % ORDER.length];
}
export const chartLabel = (config: ChartConfig, key: string) => config[key]?.label ?? key;

/* ================================================================
   Định dạng số vi-VN — tối đa 2 số lẻ; rút gọn k · tr · tỷ (luật dự án: "-1,45tr")
   ================================================================ */
const NF = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
export const formatChartNumber: ChartFormatter = (v) => NF.format(v);
export const formatChartCompact: ChartFormatter = (v) => {
  const a = Math.abs(v);
  if (a >= 1e9) return `${NF.format(v / 1e9)} tỷ`;
  if (a >= 1e6) return `${NF.format(v / 1e6)}tr`;
  if (a >= 1e4) return `${NF.format(v / 1e3)}k`;
  return NF.format(v);
};
export const formatChartPercent: ChartFormatter = (v) => `${NF.format(v)}%`;

/** Mốc trục "đẹp" (1 · 2 · 2,5 · 5 × 10^n) phủ [min, max] */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    if (min === 0) return [0, 1];
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  const raw = (max - min) / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : +v.toFixed(10));
  return out;
}

export const toNumber = (v: ChartValue): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/* ================================================================
   Context — config, series ẩn / hiện (legend bấm được), thông báo trình đọc màn hình
   ================================================================ */
type ChartCtx = {
  config: ChartConfig;
  hidden: Set<string>;
  toggle: (key: string) => void;
  announce: (text: string) => void;
};
const Ctx = createContext<ChartCtx | null>(null);
export function useChart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChart phải nằm trong <ChartContainer>');
  return c;
}

/* ================================================================
   ChartContainer
   ================================================================ */
export type ChartState = 'ready' | 'loading' | 'empty' | 'error';
export type ChartSize = 'sm' | 'md' | 'lg';
const HEIGHT: Record<ChartSize, string> = { sm: 'h-40', md: 'h-64', lg: 'h-80' };

/** Bảng dữ liệu thay thế (a11y) — hàng đầu là tiêu đề cột */
export type ChartTableData = { head: string[]; rows: string[][]; numericFrom?: number };

export type ChartContainerProps = {
  config: ChartConfig;
  /** Tên biểu đồ — aria-label + caption bảng dữ liệu (bắt buộc) */
  title: string;
  /** Mô tả ngắn cho trình đọc màn hình: biểu đồ nói gì */
  description?: string;
  size?: ChartSize;
  state?: ChartState;
  emptyText?: string;
  errorText?: string;
  onRetry?: () => void;
  /** Bảng dữ liệu thay thế — luôn có cho trình đọc màn hình */
  table?: ChartTableData;
  /** Nút "Bảng dữ liệu" để người nhìn xem bảng (mặc định true) */
  tableToggle?: boolean;
  /** Mở sẵn bảng dữ liệu */
  defaultTableOpen?: boolean;
  /** Legend: true = dưới biểu đồ · 'top' · false. Mặc định tự bật khi ≥ 2 series */
  legend?: boolean | 'top';
  /** Khoá hiện ở legend (mặc định = mọi khoá config) */
  legendKeys?: string[];
  /** Legend bấm để ẩn / hiện series (mặc định true với biểu đồ trục) */
  legendToggle?: boolean;
  /** Vẽ phần biểu đồ theo kích thước khung đo được */
  children: (size: { width: number; height: number }) => ReactNode;
  className?: string;
  dataId?: string;
  dataDs?: string;
};

/**
 * ChartContainer — khung chung của mọi biểu đồ ZEN: đo kích thước (ResizeObserver), cấp config cho series,
 * legend, trạng thái tải / rỗng / lỗi, bảng dữ liệu thay thế và vùng thông báo cho trình đọc màn hình.
 * Animation: dạng biểu đồ tự lo (mọc cột, lộ đường) — khung chỉ fade-in khi đổi trạng thái.
 */
export function ChartContainer({
  config,
  title,
  description,
  size = 'md',
  state = 'ready',
  emptyText = 'Chưa có dữ liệu',
  errorText = 'Không tải được dữ liệu',
  onRetry,
  table,
  tableToggle = true,
  defaultTableOpen = false,
  legend,
  legendKeys,
  legendToggle = true,
  children,
  className,
  dataId = 'chart',
  dataDs = 'Chart',
}: ChartContainerProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [said, setSaid] = useState('');
  const [tableOpen, setTableOpen] = useState(defaultTableOpen);
  const tableId = useId();
  const descId = useId();

  useLayoutEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () => setBox({ width: Math.round(el.clientWidth), height: Math.round(el.clientHeight) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [state]);

  const toggle = useCallback((key: string) => {
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  }, []);
  const ctx = useMemo<ChartCtx>(() => ({ config, hidden, toggle, announce: setSaid }), [config, hidden, toggle]);

  const keys = legendKeys ?? Object.keys(config);
  const showLegend = state === 'ready' && (legend ?? keys.length >= 2) !== false;
  const legendNode = showLegend ? <ChartLegend keys={keys} interactive={legendToggle} /> : null;
  const showToggle = tableToggle && !!table && state === 'ready';

  return (
    <Ctx.Provider value={ctx}>
      <figure className={cn('flex w-full flex-col gap-3', className)} data-ds={dataDs} data-id={dataId} aria-label={title} aria-describedby={description ? descId : undefined}>
        {description && (
          <p id={descId} className="sr-only">
            {description}
          </p>
        )}
        {legend === 'top' && legendNode}
        <div ref={plotRef} className={cn('relative w-full', HEIGHT[size])} data-id={`${dataId}-plot`}>
          {state === 'loading' && <Skeleton block className="size-full rounded-zen-md" dataId={`${dataId}-loading`} />}
          {state === 'loading' && <span className="sr-only">Đang tải biểu đồ</span>}
          {state === 'empty' && (
            <ChartMessage icon={IconBarChart01Line} text={emptyText} dataId={`${dataId}-empty`} />
          )}
          {state === 'error' && (
            <ChartMessage icon={IconAlertCircleLine} text={errorText} tone="negative" onRetry={onRetry} dataId={`${dataId}-error`} />
          )}
          {state === 'ready' && box.width > 0 && box.height > 0 && children(box)}
        </div>
        {(legend !== 'top' && legendNode) || showToggle ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {legend !== 'top' ? legendNode : <span />}
            {showToggle && (
              <Button
                level="flat"
                size="xs"
                leadingIcon={IconGrid01Line}
                aria-expanded={tableOpen}
                aria-controls={tableId}
                onClick={() => setTableOpen((o) => !o)}
                dataId={`${dataId}-table-toggle`}
              >
                {tableOpen ? 'Ẩn bảng dữ liệu' : 'Bảng dữ liệu'}
              </Button>
            )}
          </div>
        ) : null}
        {table && state === 'ready' && (
          <div id={tableId}>
            {tableOpen ? <ChartDataTable title={title} data={table} dataId={`${dataId}-table`} /> : <ChartDataTable title={title} data={table} srOnly />}
          </div>
        )}
        <div aria-live="polite" className="sr-only">
          {said}
        </div>
      </figure>
    </Ctx.Provider>
  );
}

function ChartMessage({ icon, text, tone, onRetry, dataId }: { icon: IconGlyph; text: string; tone?: 'negative'; onRetry?: () => void; dataId: string }) {
  return (
    <div
      className="flex size-full animate-zen-fade-in flex-col items-center justify-center gap-2 rounded-zen-md border border-dashed zen-border-neutral_pale text-center"
      role={tone ? 'alert' : 'status'}
      data-id={dataId}
    >
      <Icon glyph={icon} size={24} className={tone ? 'zen-object-error' : 'zen-object-placeholder'} />
      <span className="text-zen-body_sm zen-object-tertiary">{text}</span>
      {onRetry && (
        <Button level="tertiary" size="xs" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}

/* ================================================================
   Legend
   ================================================================ */
export type ChartLegendProps = { keys?: string[]; interactive?: boolean; className?: string };

/** ChartLegend — chấm màu + nhãn từ config. interactive: bấm ẩn / hiện series (aria-pressed), không cho ẩn series cuối */
export function ChartLegend({ keys, interactive = true, className }: ChartLegendProps) {
  const { config, hidden, toggle } = useChart();
  const list = keys ?? Object.keys(config);
  const visible = list.filter((k) => !hidden.has(k)).length;
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-1', className)} data-id="chart-legend" aria-label="Chú giải">
      {list.map((k) => {
        const off = hidden.has(k);
        const body = (
          <>
            {config[k]?.icon ? (
              <Icon glyph={config[k].icon!} size={14} className={CHART_TEXT[chartColor(config, k)]} />
            ) : (
              <span className={cn('size-2.5 shrink-0 rounded-zen-xs', CHART_BG[chartColor(config, k)], off && 'opacity-30')} aria-hidden />
            )}
            <span className={cn(off && 'zen-object-placeholder line-through')}>{chartLabel(config, k)}</span>
          </>
        );
        return (
          <li key={k} className="text-zen-body_sm zen-object-secondary">
            {interactive ? (
              <button
                type="button"
                aria-pressed={!off}
                disabled={!off && visible <= 1}
                onClick={() => toggle(k)}
                className="flex items-center gap-1.5 rounded-zen-xs transition-colors duration-(--transition-duration-zen-fast) hover:zen-object-primary disabled:cursor-default"
              >
                {body}
              </button>
            ) : (
              <span className="flex items-center gap-1.5">{body}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ================================================================
   Tooltip
   ================================================================ */
export type ChartTooltipItem = { key: string; label: string; value: string; color: ChartColor };
export type ChartTooltipIndicator = 'dot' | 'line' | 'none';

/** ChartTooltipContent — khối nội dung tooltip: tiêu đề + từng dòng chỉ dấu màu · nhãn · số */
export function ChartTooltipContent({
  title,
  items,
  indicator = 'dot',
  className,
}: {
  title?: ReactNode;
  items: ChartTooltipItem[];
  indicator?: ChartTooltipIndicator;
  className?: string;
}) {
  return (
    <div
      className={cn('min-w-32 rounded-zen-md border zen-border-neutral_pale zen-bg-layer-2 px-3 py-2 text-zen-body_sm shadow-zen-popover', className)}
      data-id="chart-tooltip"
    >
      {title !== undefined && <div className="mb-1 font-zen-semibold zen-object-primary">{title}</div>}
      <ul className="flex flex-col gap-1">
        {items.map((it) => (
          <li key={it.key} className="flex items-center gap-2">
            {indicator === 'dot' && <span className={cn('size-2 shrink-0 rounded-zen-pill', CHART_BG[it.color])} aria-hidden />}
            {indicator === 'line' && <span className={cn('h-3 w-1 shrink-0 rounded-zen-pill', CHART_BG[it.color])} aria-hidden />}
            <span className="flex-1 zen-object-tertiary">{it.label}</span>
            <span className="font-zen-medium tabular-nums zen-object-primary">{it.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * ChartTooltip — đặt nội dung tooltip trong khung vẽ tại (x, y), tự lật sang trái khi quá nửa khung, kẹp trong khung.
 * pointer-events: none — không chặn con trỏ của biểu đồ.
 */
export function ChartTooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = x > width / 2;
  return (
    <div
      className={cn('pointer-events-none absolute top-0 z-10 animate-zen-fade-in', left ? '-translate-x-full pr-3' : 'pl-3')}
      style={{ left: x, top: Math.max(0, y) }}
      aria-hidden
    >
      {children}
    </div>
  );
}

/* ================================================================
   Bảng dữ liệu thay thế
   ================================================================ */
export function ChartDataTable({ title, data, srOnly, dataId = 'chart-table' }: { title: string; data: ChartTableData; srOnly?: boolean; dataId?: string }) {
  const from = data.numericFrom ?? 1;
  if (srOnly)
    return (
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            {data.head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <Table caption={`Bảng dữ liệu · ${title}`} captionSide="hidden" density="compact" className="max-h-72 animate-zen-fade-in" stickyHeader dataId={dataId}>
      <TableHeader>
        <TableRow>
          {data.head.map((h, j) => (
            <TableHeaderCell key={h} align={j >= from ? 'end' : 'start'}>
              {h}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.rows.map((r, i) => (
          <TableRow key={i}>
            {r.map((c, j) => (
              <TableCell key={j} numeric={j >= from} nowrap>
                {c}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Dựng bảng dữ liệu từ hàng + khoá series: cột đầu = nhãn hàng, ô trống = "—" */
export function buildChartTable(config: ChartConfig, data: ChartRow[], xKey: string, keys: string[], format: ChartFormatter, xLabel = ''): ChartTableData {
  return {
    head: [xLabel || (config[xKey]?.label ?? 'Danh mục'), ...keys.map((k) => chartLabel(config, k))],
    rows: data.map((r) => [String(r[xKey] ?? ''), ...keys.map((k) => (toNumber(r[k]) === null ? '—' : format(toNumber(r[k])!)))]),
  };
}

/* ================================================================
   Khung trục (Cartesian) — Line · Area · Bar dùng chung: lưới, trục, con trỏ / phím chọn điểm, tooltip
   ================================================================ */
export type CartesianScale = {
  /** Toạ độ tâm của danh mục i dọc trục danh mục */
  cat: (i: number) => number;
  /** Độ rộng 1 dải danh mục (band) — 0 với trục điểm */
  band: number;
  /** Toạ độ của giá trị dọc trục giá trị */
  val: (v: number) => number;
  /** Toạ độ đường 0 */
  zero: number;
  plot: { left: number; top: number; right: number; bottom: number };
  horizontal: boolean;
  active: number | null;
};

export type CartesianFrameProps = {
  width: number;
  height: number;
  data: ChartRow[];
  xKey: string;
  /** Series đang hiện (đã lọc ẩn) — dùng cho tooltip */
  keys: string[];
  /** Miền giá trị [min, max] trước khi làm tròn mốc */
  domain: [number, number];
  /** band = cột (dải), point = đường / vùng (điểm) */
  scale: 'band' | 'point';
  /** horizontal: danh mục nằm trục dọc (bar ngang) */
  horizontal?: boolean;
  grid?: boolean;
  valueFormat?: ChartFormatter;
  /** Định dạng nhãn trục giá trị (mặc định rút gọn) */
  tickFormat?: ChartFormatter;
  xFormat?: (v: ChartValue) => string;
  tooltip?: boolean;
  tooltipIndicator?: ChartTooltipIndicator;
  /** Giá trị hiện trong tooltip (mặc định = row[key]) — dùng cho stacked expand */
  tooltipValue?: (row: ChartRow, key: string) => string;
  marks: (s: CartesianScale) => ReactNode;
  dataId?: string;
};

const CHAR = 7; // bề ngang ước của 1 ký tự text-zen-body_sm — đặt lề trục
const AXIS_GAP = 8;

/**
 * CartesianFrame — vẽ lưới + trục + vùng tương tác; dạng biểu đồ chỉ vẽ mark qua `marks(scale)`.
 * Tương tác: rê / chạm chọn danh mục gần nhất · Tab vào biểu đồ rồi ← → Home End · Esc bỏ chọn — thông báo qua aria-live.
 */
export function CartesianFrame({
  width,
  height,
  data,
  xKey,
  keys,
  domain,
  scale,
  horizontal = false,
  grid = true,
  valueFormat = formatChartNumber,
  tickFormat = formatChartCompact,
  xFormat = (v) => String(v ?? ''),
  tooltip = true,
  tooltipIndicator = 'dot',
  tooltipValue,
  marks,
  dataId = 'chart-frame',
}: CartesianFrameProps) {
  const { config, announce } = useChart();
  const [active, setActive] = useState<number | null>(null);
  const ticks = useMemo(() => niceTicks(domain[0], domain[1]), [domain]);
  const n = data.length;
  const cats = data.map((r) => xFormat(r[xKey]));

  const tickLabels = ticks.map(tickFormat);
  const catChars = Math.min(18, Math.max(1, ...cats.map((c) => c.length)));
  const left = horizontal ? catChars * CHAR + AXIS_GAP * 2 : Math.max(...tickLabels.map((t) => t.length)) * CHAR + AXIS_GAP * 2;
  const plot = { left, top: 8, right: width - (horizontal ? 16 : 8), bottom: height - 24 };
  const catLen = horizontal ? plot.bottom - plot.top : plot.right - plot.left;
  const valLen = horizontal ? plot.right - plot.left : plot.bottom - plot.top;
  const step = scale === 'band' ? catLen / Math.max(1, n) : n > 1 ? catLen / (n - 1) : 0;
  const band = scale === 'band' ? step : 0;
  const catStart = horizontal ? plot.top : plot.left;
  const cat = (i: number) => (scale === 'band' ? catStart + step * (i + 0.5) : n > 1 ? catStart + step * i : catStart + catLen / 2);
  const [lo, hi] = [ticks[0], ticks[ticks.length - 1]];
  const val = (v: number) => {
    const t = (v - lo) / (hi - lo || 1);
    return horizontal ? plot.left + t * valLen : plot.bottom - t * valLen;
  };
  const zero = val(Math.min(Math.max(0, lo), hi));
  const s: CartesianScale = { cat, band, val, zero, plot, horizontal, active };

  // Thưa nhãn danh mục khi chật (ước theo độ dài nhãn)
  const need = horizontal ? 20 : catChars * CHAR + 12;
  const every = Math.max(1, Math.ceil(need / Math.max(1, scale === 'band' ? step : step || catLen)));

  const rowValue = (row: ChartRow, k: string) => (tooltipValue ? tooltipValue(row, k) : toNumber(row[k]) === null ? '—' : valueFormat(toNumber(row[k])!));
  const items = (i: number): ChartTooltipItem[] =>
    keys.map((k) => ({ key: k, label: chartLabel(config, k), value: rowValue(data[i], k), color: chartColor(config, k) }));
  const say = (i: number | null) => {
    setActive(i);
    if (i === null) return;
    announce(`${cats[i]}: ${items(i).map((it) => `${it.label} ${it.value}`).join(', ')}`);
  };

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = horizontal ? e.clientY - r.top : e.clientX - r.left;
    if (n === 0) return;
    let i: number;
    if (scale === 'band') i = Math.floor((p - catStart) / step);
    else i = n > 1 ? Math.round((p - catStart) / step) : 0;
    i = Math.min(n - 1, Math.max(0, i));
    if (i !== active) setActive(i);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!n) return;
    const map: Record<string, number | null> = {
      ArrowRight: active === null ? 0 : Math.min(n - 1, active + 1),
      ArrowDown: active === null ? 0 : Math.min(n - 1, active + 1),
      ArrowLeft: active === null ? n - 1 : Math.max(0, active - 1),
      ArrowUp: active === null ? n - 1 : Math.max(0, active - 1),
      Home: 0,
      End: n - 1,
      Escape: null,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    say(map[e.key]);
  };

  const ax = active === null ? 0 : cat(active);
  const tipY = horizontal ? ax - 12 : plot.top;
  const tipX = horizontal ? plot.left + valLen / 2 : ax;

  return (
    <div
      className="relative size-full rounded-zen-xs"
      tabIndex={0}
      role="group"
      aria-roledescription="biểu đồ"
      aria-label="Dùng phím mũi tên để đọc từng điểm dữ liệu"
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      data-id={dataId}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block touch-pan-y overflow-visible select-none"
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        aria-hidden
      >
        {/* Lưới + nhãn trục giá trị */}
        <g className="text-zen-body_sm">
          {ticks.map((t, i) => {
            const p = val(t);
            return (
              <g key={t}>
                {grid && (
                  <line
                    x1={horizontal ? p : plot.left}
                    x2={horizontal ? p : plot.right}
                    y1={horizontal ? plot.top : p}
                    y2={horizontal ? plot.bottom : p}
                    className={cn('stroke-(color:--zen-chart-grid)', t === 0 && 'stroke-(color:--zen-chart-axis)')}
                    strokeDasharray={t === 0 ? undefined : '3 3'}
                    shapeRendering="crispEdges"
                  />
                )}
                <text
                  x={horizontal ? p : plot.left - AXIS_GAP}
                  y={horizontal ? plot.bottom + 16 : p}
                  textAnchor={horizontal ? 'middle' : 'end'}
                  dominantBaseline={horizontal ? 'auto' : 'middle'}
                  className="fill-(color:--zen-chart-axis) tabular-nums"
                >
                  {tickLabels[i]}
                </text>
              </g>
            );
          })}
        </g>
        {/* Vệt chọn — dải (band) hoặc đường dọc (point) */}
        {active !== null &&
          (scale === 'band' ? (
            <rect
              x={horizontal ? plot.left : cat(active) - band / 2}
              y={horizontal ? cat(active) - band / 2 : plot.top}
              width={horizontal ? valLen : band}
              height={horizontal ? band : plot.bottom - plot.top}
              className="fill-(color:--zen-bg-color-neutral_pale)"
            />
          ) : (
            <line x1={cat(active)} x2={cat(active)} y1={plot.top} y2={plot.bottom} className="stroke-(color:--zen-chart-axis)" strokeDasharray="3 3" />
          ))}
        {marks(s)}
        {/* Nhãn trục danh mục */}
        <g className="text-zen-body_sm">
          {cats.map((c, i) =>
            i % every === 0 || i === n - 1 ? (
              <text
                key={i}
                x={horizontal ? plot.left - AXIS_GAP : cat(i)}
                y={horizontal ? cat(i) : plot.bottom + 16}
                textAnchor={horizontal ? 'end' : scale === 'point' && n > 1 ? (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') : 'middle'}
                dominantBaseline={horizontal ? 'middle' : 'auto'}
                className={cn('fill-(color:--zen-chart-axis)', active === i && 'fill-(color:--zen-object-color-primary) font-zen-medium')}
              >
                {c.length > 18 ? `${c.slice(0, 17)}…` : c}
              </text>
            ) : null,
          )}
        </g>
      </svg>
      {tooltip && active !== null && (
        <ChartTooltip x={tipX} y={tipY} width={width}>
          <ChartTooltipContent title={cats[active]} items={items(active)} indicator={tooltipIndicator} />
        </ChartTooltip>
      )}
    </div>
  );
}

/** Bỏ chọn khi dữ liệu đổi độ dài — tiện cho dạng biểu đồ tự quản active */
export function useResetOnChange(dep: unknown, reset: () => void) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep]);
}

/* ================================================================
   Đường cong — linear · monotone (Fritsch–Carlson) · step; null = đứt đoạn
   ================================================================ */
export type ChartCurve = 'linear' | 'monotone' | 'step';
export type Pt = [number, number];

export function curvePath(pts: Pt[], curve: ChartCurve, move = true): string {
  if (!pts.length) return '';
  const head = `${move ? 'M' : 'L'}${pts[0][0]},${pts[0][1]}`;
  if (pts.length === 1) return head;
  if (curve === 'linear') return head + pts.slice(1).map(([x, y]) => `L${x},${y}`).join('');
  if (curve === 'step') {
    let d = head;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2;
      d += `H${mx}V${pts[i][1]}H${pts[i][0]}`;
    }
    return d;
  }
  // monotone X
  const n = pts.length;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1));
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]));
  t.push(m[n - 2]);
  let d = head;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${pts[i][0] + h},${pts[i][1] + h * t[i]} ${pts[i + 1][0] - h},${pts[i + 1][1] - h * t[i + 1]} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

/** Tách dãy điểm theo chỗ null — mỗi đoạn vẽ riêng */
export function segments<T>(vals: (T | null)[]): { start: number; items: T[] }[] {
  const out: { start: number; items: T[] }[] = [];
  let cur: { start: number; items: T[] } | null = null;
  vals.forEach((v, i) => {
    if (v === null) cur = null;
    else {
      if (!cur) {
        cur = { start: i, items: [] };
        out.push(cur);
      }
      cur.items.push(v);
    }
  });
  return out;
}

/** Hook gọn: series hiện (đã bỏ khoá legend ẩn) */
export function useVisibleKeys(keys: string[]) {
  const { hidden } = useChart();
  return keys.filter((k) => !hidden.has(k));
}
