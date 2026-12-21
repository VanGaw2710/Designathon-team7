'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@zen/lib/cn';

type Value = number | [number, number];

export type RangeSliderProps<V extends Value = Value> = {
  /** Số đơn → 1 nút kéo · cặp [min, max] → 2 nút kéo */
  value: V;
  onChange: (next: V) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** VD (v) => `${v} km` · (v) => `${v.toLocaleString('vi-VN')}đ` */
  formatValue?: (v: number) => string;
  showTicks?: boolean;
  /** Vạch có nhãn dưới thanh (vd 0 · 50% · 100%) — bấm nhãn để nhảy tới giá trị đó */
  marks?: { value: number; label: string }[];
  /** Khoảng cách tối thiểu giữa 2 nút kéo (chỉ slider kép) */
  minDistance?: number;
  /** Gọi 1 lần khi thả chuột / nhả phím — dùng cho thao tác tốn kém (lọc server) thay vì onChange */
  onChangeEnd?: (value: V) => void;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * Range Slider — DỰNG, đơn hoặc kép. Kéo chuột / chạm, bấm lên thanh để nhảy, bàn phím ← → ↑ ↓ PageUp PageDown Home End.
 * Animation: nút kéo hover/focus/kéo phóng 1.1 ease-zen-smooth + nhãn giá trị nổi (scale + fade, mượt) ·
 * thanh đầy chạy mượt khi bấm/bàn phím (tắt transition khi đang kéo để bám tay).
 */
export function RangeSlider<V extends Value>({ value, onChange, min = 0, max = 100, step = 1, label, formatValue = (v) => String(v), showTicks, marks, minDistance = 0, onChangeEnd, disabled, className, dataId = 'range-slider' }: RangeSliderProps<V>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const dual = Array.isArray(value);
  const vals: number[] = dual ? [...(value as [number, number])] : [value as number];
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));

  /** Giá trị cuối cùng vừa phát — onChangeEnd đọc ở đây (state value của cha chưa kịp cập nhật) */
  const last = useRef<V>(value);
  const emit = (i: number, raw: number) => {
    const v = snap(raw);
    if (!dual) {
      last.current = v as V;
      return onChange(v as V);
    }
    const next: [number, number] = [vals[0], vals[1]];
    next[i] = i === 0 ? Math.min(v, vals[1] - minDistance) : Math.max(v, vals[0] + minDistance);
    last.current = next as V;
    onChange(next as V);
  };
  const end = () => onChangeEnd?.(last.current);
  const fromX = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return min + ((clientX - r.left) / r.width) * (max - min);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const v = fromX(e.clientX);
    const i = dual ? (Math.abs(v - vals[0]) <= Math.abs(v - vals[1]) ? 0 : 1) : 0;
    setDrag(i);
    e.currentTarget.setPointerCapture(e.pointerId);
    emit(i, v);
    (e.currentTarget.querySelectorAll('[role="slider"]')[i] as HTMLElement | undefined)?.focus();
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag !== null) emit(drag, fromX(e.clientX));
  };
  const onKey = (i: number) => (e: KeyboardEvent) => {
    const big = Math.max(step, (max - min) / 10);
    const map: Record<string, number> = { ArrowRight: vals[i] + step, ArrowUp: vals[i] + step, ArrowLeft: vals[i] - step, ArrowDown: vals[i] - step, PageUp: vals[i] + big, PageDown: vals[i] - big, Home: min, End: max };
    if (e.key in map) {
      e.preventDefault();
      emit(i, map[e.key]);
    }
  };

  const lo = dual ? pct(vals[0]) : 0;
  const hi = pct(dual ? vals[1] : vals[0]);
  const ease = drag === null ? 'transition-[left,width] duration-(--transition-duration-zen-base) ease-zen-smooth' : '';
  const tickCount = Math.min(Math.round((max - min) / step), 10);
  const ticks = showTicks && tickCount > 0 ? Array.from({ length: tickCount + 1 }, (_, k) => (k / tickCount) * 100) : [];

  return (
    <div className={cn('flex w-full flex-col gap-3', disabled && 'opacity-50', className)} data-ds="RangeSlider" data-id={dataId}>
      {label && (
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-zen-body_md font-zen-medium zen-object-primary">{label}</span>
          <span className="text-zen-body_md zen-object-secondary tabular-nums" data-id={`${dataId}-value`}>
            {vals.map(formatValue).join(' – ')}
          </span>
        </div>
      )}
      <div
        ref={trackRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => {
          if (drag !== null) end();
          setDrag(null);
        }}
        onPointerCancel={() => setDrag(null)}
        className={cn('relative h-6 touch-none select-none', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
      >
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-zen-pill zen-bg-neutral_subtle" />
        <div className={cn('absolute top-1/2 h-1.5 -translate-y-1/2 rounded-zen-pill zen-bg-brand-primary', ease)} style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
        {ticks.map((t) => (
          <span key={t} className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-zen-pill zen-bg-neutral opacity-30" style={{ left: `${t}%` }} />
        ))}
        {vals.map((v, i) => {
          const dragging = drag === i;
          return (
            <div
              key={i}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={dual ? `${label ?? 'Giá trị'} ${i === 0 ? 'thấp nhất' : 'cao nhất'}` : label ?? 'Giá trị'}
              aria-valuemin={dual && i === 1 ? vals[0] : min}
              aria-valuemax={dual && i === 0 ? vals[1] : max}
              aria-valuenow={v}
              aria-valuetext={formatValue(v)}
              aria-disabled={disabled}
              onKeyDown={disabled ? undefined : onKey(i)}
              onKeyUp={disabled ? undefined : (e) => ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) && end()}
              className={cn('group/thumb absolute top-1/2 -translate-x-1/2 -translate-y-1/2', drag === null && 'transition-[left] duration-(--transition-duration-zen-base) ease-zen-smooth')}
              style={{ left: `${pct(v)}%`, zIndex: dragging ? 2 : 1 }}
              data-id={`${dataId}-thumb-${i}`}
            >
              <span
                className={cn(
                  'block size-5 rounded-zen-pill border-2 zen-border-brand-primary zen-bg-layer-2 shadow-zen-action transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth',
                  !disabled && (dragging ? 'scale-110' : 'group-hover/thumb:scale-110 group-focus-visible/thumb:scale-110'),
                )}
              />
              {!disabled && (
                <span
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 origin-bottom rounded-zen-xs zen-bg-neutral px-2 py-1 text-zen-body_sm font-zen-medium whitespace-nowrap zen-object-inverse_strong tabular-nums',
                    'transition-[opacity,scale] duration-(--transition-duration-zen-base) ease-zen-smooth',
                    dragging ? 'scale-100 opacity-100' : 'scale-75 opacity-0 group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100',
                  )}
                >
                  {formatValue(v)}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {marks && marks.length > 0 && (
        <div className="relative h-5" data-id={`${dataId}-marks`}>
          {marks.map((m) => {
            const on = dual ? m.value >= vals[0] && m.value <= vals[1] : m.value <= vals[0];
            return (
              <button
                key={m.value}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                onClick={() => {
                  const i = dual ? (Math.abs(m.value - vals[0]) <= Math.abs(m.value - vals[1]) ? 0 : 1) : 0;
                  emit(i, m.value);
                  end();
                }}
                className={cn(
                  'absolute top-0 -translate-x-1/2 text-zen-body_sm whitespace-nowrap tabular-nums transition-colors duration-(--transition-duration-zen-fast)',
                  on ? 'zen-object-primary' : 'zen-object-tertiary',
                  !disabled && 'hover:zen-object-primary',
                  pct(m.value) === 0 && 'translate-x-0',
                  pct(m.value) === 100 && '-translate-x-full',
                )}
                style={{ left: `${pct(m.value)}%` }}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
