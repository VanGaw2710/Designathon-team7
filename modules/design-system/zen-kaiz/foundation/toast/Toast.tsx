'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import {
  IconAlertCircleSolid,
  IconAlertTriangleSolid,
  IconCheckCircleSolid,
  IconInfoCircleSolid,
  IconXSmallLine,
} from '@zen/foundation/icon/icons';

export type ToastType = 'neutral' | 'info' | 'positive' | 'warning' | 'negative' | 'subtle';

/* Nguồn: Toast-Message — radius 24, pad 16/20, gap 16. Solid theo Type; Subtle = Popover + viền + shadow + blur */
const TYPE: Record<ToastType, { box: string; action: string; bar: string; icon: IconGlyph; iconColor: string }> = {
  neutral: { box: 'zen-bg-neutral zen-object-inverse_strong', action: 'zen-bg-inverse_subtle hover:zen-bg-inverse_subtle_hover', bar: 'zen-bg-inverse_subtle_pressed', icon: IconAlertCircleSolid, iconColor: '' },
  info: { box: 'zen-bg-information zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover', bar: 'zen-bg-overlay-white_pressed', icon: IconInfoCircleSolid, iconColor: '' },
  positive: { box: 'zen-bg-success zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover', bar: 'zen-bg-overlay-white_pressed', icon: IconCheckCircleSolid, iconColor: '' },
  warning: { box: 'zen-bg-warning zen-object-onbright', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover', bar: 'zen-bg-overlay-white_pressed', icon: IconAlertTriangleSolid, iconColor: '' },
  negative: { box: 'zen-bg-error zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover', bar: 'zen-bg-overlay-white_pressed', icon: IconAlertCircleSolid, iconColor: '' },
  subtle: {
    box: 'glass zen-bg-layer-4 zen-object-primary border zen-border-layer-4 shadow-zen-bottom_02',
    action: 'bg-(--zen-bg-color-button-tertiary) border border-(--zen-border-color-button-tertiary) shadow-zen-action hover:bg-(--zen-bg-color-button-tertiary_hover)',
    bar: 'zen-bg-neutral_subtle_pressed',
    icon: IconAlertCircleSolid,
    iconColor: 'zen-object-primary',
  },
};

export type ToastProps = {
  /** Màu theo ý nghĩa phản hồi — cùng tên trục `tone` với AlertBanner, InlineMessage, Modal */
  tone?: ToastType;
  /** @deprecated Dùng `tone` — sẽ gỡ ở bản sau */
  type?: ToastType;
  title: ReactNode;
  description?: ReactNode;
  icon?: IconGlyph;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  /** Thời gian tự đóng (ms) — hiện thanh tiến trình đáy. 0 = không hiện */
  duration?: number;
  /** Tạm dừng thanh tiến trình (khi hover) */
  paused?: boolean;
  className?: string;
  dataId?: string;
};

/** Toast — khối hiển thị. Dùng kèm `Toaster` + `useToast()` để có animation vào/ra, tự đóng, vuốt để đóng. */
export function Toast({ tone = 'neutral', type: legacyType, title, description, icon, actionLabel, onAction, onClose, duration = 0, paused, className, dataId = 'toast' }: ToastProps) {
  const type = legacyType ?? tone;
  const t = TYPE[type];
  return (
    <div data-ds="Toast"
      role={type === 'negative' ? 'alert' : 'status'}
      data-id={dataId}
      className={cn('relative flex w-full items-center gap-4 overflow-hidden rounded-zen-2xl px-5 py-4', t.box, className)}
    >
      <span className={cn('inline-flex', type === 'warning' || type === 'negative' ? 'animate-zen-pop-bounce' : 'animate-zen-pop', t.iconColor)}>
        <Icon glyph={icon ?? t.icon} />
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-zen-body_md font-zen-semibold" data-id={`${dataId}-title`}>{title}</p>
          {description && <p className="text-zen-body_md opacity-90" data-id={`${dataId}-description`}>{description}</p>}
        </div>
        {actionLabel && (
          <button type="button" onClick={onAction} data-id={`${dataId}-action`} className={cn('pressable h-(--size-zen-button_sm) shrink-0 rounded-zen-control_sm px-3 text-zen-button_sm font-zen-semibold', t.action)}>
            {actionLabel}
          </button>
        )}
      </div>
      {onClose && (
        <button type="button" aria-label="Đóng" data-id={`${dataId}-close`} onClick={onClose} className="pressable inline-flex shrink-0 rounded-zen-pill opacity-80 transition-transform hover:rotate-90 hover:opacity-100">
          <Icon glyph={IconXSmallLine} />
        </button>
      )}
      {duration > 0 && <ProgressBar duration={duration} paused={paused} className={t.bar} />}
    </div>
  );
}

/** Thanh thời gian còn lại — Web Animations API (scaleX 1→0, linear), pause khi hover */
function ProgressBar({ duration, paused, className }: { duration: number; paused?: boolean; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const anim = useRef<Animation | null>(null);
  useEffect(() => {
    anim.current = ref.current?.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration, easing: 'linear', fill: 'forwards' }) ?? null;
    return () => anim.current?.cancel();
  }, [duration]);
  useEffect(() => {
    if (paused) anim.current?.pause();
    else anim.current?.play();
  }, [paused]);
  return <span data-ds="ToastProgress" ref={ref} aria-hidden className={cn('absolute bottom-0 left-0 h-0.5 w-full origin-left', className)} />;
}
