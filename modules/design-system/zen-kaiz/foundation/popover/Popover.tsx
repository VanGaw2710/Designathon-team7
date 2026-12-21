'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@zen/lib/cn';

export type PopoverSide = 'top' | 'bottom' | 'left' | 'right';
export type PopoverAlign = 'start' | 'center' | 'end';

export type PopoverProps = {
  /** Phần tử mở popover — Button, IconButton, Avatar… KHÔNG bọc thêm <button> */
  trigger: ReactNode;
  /** Nội dung tuỳ ý (form nhỏ, thẻ thông tin, bộ lọc). Hàm nhận close() để tự đóng sau khi lưu */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** click = bấm mới mở, nội dung tương tác được · hover = hover card, chỉ để đọc (mở sau 300ms, đóng khi rời) */
  mode?: 'click' | 'hover';
  side?: PopoverSide;
  align?: PopoverAlign;
  /** Tiêu đề trên cùng — có thì panel thành role="dialog" có tên */
  title?: ReactNode;
  /** Điều khiển từ ngoài (tuỳ chọn) */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Bề rộng panel: auto = theo nội dung (tối đa 20rem) · trigger = bằng trigger */
  width?: 'auto' | 'trigger';
  className?: string;
  dataId?: string;
};

const GAP = 8;
const EDGE = 8;
const OPPOSITE: Record<PopoverSide, PopoverSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};
const ORIGIN: Record<PopoverSide, string> = {
  top: 'origin-bottom',
  bottom: 'origin-top',
  left: 'origin-right',
  right: 'origin-left',
};

/** Tính vị trí fixed theo trigger; sát mép thì lật sang phía đối diện, rồi kẹp trong viewport */
function place(t: DOMRect, p: { width: number; height: number }, side: PopoverSide, align: PopoverAlign) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fits = (s: PopoverSide) =>
    s === 'bottom' ? t.bottom + GAP + p.height <= vh - EDGE : s === 'top' ? t.top - GAP - p.height >= EDGE : s === 'right' ? t.right + GAP + p.width <= vw - EDGE : t.left - GAP - p.width >= EDGE;
  const final = fits(side) || !fits(OPPOSITE[side]) ? side : OPPOSITE[side];
  const vertical = final === 'top' || final === 'bottom';
  const cross = (start: number, size: number, len: number) => (align === 'start' ? start : align === 'end' ? start + size - len : start + (size - len) / 2);
  let left = vertical ? cross(t.left, t.width, p.width) : final === 'right' ? t.right + GAP : t.left - GAP - p.width;
  let top = vertical ? (final === 'bottom' ? t.bottom + GAP : t.top - GAP - p.height) : cross(t.top, t.height, p.height);
  left = Math.min(Math.max(left, EDGE), vw - EDGE - p.width);
  top = Math.min(Math.max(top, EDGE), vh - EDGE - p.height);
  return { side: final, left, top };
}

/**
 * Popover — khung nổi neo vào trigger, chứa nội dung tuỳ ý. Danh sách lệnh → PopoverMenu · gợi ý 1 dòng → Tooltip · mobile nội dung dài → BottomSheet.
 * Panel portal ra <body>, vị trí fixed (không bị panel cuộn / khung có transform cắt hay lệch), tự lật khi sát mép, bám theo khi cuộn / đổi cỡ.
 * Mở scale-in từ phía trigger · Esc / click ngoài đóng và trả focus về trigger.
 */
export function Popover({ trigger, children, mode = 'click', side = 'bottom', align = 'center', title, open: openProp, onOpenChange, width = 'auto', className, dataId = 'popover' }: PopoverProps) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = useCallback(
    (v: boolean) => {
      if (openProp === undefined) setOpenState(v);
      onOpenChange?.(v);
    },
    [openProp, onOpenChange],
  );
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pos, setPos] = useState<{
    side: PopoverSide;
    left: number;
    top: number;
    w?: number;
  } | null>(null);

  const close = useCallback(
    (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) triggerRef.current?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus();
    },
    [setOpen],
  );

  const measure = useCallback(() => {
    const t = triggerRef.current?.getBoundingClientRect();
    /* offsetWidth/Height = cỡ layout, không bị scale của animation mở làm nhỏ đi */
    const el = panelRef.current;
    const p = el && { width: el.offsetWidth, height: el.offsetHeight };
    if (!t || !p) return;
    setPos({
      ...place(t, p, side, align),
      w: width === 'trigger' ? t.width : undefined,
    });
  }, [side, align, width]);

  useLayoutEffect(() => {
    if (!open) return setPos(null);
    measure();
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!panelRef.current?.contains(n) && !triggerRef.current?.contains(n)) close(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    if (mode === 'click') requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('input, textarea, select, button, a, [tabindex]:not([tabindex="-1"])')?.focus());
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, close, measure, mode]);

  const hover =
    mode === 'hover'
      ? {
          onPointerEnter: () => {
            clearTimeout(hoverTimer.current);
            hoverTimer.current = setTimeout(() => setOpen(true), 300);
          },
          onPointerLeave: () => {
            clearTimeout(hoverTimer.current);
            hoverTimer.current = setTimeout(() => setOpen(false), 150);
          },
        }
      : {};

  const style: CSSProperties = pos ? { left: pos.left, top: pos.top, width: pos.w } : { left: 0, top: 0, visibility: 'hidden' };

  return (
    <span data-ds="Popover" data-id={dataId} className="relative inline-flex" {...hover}>
      <span
        ref={triggerRef}
        className="inline-flex"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={mode === 'click' ? () => (open ? close(false) : setOpen(true)) : undefined}
        onFocus={mode === 'hover' ? () => setOpen(true) : undefined}
        onBlur={mode === 'hover' ? () => setOpen(false) : undefined}
      >
        {trigger}
      </span>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={id}
            role={mode === 'hover' ? 'tooltip' : 'dialog'}
            aria-labelledby={title ? `${id}-title` : undefined}
            data-id={`${dataId}-panel`}
            style={style}
            className={cn(
              'glass fixed z-50 flex flex-col gap-3 rounded-zen-md border zen-border-layer-4 zen-bg-layer-4 p-4 text-zen-body_md zen-object-primary shadow-zen-popover',
              width === 'auto' && 'w-max max-w-80',
              pos && 'animate-zen-scale-in',
              ORIGIN[pos?.side ?? side],
              className,
            )}
          >
            {title && (
              <p id={`${id}-title`} className="font-zen-semibold" data-id={`${dataId}-title`}>
                {title}
              </p>
            )}
            {typeof children === 'function' ? children(() => close()) : children}
          </div>,
          document.body,
        )}
    </span>
  );
}
