'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import {
  IconAlertCircleSolid,
  IconAlertTriangleSolid,
  IconCheckCircleSolid,
  IconInfoCircleLine,
  IconInfoCircleSolid,
  IconXSmallLine,
} from '@zen/foundation/icon/icons';

export type AlertBannerTheme = 'default' | 'info' | 'positive' | 'warning' | 'negative';
export type AlertBannerSize = 'md' | 'sm';

/* Nguồn: Alert Banner › Alert-Banner — nền Solid theo Theme, chữ On-Colors / Inverse / On-Brights */
const THEME: Record<AlertBannerTheme, { box: string; action: string; icon: IconGlyph }> = {
  default: { box: 'zen-bg-neutral zen-object-inverse_strong', action: 'zen-bg-inverse_subtle hover:zen-bg-inverse_subtle_hover active:zen-bg-inverse_subtle_pressed', icon: IconInfoCircleLine },
  info: { box: 'zen-bg-information zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover active:zen-bg-overlay-white_pressed', icon: IconInfoCircleSolid },
  positive: { box: 'zen-bg-success zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover active:zen-bg-overlay-white_pressed', icon: IconCheckCircleSolid },
  warning: { box: 'zen-bg-warning zen-object-onbright', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover active:zen-bg-overlay-white_pressed', icon: IconAlertTriangleSolid },
  negative: { box: 'zen-bg-error zen-object-oncolor', action: 'zen-bg-overlay-white hover:zen-bg-overlay-white_hover active:zen-bg-overlay-white_pressed', icon: IconAlertCircleSolid },
};

const SIZE: Record<AlertBannerSize, { box: string; text: string; icon: number }> = {
  md: { box: 'min-h-14 gap-3 px-5 py-3', text: 'text-zen-body_md', icon: 20 },
  sm: { box: 'min-h-8 gap-2 px-4 py-2', text: 'text-zen-body_sm', icon: 16 },
};

export type AlertBannerProps = {
  /** Màu theo ý nghĩa thông báo — cùng tên trục `tone` với InlineMessage, Toast, Modal */
  tone?: AlertBannerTheme;
  /** @deprecated Dùng `tone` — sẽ gỡ ở bản sau */
  theme?: AlertBannerTheme;
  size?: AlertBannerSize;
  children: ReactNode;
  icon?: IconGlyph;
  /** Nút hành động (Button/Overlay) — chỉ hiện ở size md */
  actionLabel?: string;
  onAction?: () => void;
  /** Cho phép đóng — tự thu chiều cao rồi gọi onDismiss */
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
  dataId?: string;
};

/**
 * Alert Banner — thông báo toàn trang, dính mép trên. Animation: slide-down khi xuất hiện ·
 * đóng = thu chiều cao (grid-rows 1fr→0fr) + mờ dần 450ms ease-zen-smooth · nút nhấn co 0.95.
 */
export function AlertBanner({ tone = 'default', theme: legacyTheme, size = 'md', children, icon, actionLabel, onAction, dismissible = true, onDismiss, className, dataId = 'alert-banner' }: AlertBannerProps) {
  const theme = legacyTheme ?? tone;
  const [open, setOpen] = useState(true);
  const t = THEME[theme];
  const s = SIZE[size];
  return (
    <div data-ds="AlertBanner"
      role="status"
      data-id={dataId}
      className={cn('grid transition-[grid-template-rows,opacity] duration-(--transition-duration-zen-slow) ease-zen-smooth', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0', className)}
      onTransitionEnd={(e) => !open && e.propertyName === 'grid-template-rows' && onDismiss?.()}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={cn('flex w-full animate-zen-slide-down items-center', s.box, t.box)}>
          <span className={cn('inline-flex shrink-0', theme === 'warning' || theme === 'negative' ? 'animate-zen-pop-bounce' : 'animate-zen-pop')}>
            <Icon glyph={icon ?? t.icon} size={s.icon} />
          </span>
          <p className={cn('min-w-0 flex-1 font-zen-medium', s.text)} data-id={`${dataId}-text`}>
            {children}
          </p>
          {actionLabel && size === 'md' && (
            <button type="button" onClick={onAction} data-id={`${dataId}-action`} className={cn('pressable h-(--size-zen-button_sm) shrink-0 rounded-zen-control_sm px-3 text-zen-button_sm font-zen-semibold', t.action)}>
              {actionLabel}
            </button>
          )}
          {dismissible && (
            <button
              type="button"
              aria-label="Đóng thông báo"
              data-id={`${dataId}-close`}
              onClick={() => setOpen(false)}
              className="pressable inline-flex shrink-0 rounded-zen-pill opacity-80 transition-transform hover:rotate-90 hover:opacity-100"
            >
              <Icon glyph={IconXSmallLine} size={s.icon} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
