'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ScrollAreaDirection = 'vertical' | 'horizontal' | 'both';

export type ScrollAreaProps = {
  children: ReactNode;
  direction?: ScrollAreaDirection;
  /** Mờ dần ở mép còn nội dung bị che — báo "còn nữa" mà không cần thanh cuộn */
  fade?: boolean;
  /** Giữ vị trí cuộn theo pane trong phiên (sessionStorage) — đổi tab / mở lại pane vẫn về đúng chỗ */
  persistKey?: string;
  /** Tên vùng cho trình đọc màn hình — có thì vùng nhận focus (Tab) để cuộn bằng phím mũi tên */
  label?: string;
  /** Lớp bố cục — đặt chiều cao / max-h ở đây (vd `h-80`, `flex-1 min-h-0`) */
  className?: string;
  /** Lớp của khối nội dung bên trong (padding, gap) */
  contentClassName?: string;
  dataId?: string;
};

const FADE = 'var(--zen-dm-24)';
const OVERFLOW: Record<ScrollAreaDirection, string> = {
  vertical: 'overflow-y-auto overflow-x-hidden',
  horizontal: 'overflow-x-auto overflow-y-hidden',
  both: 'overflow-auto',
};

type Edges = { top: boolean; bottom: boolean; left: boolean; right: boolean };

/** Ghép mask: mép nào còn nội dung thì mờ dần ở mép đó */
function maskFor(e: Edges): CSSProperties | undefined {
  const parts: string[] = [];
  if (e.top || e.bottom) parts.push(`linear-gradient(to bottom, ${e.top ? `transparent, black ${FADE}` : 'black'}, ${e.bottom ? `black calc(100% - ${FADE}), transparent` : 'black'})`);
  if (e.left || e.right) parts.push(`linear-gradient(to right, ${e.left ? `transparent, black ${FADE}` : 'black'}, ${e.right ? `black calc(100% - ${FADE}), transparent` : 'black'})`);
  if (!parts.length) return undefined;
  const mask = parts.join(', ');
  const composite = parts.length > 1 ? 'intersect' : undefined;
  return { maskImage: mask, WebkitMaskImage: mask, maskComposite: composite, WebkitMaskComposite: composite ? 'source-in' : undefined };
}

/**
 * Scroll Area — vùng cuộn có tên: cuộn dọc / ngang / cả hai, mép mờ báo còn nội dung, giữ vị trí cuộn theo pane.
 * Thanh cuộn KHÔNG tự vẽ — dùng thanh nổi toàn cục của khung (luật UI). Focus ring toàn cục khi vùng nhận focus.
 */
export function ScrollArea({ children, direction = 'vertical', fade = true, persistKey, label, className, contentClassName, dataId = 'scroll-area' }: ScrollAreaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<Edges>({ top: false, bottom: false, left: false, right: false });
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el || !fade) return;
    const next = {
      top: el.scrollTop > 1,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
      left: el.scrollLeft > 1,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    };
    setEdges((p) => (p.top === next.top && p.bottom === next.bottom && p.left === next.left && p.right === next.right ? p : next));
  }, [fade]);

  /* Khôi phục vị trí đã lưu trước khi vẽ (không giật) */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !persistKey) return;
    const raw = sessionStorage.getItem(`zen-scroll:${persistKey}`);
    if (raw) {
      const [x, y] = raw.split(',').map(Number);
      el.scrollTo(x || 0, y || 0);
    }
  }, [persistKey]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure]);

  const onScroll = () => {
    measure();
    if (!persistKey) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const el = ref.current;
      if (el) sessionStorage.setItem(`zen-scroll:${persistKey}`, `${Math.round(el.scrollLeft)},${Math.round(el.scrollTop)}`);
    }, 120);
  };

  return (
    <div
      ref={ref}
      data-ds="ScrollArea"
      data-id={dataId}
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={label ? 0 : undefined}
      onScroll={onScroll}
      style={fade ? maskFor(edges) : undefined}
      className={cn('relative overscroll-contain', OVERFLOW[direction], className)}
    >
      <div className={cn(direction === 'horizontal' ? 'w-max min-w-full' : direction === 'both' ? 'w-max min-w-full' : 'w-full', contentClassName)} data-id={`${dataId}-content`}>
        {children}
      </div>
    </div>
  );
}
