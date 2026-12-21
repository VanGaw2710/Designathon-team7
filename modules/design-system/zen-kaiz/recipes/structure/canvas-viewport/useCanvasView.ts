/**
 * Camera canvas kiểu FigJam (2026-11-23 Flow viewer; plan-zen Z7 dời từ src/lib/canvas-view vào ZEN — CanvasViewport · FlowViewer · FlowOverview dùng chung):
 * view = dịch (x, y) + tỉ lệ s của lớp nội dung (`transform: translate(x, y) scale(s)`, gốc trên trái).
 *   cuộn / trackpad = pan · Ctrl/Cmd + cuộn hoặc pinch trackpad = zoom quanh con trỏ (gắn native — React gắn wheel dạng passive)
 *   kéo: startDrag / moveDrag / endDrag theo toạ độ MÀN HÌNH (screenX/Y) → dùng chung cho sự kiện từ canvas lẫn từ trong iframe
 * Mỗi khung hình vẽ lại tối đa 1 lần: thao tác dồn vào `viewRef` (luôn mới nhất), state React cập nhật theo requestAnimationFrame
 * (trackpad bắn wheel 120 lần/s — mỗi lần 1 lượt render là tụt khung). `setView(v, true)` = đặt ngay (camera lúc mở màn, trước khi vẽ).
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export type View = { x: number; y: number; s: number };

export const ZOOM_MIN = 0.05;
export const ZOOM_MAX = 4;
export const clampZoom = (s: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, s));

type Options = {
  /** true = để trình duyệt tự xử lý cú cuộn này (vd cuộn trong panel nổi trên canvas) */
  ignoreWheel?: (e: WheelEvent) => boolean;
};

export function useCanvasView(viewportRef: RefObject<HTMLElement | null>, { ignoreWheel }: Options = {}) {
  const [view, setViewState] = useState<View>({ x: 0, y: 0, s: 1 });
  const viewRef = useRef<View>(view);
  const raf = useRef(0);
  const ignoreRef = useRef(ignoreWheel);
  ignoreRef.current = ignoreWheel;

  const setView = useCallback((next: View | ((v: View) => View), now = false) => {
    viewRef.current = typeof next === 'function' ? next(viewRef.current) : next;
    if (now) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      setViewState(viewRef.current);
    } else if (!raf.current) {
      raf.current = requestAnimationFrame(() => {
        raf.current = 0;
        setViewState(viewRef.current);
      });
    }
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /** Zoom giữ nguyên điểm (cx, cy) — toạ độ trong viewport */
  const zoomAt = useCallback(
    (cx: number, cy: number, next: number) =>
      setView((v) => {
        const s = clampZoom(next);
        return { s, x: cx - ((cx - v.x) * s) / v.s, y: cy - ((cy - v.y) * s) / v.s };
      }),
    [setView],
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (ignoreRef.current?.(e)) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect();
        zoomAt(e.clientX - r.left, e.clientY - r.top, viewRef.current.s * Math.exp(-e.deltaY * 0.01));
      } else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [viewportRef, zoomAt, setView]);

  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const startDrag = useCallback((e: { screenX: number; screenY: number }) => {
    drag.current = { px: e.screenX, py: e.screenY, x: viewRef.current.x, y: viewRef.current.y };
    setDragging(true);
  }, []);
  const moveDrag = useCallback(
    (e: { screenX: number; screenY: number }) => {
      const d = drag.current;
      if (d) setView((v) => ({ ...v, x: d.x + e.screenX - d.px, y: d.y + e.screenY - d.py }));
    },
    [setView],
  );
  const endDrag = useCallback(() => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
  }, []);

  return { view, viewRef, setView, zoomAt, dragging, startDrag, moveDrag, endDrag };
}
