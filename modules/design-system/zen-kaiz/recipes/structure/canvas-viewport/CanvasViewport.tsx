'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconExpand01Line, IconMinusLine, IconPlusLine } from '@zen/foundation/icon/icons';
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
import { clampZoom, useCanvasView, type View } from './useCanvasView';

export type CanvasViewportApi = {
  view: View;
  /** Zoom quanh tâm vùng nhìn tới tỉ lệ `next` (kẹp 5%–400%) */
  zoomTo: (next: number) => void;
  /** Vừa khung theo contentSize (không có contentSize thì về 100% gốc trên trái) */
  fit: () => void;
};

export type CanvasViewportProps = {
  /** Nội dung canvas — toạ độ canvas, gốc trên trái; lớp này được translate + scale theo camera */
  children: ReactNode;
  /** Kích thước vùng nội dung (px canvas) — để Vừa khung và đặt camera lúc mở */
  contentSize?: { w: number; h: number };
  /** Khoảng chừa quanh nội dung khi Vừa khung (px màn hình). Mặc định 48 */
  fitPadding?: number;
  /** Nền chấm. Mặc định bật */
  dots?: boolean;
  /** Khoảng cách chấm ở 100%. Mặc định 24 */
  dotGap?: number;
  /** Cụm zoom nổi góc dưới-phải (− · % · + · Vừa khung). Mặc định bật */
  controls?: boolean;
  /** Lớp nổi trên canvas (toolbar, nút…) — không bị zoom; nhận camera để tự dựng điều khiển riêng */
  overlay?: (api: CanvasViewportApi) => ReactNode;
  onViewChange?: (view: View) => void;
  /** Tên vùng cho trình đọc màn hình */
  label?: string;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

const STEP = 1.25;
const PAN = 48;

/**
 * Canvas Viewport — vùng canvas kiểu FigJam: nền chấm (DotGrid) + camera pan / zoom (useCanvasView, dùng chung với Flow viewer).
 * Cuộn / trackpad = pan · Ctrl/Cmd + cuộn hoặc pinch = zoom quanh con trỏ · kéo chuột giữa / chuột phải / Space + chuột trái = pan.
 * Focus vào canvas: + − zoom, 0 về 100%, Shift+1 vừa khung, phím mũi tên pan.
 */
export function CanvasViewport({ children, contentSize, fitPadding = 48, dots = true, dotGap = 24, controls = true, overlay, onViewChange, label = 'Canvas', className, dataId = 'canvas-viewport' }: CanvasViewportProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { view, setView, zoomAt, dragging, startDrag, moveDrag, endDrag } = useCanvasView(ref);
  const [space, setSpace] = useState(false);
  const [ready, setReady] = useState(false);

  const zoomTo = useCallback(
    (next: number) => {
      const r = ref.current?.getBoundingClientRect();
      if (r) zoomAt(r.width / 2, r.height / 2, next);
    },
    [zoomAt],
  );
  const fit = useCallback(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    if (!contentSize) return setView({ x: 0, y: 0, s: 1 }, true);
    const s = clampZoom(Math.min(1, (r.width - fitPadding * 2) / contentSize.w, (r.height - fitPadding * 2) / contentSize.h));
    setView({ s, x: (r.width - contentSize.w * s) / 2, y: (r.height - contentSize.h * s) / 2 }, true);
  }, [contentSize, fitPadding, setView]);

  // Đặt camera vừa khung trước lần vẽ đầu
  useLayoutEffect(() => {
    fit();
    setReady(true);
    // chỉ lúc mở — đổi contentSize sau đó không giật camera của người dùng
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => onViewChange?.(view), [view, onViewChange]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const k = e.key;
    if (k === ' ') {
      e.preventDefault();
      setSpace(true);
    } else if (k === '+' || k === '=') zoomTo(view.s * STEP);
    else if (k === '-') zoomTo(view.s / STEP);
    else if (k === '0') zoomTo(1);
    else if (k === '!' || (e.shiftKey && k === '1')) fit();
    else if (k.startsWith('Arrow')) {
      const dx = k === 'ArrowLeft' ? PAN : k === 'ArrowRight' ? -PAN : 0;
      const dy = k === 'ArrowUp' ? PAN : k === 'ArrowDown' ? -PAN : 0;
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    } else return;
    e.preventDefault();
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!(e.button === 1 || e.button === 2 || (e.button === 0 && space))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startDrag(e);
  };

  const api: CanvasViewportApi = { view, zoomTo, fit };
  // QC 2026-12-14: nền bg-canvas-board — cùng màu canvas Flow viewer (trước bg-canvas xám)
  return (
    <div data-ds="CanvasViewport" data-id={dataId} className={cn('relative overflow-hidden zen-bg-board', className)}>
      <div
        ref={ref}
        role="region"
        aria-roledescription="canvas"
        aria-label={label}
        tabIndex={0}
        data-id={`${dataId}-surface`}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => e.key === ' ' && setSpace(false)}
        onBlur={() => setSpace(false)}
        onPointerDown={onPointerDown}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onContextMenu={(e) => e.preventDefault()}
        className={cn('absolute inset-0 touch-none', dragging ? 'cursor-grabbing' : space && 'cursor-grab')}
      >
        {dots && <DotGrid gap={dotGap} scale={view.s} x={view.x} y={view.y} dataId={`${dataId}-dots`} />}
        <div data-id={`${dataId}-content`} className={cn('absolute left-0 top-0 origin-top-left', !ready && 'invisible')} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
          {children}
        </div>
        {/* Đang pan: chặn nội dung (iframe, link) nuốt sự kiện chuột */}
        {(space || dragging) && <div className="absolute inset-0" />}
      </div>
      {overlay?.(api)}
      {controls && (
        <div data-id={`${dataId}-zoom`} className="absolute bottom-3 right-3 flex items-center gap-1 rounded-zen-pill border zen-border-neutral_pale zen-bg-layer-3 p-1 shadow-zen-bottom_01">
          <IconButton dataId={`${dataId}-zoom-out`} icon={IconMinusLine} label="Thu nhỏ" size="sm" level="flat" onClick={() => zoomTo(view.s / STEP)} />
          <Tooltip content="Về 100% (0)" side="top" dataId={`${dataId}-zoom-reset-tooltip`}>
            <button
              type="button"
              data-id={`${dataId}-zoom-reset`}
              onClick={() => zoomTo(1)}
              className="h-(--size-zen-button_sm) min-w-12 rounded-zen-control_sm px-1 text-zen-body_sm tabular-nums zen-object-primary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover"
            >
              {Math.round(view.s * 100)}%
            </button>
          </Tooltip>
          <IconButton dataId={`${dataId}-zoom-in`} icon={IconPlusLine} label="Phóng to" size="sm" level="flat" onClick={() => zoomTo(view.s * STEP)} />
          <Tooltip content="Vừa khung (Shift+1)" side="top" dataId={`${dataId}-zoom-fit-tooltip`}>
            <IconButton dataId={`${dataId}-zoom-fit`} icon={IconExpand01Line} label="Vừa khung" size="sm" level="flat" onClick={fit} />
          </Tooltip>
        </div>
      )}
    </div>
  );
}
