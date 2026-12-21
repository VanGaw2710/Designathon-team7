'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Chip } from '@zen/foundation/chip/Chip';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Button } from '@zen/foundation/button/Button';
import { IconChevronLeft01Line, IconChevronRight01Line } from '@zen/foundation/icon/icons';

export type DateStatus = 'accent' | 'warning' | 'negative';
export type DateRange = { start: Date | null; end: Date | null };

export type DatePickerProps = {
  /** 'strip' = dải ngày trượt ngang (mobile) · 'calendar' = lịch tháng */
  mode?: 'strip' | 'calendar';
  /** single = 1 ngày (value / onChange) · range = khoảng ngày (range / onRangeChange): bấm lần 1 = ngày đầu, lần 2 = ngày cuối */
  selection?: 'single' | 'range';
  value?: Date | null;
  onChange?: (date: Date) => void;
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
  /** Chọn nhanh khoảng: 7 ngày qua, tháng này… */
  rangePresets?: { label: string; start: Date; end: Date }[];
  /** Khoá thêm ngày lẻ ngoài min/max (ngày nghỉ, đã kín lịch) */
  isDateDisabled?: (date: Date) => boolean;
  /** Có = hiện nút "Xoá" khi đang có ngày chọn */
  onClear?: () => void;
  /**
   * Ngày neo: đầu dải (strip) / tháng hiển thị đầu tiên (calendar). Mặc định value → minDate.
   * LUÔN truyền 1 trong 3 — không truyền thì dùng ngày hiện tại của máy, có thể lệch giữa server (UTC) và client.
   */
  startDate?: Date;
  /** Số ngày của dải strip */
  days?: number;
  minDate?: Date;
  maxDate?: Date;
  /** VD Hôm nay · Ngày mai · +7 ngày */
  quickPresets?: { label: string; date: Date }[];
  showTimeSlots?: boolean;
  timeSlots?: string[];
  selectedTime?: string;
  onTimeChange?: (time: string) => void;
  /** Chấm trạng thái dưới ngày (lịch hẹn, hạn dùng sắp hết…) */
  highlightDates?: { date: Date; status?: DateStatus }[];
  className?: string;
  dataId?: string;
};

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const DOT: Record<DateStatus, string> = { accent: 'zen-bg-brand-primary', warning: 'zen-bg-warning', negative: 'zen-bg-error' };
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/**
 * Date Picker — DỰNG. Strip: ô ngày cuộn ngang snap, ngày chọn tự cuộn vào giữa. Calendar: lưới tháng bắt đầu Thứ 2.
 * Animation: ô chọn nền accent + animate-zen-pop · đổi tháng trượt theo hướng (slide-in-right / zen-slide-in-left) ·
 * ô ngày pressable, hover nền ease-zen-standard · khung giờ là Chip (smooth).
 */
