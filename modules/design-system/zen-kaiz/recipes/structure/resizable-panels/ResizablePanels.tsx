'use client';

import { Children, Fragment, useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ResizablePanelsProps = {
  /** Mỗi con = 1 pane, theo thứ tự trái → phải (hoặc trên → dưới) */
  children: ReactNode;
  /** horizontal = các pane xếp ngang, kéo tay cầm dọc · vertical = xếp dọc, kéo tay cầm ngang */
  direction?: 'horizontal' | 'vertical';
  /** Cỡ ban đầu từng pane (%, tổng 100). Thiếu thì chia đều */
  defaultSizes?: number[];
  /** Cỡ tối thiểu / tối đa từng pane (%). Thiếu = 10 / 90 */
  minSizes?: number[];
  maxSizes?: number[];
  /** Giữ cỡ đã kéo (localStorage) — lần sau mở lại đúng cỡ */
  persistKey?: string;
  onSizesChange?: (sizes: number[]) => void;
  /** Tên từng pane cho trình đọc màn hình (tay cầm đọc "Đổi cỡ <tên>") */
  labels?: string[];
  className?: string;
  dataId?: string;
};

const STEP = 2;
const BIG_STEP = 10;

const even = (n: number) => Array.from({ length: n }, () => 100 / n);
const round = (v: number) => Math.round(v * 10) / 10;

/**
 * Resizable Panels — chia khung thành các pane kéo đổi cỡ được.
 * Kéo tay cầm (chuột / cảm ứng) · phím mũi tên ±2% (Shift ±10%) · Home / End về min / max · nhấp đúp về cỡ ban đầu.
 * Kéo tay cầm i chỉ đổi 2 pane hai bên, giữ tổng 100%, tôn trọng min / max của cả hai.
 */
export function ResizablePanels({ children, direction = 'horizontal', defaultSizes, minSizes, maxSizes, persistKey, onSizesChange, labels, className, dataId = 'resizable-panels' }: ResizablePanelsProps) {
  const panes = Children.toArray(children);
  const n = panes.length;
  const initial = defaultSizes?.length === n ? defaultSizes : even(n);
  const [sizes, setSizesState] = useState<number[]>(initial);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; start: number; sizes: number[]; total: number } | null>(null);
  const horizontal = direction === 'horizontal';
  const min = (i: number) => minSizes?.[i] ?? 10;
  const max = (i: number) => maxSizes?.[i] ?? 90;

  useEffect(() => {
    if (!persistKey) return;
    const raw = localStorage.getItem(`zen-resize:${persistKey}`);
    const saved = raw?.split(',').map(Number);
    if (saved?.length === n && saved.every((v) => Number.isFinite(v))) setSizesState(saved);
  }, [persistKey, n]);

  const setSizes = useCallback(
    (next: number[]) => {
      setSizesState(next);
      onSizesChange?.(next);
      if (persistKey) localStorage.setItem(`zen-resize:${persistKey}`, next.map(round).join(','));
    },
    [onSizesChange, persistKey],
  );

  /** Dời ranh giới giữa pane i và i+1 thêm delta% (âm = sang trái / lên), kẹp theo min / max hai bên */
  const shift = (base: number[], i: number, delta: number) => {
    const pair = base[i] + base[i + 1];
    const lo = Math.max(min(i), pair - max(i + 1));
    const hi = Math.min(max(i), pair - min(i + 1));
    const a = Math.min(Math.max(base[i] + delta, lo), hi);
    const next = [...base];
    next[i] = a;
    next[i + 1] = pair - a;
    return next;
  };

  const onPointerDown = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { i, start: horizontal ? e.clientX : e.clientY, sizes, total: horizontal ? box.width : box.height };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const px = (horizontal ? e.clientX : e.clientY) - d.start;
    setSizes(shift(d.sizes, d.i, (px / d.total) * 100));
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? BIG_STEP : STEP;
    const back = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const fwd = horizontal ? 'ArrowRight' : 'ArrowDown';
    let next: number[] | null = null;
    if (e.key === back) next = shift(sizes, i, -step);
    else if (e.key === fwd) next = shift(sizes, i, step);
    else if (e.key === 'Home') next = shift(sizes, i, -100);
    else if (e.key === 'End') next = shift(sizes, i, 100);
    else if (e.key === 'Enter') next = initial;
    if (!next) return;
    e.preventDefault();
    setSizes(next);
  };

  return (
    <div ref={rootRef} data-ds="ResizablePanels" data-id={dataId} className={cn('flex size-full min-h-0 min-w-0', horizontal ? 'flex-row' : 'flex-col', className)}>
      {panes.map((pane, i) => (
        <Fragment key={i}>
          <div className="relative min-h-0 min-w-0 overflow-hidden" style={{ flexBasis: `${sizes[i]}%`, flexGrow: 0, flexShrink: 1 }} data-id={`${dataId}-pane-${i + 1}`}>
            {pane}
          </div>
          {i < n - 1 && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation={horizontal ? 'vertical' : 'horizontal'}
              aria-valuenow={round(sizes[i])}
              aria-valuemin={min(i)}
              aria-valuemax={max(i)}
              aria-label={`Đổi cỡ ${labels?.[i] ?? `pane ${i + 1}`}`}
              onPointerDown={onPointerDown(i)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown(i)}
              onDoubleClick={() => setSizes(initial)}
              data-id={`${dataId}-handle-${i + 1}`}
              className={cn(
                'group/handle relative z-10 flex shrink-0 touch-none items-center justify-center',
                horizontal ? '-mx-1 w-2 cursor-col-resize' : '-my-1 h-2 cursor-row-resize',
              )}
            >
              <span
                className={cn(
                  'rounded-zen-pill bg-(color:--zen-border-color-neutral_pale) transition-[background-color,transform] duration-(--transition-duration-zen-fast) ease-zen-standard',
                  'group-hover/handle:zen-bg-brand-primary group-active/handle:zen-bg-brand-primary group-focus-visible/handle:zen-bg-brand-primary',
                  horizontal ? 'h-full w-px group-hover/handle:scale-x-200' : 'h-px w-full group-hover/handle:scale-y-200',
                )}
              />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
