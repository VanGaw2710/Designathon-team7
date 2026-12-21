'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type TooltipColor = 'default' | 'accent' | 'white' | 'black';
export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

/* Nguồn: Tooltip — Color Default/Accent/White Overlay/Black-Overlay · Size Medium (pad 4/8, r8) / Small (pad 2/8, pill) */
const COLOR: Record<TooltipColor, string> = {
  default: 'zen-bg-neutral zen-object-inverse_strong',
  accent: 'zen-bg-brand-primary zen-object-onbrand shadow-zen-popover',
  white: 'zen-bg-white zen-object-onoverlay-white_strong shadow-zen-bottom_02',
  black: 'glass zen-bg-overlay-black zen-object-onoverlay-dark_strong shadow-zen-bottom_02',
};
const SIZE = { md: 'px-2 py-1 rounded-zen-sm text-zen-body_sm', sm: 'px-2 py-0.5 rounded-zen-pill text-zen-caption' };
const SIDE: Record<TooltipSide, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2 origin-bottom',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2 origin-top',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2 origin-right',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2 origin-left',
};

export type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
  color?: TooltipColor;
  size?: 'md' | 'sm';
  side?: TooltipSide;
  /** Độ trễ trước khi hiện (ms) */
  delay?: number;
  /** Luôn hiện — dùng cho tài liệu / UI tĩnh */
  open?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * Tooltip — nhãn ngắn khi hover/focus. Animation: scale-in mượt từ phía trigger (origin theo side), delay 300ms,
 * ẩn ngay khi rời / blur / Esc.
 */
export function Tooltip({ content, children, color = 'default', size = 'md', side = 'top', delay = 300, open, className, dataId = 'tooltip' }: TooltipProps) {
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const visible = open ?? show;
  const enter = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(true), delay);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setShow(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span data-ds="Tooltip"
      className={cn('relative inline-flex', className)}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onFocus={enter}
      onBlur={leave}
      onKeyDown={(e) => e.key === 'Escape' && leave()}
      aria-describedby={visible ? id : undefined}
      data-id={dataId}
    >
      {children}
      {visible && (
        <span role="tooltip" id={id} data-id={`${dataId}-content`} className={cn('pointer-events-none absolute z-50 w-max max-w-60', SIDE[side])}>
          <span className={cn('block animate-zen-scale-in font-zen-medium', COLOR[color], SIZE[size])}>{content}</span>
        </span>
      )}
    </span>
  );
}
