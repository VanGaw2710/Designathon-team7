'use client';

/**
 * DỰNG — tay kéo đổi độ rộng panel (tách từ SidePanel 2026-11-22, user: panel phải "Thông tin luồng" kéo y như side panel trái).
 * Kéo · ← → (Shift = bước lớn) · Home / End = hẹp / rộng nhất · nhấp đúp = về mặc định.
 * `edge` = mép panel đặt tay kéo: right (panel bên trái, kéo sang phải = rộng ra) · left (panel bên phải, kéo sang trái = rộng ra).
 * Cha phải `relative`. Độ rộng thật do cha áp (biến CSS trên <html>) — tay kéo chỉ tính số đã kẹp min / max.
 */
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@zen/lib/cn';

export type ResizeHandleProps = {
  edge: 'left' | 'right';
  /** Hẹp nhất · rộng nhất · mặc định (px) */
  limits: { min: number; max: number; default: number };
  /** Độ rộng hiện tại (px) — đọc lúc bắt đầu kéo / bấm phím */
  getWidth: () => number;
  /** Độ rộng mới đã kẹp · `persist` = thả chuột / phím → nên lưu prefs */
  onResize: (width: number, persist: boolean) => void;
  label: string;
  dataId: string;
};

export function ResizeHandle({ edge, limits, getWidth, onResize, label, dataId }: ResizeHandleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; w: number } | null>(null);
  /** Hướng rộng ra theo trục x */
  const dir = edge === 'right' ? 1 : -1;

  const set = (w: number, persist: boolean) => {
    const next = Math.round(Math.min(limits.max, Math.max(limits.min, w)));
    ref.current?.setAttribute('aria-valuenow', String(next));
    onResize(next, persist);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: getWidth() };
    document.documentElement.style.cursor = 'col-resize';
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) set(drag.current.w + dir * (e.clientX - drag.current.x), false);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    set(drag.current.w + dir * (e.clientX - drag.current.x), true);
    drag.current = null;
    document.documentElement.style.cursor = '';
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16;
    if (e.key === 'ArrowLeft') set(getWidth() - dir * step, true);
    else if (e.key === 'ArrowRight') set(getWidth() + dir * step, true);
    else if (e.key === 'Home') set(limits.min, true);
    else if (e.key === 'End') set(limits.max, true);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={ref}
      data-id={dataId}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={limits.min}
      aria-valuemax={limits.max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => set(limits.default, true)}
      onKeyDown={onKeyDown}
      className={cn(
        'absolute inset-y-0 z-10 w-2 cursor-col-resize touch-none transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-brand-primary_subtle_hover focus-visible:zen-bg-brand-primary_subtle_hover',
        edge === 'right' ? '-right-1' : '-left-1',
      )}
    />
  );
}