export function DatePicker({
  mode = 'strip',
  selection = 'single',
  value,
  onChange,
  range,
  onRangeChange,
  rangePresets,
  isDateDisabled,
  onClear,
  startDate,
  days = 14,
  minDate,
  maxDate,
  quickPresets,
  showTimeSlots,
  timeSlots = [],
  selectedTime,
  onTimeChange,
  highlightDates = [],
  className,
  dataId = 'date-picker',
}: DatePickerProps) {
  const isRange = selection === 'range';
  const rStart = range?.start ? day0(range.start) : null;
  const rEnd = range?.end ? day0(range.end) : null;
  /* Ngày "chính" để neo tháng / cuộn dải: single = value, range = ngày đầu */
  const focusDate = isRange ? rStart : value;
  const [hover, setHover] = useState<Date | null>(null);
  const anchor = day0(startDate ?? focusDate ?? minDate ?? new Date());
  const [month, setMonth] = useState(() => new Date((focusDate ?? anchor).getFullYear(), (focusDate ?? anchor).getMonth(), 1));
  const [dir, setDir] = useState<1 | -1>(1);
  const stripRef = useRef<HTMLDivElement>(null);
  /** Ngày đang giữ focus bàn phím (roving tabindex — plan-zen Z8 a11y): cả lịch chỉ 1 ô Tab tới được, mũi tên đi giữa các ngày */
  const [cursor, setCursor] = useState<Date | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  /** Ngày cần focus sau lần render tới (đi bằng phím; lật tháng thì ô mới chỉ có sau commit) */
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    if (!focusNext.current) return;
    rootRef.current?.querySelector<HTMLElement>(`[data-day="${focusNext.current}"]`)?.focus();
    focusNext.current = null;
  });
  const marks = new Map(highlightDates.map((h) => [key(h.date), h.status ?? 'accent']));
  const out = (d: Date) => (minDate && d < day0(minDate)) || (maxDate && d > day0(maxDate)) || !!isDateDisabled?.(d);
  /* Khoảng đang hiện: đã đủ 2 đầu, hoặc đang chọn đầu cuối thì xem trước tới ngày rê chuột */
  const previewEnd = rStart && !rEnd && hover && hover >= rStart ? hover : rEnd;
  const pick = (d: Date) => {
    if (!isRange) return onChange?.(d);
    if (!rStart || rEnd || d < rStart) onRangeChange?.({ start: d, end: null });
    else onRangeChange?.({ start: rStart, end: d });
  };

  /* Ngày chọn đổi → cuộn ô vào giữa dải / nhảy sang tháng chứa nó */
  const focusKey = focusDate ? key(focusDate) : '';
  useEffect(() => {
    if (!focusDate) return;
    if (mode === 'strip') stripRef.current?.querySelector<HTMLElement>(`[data-day="${key(focusDate)}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    else if (focusDate.getMonth() !== month.getMonth() || focusDate.getFullYear() !== month.getFullYear()) {
      setDir(focusDate > month ? 1 : -1);
      setMonth(new Date(focusDate.getFullYear(), focusDate.getMonth(), 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, mode]);

  /* Hàm render (không phải component con) — tránh remount mỗi lần render làm mất focus */
  const renderDay = (d: Date, size: 'strip' | 'cell') => {
    const edge = isRange && (same(d, rStart) || same(d, previewEnd));
    const sel = isRange ? edge : same(d, value);
    /* Ô xem trước (rê chuột tới ngày cuối) không pop — chỉ ô đã chọn thật mới pop */
    const committed = isRange ? same(d, rStart) || same(d, rEnd) : sel;
    const between = isRange && !!rStart && !!previewEnd && d > rStart && d < previewEnd;
    const disabled = !!out(d);
    const mark = marks.get(key(d)) as DateStatus | undefined;
    return (
      <button
        key={key(d)}
        type="button"
        disabled={disabled}
        aria-pressed={sel || between}
        aria-label={`${WD[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}${same(d, rStart) ? ', ngày đầu' : ''}${isRange && same(d, rEnd) ? ', ngày cuối' : ''}${between ? ', trong khoảng' : ''}`}
        tabIndex={same(d, tabDay) ? 0 : -1}
        onClick={() => {
          setCursor(d);
          pick(d);
        }}
        onFocus={() => setCursor(d)}
        onMouseEnter={isRange ? () => setHover(d) : undefined}
        data-day={key(d)}
        data-id={`${dataId}-day-${key(d)}`}
        className={cn(
          'pressable relative flex shrink-0 flex-col items-center justify-center',
          size === 'strip' ? 'h-16 w-12 snap-center gap-0.5' : 'aspect-square w-full',
          /* Trong khoảng: ô vuông liền nhau (lưới range không có gap ngang) */
          between ? 'rounded-none' : size === 'strip' ? 'rounded-zen-md' : 'rounded-zen-pill',
          /* Màu loại trừ nhau — cn không gộp class trùng thuộc tính */
          sel
            ? cn('zen-bg-brand-primary zen-object-onbrand', committed && 'animate-zen-pop')
            : between
              ? 'zen-bg-brand-primary_subtle zen-object-brand-primary_strong hover:zen-bg-brand-primary_subtle_hover'
              : disabled
                ? 'cursor-not-allowed zen-object-disabled line-through decoration-(color:--zen-object-color-disabled)'
                : 'zen-object-primary hover:zen-bg-neutral_flat_hover',
        )}
      >
        {size === 'strip' && <span className={cn('text-zen-body_sm', sel ? 'zen-object-onbrand' : disabled ? 'zen-object-disabled' : 'zen-object-tertiary')}>{WD[d.getDay()]}</span>}
        <span className={cn('tabular-nums', size === 'strip' ? 'text-zen-body_lg font-zen-bold' : 'text-zen-body_md font-zen-medium')}>{d.getDate()}</span>
        {mark && <span className={cn('absolute bottom-1 size-1 rounded-zen-pill', sel ? 'zen-bg-white' : DOT[mark])} />}
      </button>
    );
  };

  /* Lưới tháng: bắt đầu Thứ 2 */
  const lead = (month.getDay() + 6) % 7;
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const shift = (n: 1 | -1) => {
    setDir(n);
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  };
  /* Ô nhận Tab: ngày đang giữ focus → ngày chọn → hôm nay → ngày đầu (của tháng đang xem / dải) — phải là ngày đang hiện và không bị khoá */
  const shown = mode === 'strip' ? Array.from({ length: days }, (_, i) => addDays(anchor, i)) : (cells.filter(Boolean) as Date[]);
  const isShown = (d: Date | null) => !!d && shown.some((x) => same(x, d) && !out(x));
  const tabDay = [cursor, focusDate ? day0(focusDate) : null, day0(new Date())].find(isShown) ?? shown.find((d) => !out(d)) ?? null;
  /** Mũi tên ←→ ±1 ngày · ↑↓ ±1 tuần (lịch) · Home / End đầu / cuối tuần (lịch) hoặc dải · PageUp / PageDown ±1 tháng. Bỏ qua ngày khoá */
  const onGridKey = (e: React.KeyboardEvent) => {
    const at = (e.target as HTMLElement).closest<HTMLElement>('[data-day]')?.dataset.day;
    const from = (at && shown.find((x) => key(x) === at)) || (cursor && isShown(cursor) ? cursor : tabDay);
    if (!from) return;
    const strip = mode === 'strip';
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ...(strip ? {} : { ArrowUp: -7, ArrowDown: 7 }) };
    let next: Date | null = null;
    if (e.key in step) {
      next = addDays(from, step[e.key]);
      for (let i = 0; i < 62 && out(next); i++) next = addDays(next, step[e.key]);
    } else if (e.key === 'Home' || e.key === 'End') {
      next = strip ? (e.key === 'Home' ? shown[0] : shown[shown.length - 1]) : addDays(from, e.key === 'Home' ? -((from.getDay() + 6) % 7) : 6 - ((from.getDay() + 6) % 7));
    } else if (!strip && (e.key === 'PageUp' || e.key === 'PageDown')) {
      next = new Date(from.getFullYear(), from.getMonth() + (e.key === 'PageUp' ? -1 : 1), from.getDate());
    }
    if (!next || out(next)) return;
    if (strip && !shown.some((x) => same(x, next))) return;
    e.preventDefault();
    setCursor(next);
    if (!strip && (next.getMonth() !== month.getMonth() || next.getFullYear() !== month.getFullYear())) {
      setDir(next > month ? 1 : -1);
      setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    }
    focusNext.current = key(next);
  };
  const prevOut = minDate && new Date(month.getFullYear(), month.getMonth(), 0) < day0(minDate);
  const nextOut = maxDate && new Date(month.getFullYear(), month.getMonth() + 1, 1) > day0(maxDate);

  return (
    <div ref={rootRef} className={cn('flex w-full flex-col gap-3', className)} data-ds="DatePicker" data-id={dataId} onMouseLeave={isRange ? () => setHover(null) : undefined}>
      {isRange && rangePresets && rangePresets.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto" data-id={`${dataId}-range-presets`}>
          {rangePresets.map((p) => (
            <Chip
              key={p.label}
              size="sm"
              selected={same(p.start, rStart) && same(p.end, rEnd)}
              onClick={() => onRangeChange?.({ start: day0(p.start), end: day0(p.end) })}
              dataId={`${dataId}-range-preset-${p.label}`}
            >
              {p.label}
            </Chip>
          ))}
        </div>
      )}
      {!isRange && quickPresets && quickPresets.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto" data-id={`${dataId}-presets`}>
          {quickPresets.map((p) => (
            <Chip key={p.label} size="sm" selected={same(p.date, value)} disabled={!!out(day0(p.date))} onClick={() => onChange?.(day0(p.date))} dataId={`${dataId}-preset-${p.label}`}>
              {p.label}
            </Chip>
          ))}
        </div>
      )}

      {mode === 'strip' ? (
        <div ref={stripRef} className="no-scrollbar -mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 py-1" role="group" aria-label="Chọn ngày — mũi tên trái / phải để đổi ngày" onKeyDown={onGridKey} data-id={`${dataId}-strip`}>
          {Array.from({ length: days }, (_, i) => renderDay(addDays(anchor, i), 'strip'))}
        </div>
      ) : (
        <div className="flex flex-col gap-2" data-id={`${dataId}-calendar`}>
          <div className="flex items-center gap-2">
            <span key={key(month)} className="flex-1 animate-zen-fade-in pl-1 text-zen-body_lg font-zen-bold zen-object-primary" aria-live="polite">
              Tháng {month.getMonth() + 1}, {month.getFullYear()}
            </span>
            <IconButton icon={IconChevronLeft01Line} label="Tháng trước" level="flat" size="sm" disabled={!!prevOut} onClick={() => shift(-1)} dataId={`${dataId}-prev`} />
            <IconButton icon={IconChevronRight01Line} label="Tháng sau" level="flat" size="sm" disabled={!!nextOut} onClick={() => shift(1)} dataId={`${dataId}-next`} />
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-zen-body_sm zen-object-tertiary">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div
            key={key(month)}
            className={cn('grid grid-cols-7', isRange ? 'gap-y-1' : 'gap-1', dir === 1 ? 'animate-zen-slide-in-right' : 'animate-[zen-slide-in-left_var(--transition-duration-zen-slow)_var(--ease-zen-smooth)_both]')}
            role="group"
            aria-label={`Tháng ${month.getMonth() + 1} — mũi tên để đổi ngày, PageUp / PageDown đổi tháng`}
            onKeyDown={onGridKey}
          >
            {cells.map((d, i) => (d ? renderDay(d, 'cell') : <span key={`e${i}`} />))}
          </div>
        </div>
      )}

      {onClear && (isRange ? !!rStart : !!value) && (
        <div className="flex animate-zen-fade-in items-center justify-between gap-2" data-id={`${dataId}-footer`}>
          <span className="text-zen-body_sm zen-object-tertiary tabular-nums" aria-live="polite">
            {isRange
              ? `${fmt(rStart!)} – ${rEnd ? fmt(rEnd) : 'chọn ngày cuối'}`
              : fmt(value!)}
          </span>
          <Button size="xs" level="flat" onClick={onClear} dataId={`${dataId}-clear`}>
            Xoá
          </Button>
        </div>
      )}

      {showTimeSlots && timeSlots.length > 0 && (
        <div className="flex flex-col gap-2" data-id={`${dataId}-times`}>
          <span className="text-zen-body_sm font-zen-medium zen-object-tertiary">Khung giờ</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Khung giờ">
            {timeSlots.map((t) => (
              <Chip key={t} size="sm" level="secondary" selected={t === selectedTime} onClick={() => onTimeChange?.(t)} role="radio" aria-checked={t === selectedTime} dataId={`${dataId}-time-${t}`}>
                {t}
              </Chip>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
