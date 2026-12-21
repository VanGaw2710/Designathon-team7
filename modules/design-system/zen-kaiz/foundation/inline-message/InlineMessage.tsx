'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Button } from '@zen/foundation/button/Button';
import type { IconGlyph } from '@zen/foundation/icon/types';
import {
  IconAlertCircleSolid,
  IconAlertTriangleSolid,
  IconCheckCircleSolid,
  IconInfoCircleSolid,
  IconStars01Solid,
  IconXSmallLine,
} from '@zen/foundation/icon/icons';

export type InlineMessageTheme = 'negative' | 'warning' | 'positive' | 'info' | 'neutral' | 'custom';

/* Nguồn: Inline Message — nền {Theme}/Subtle, radius 16, pad 16, gap 12; Title = Content/{Theme}/Strongest */
const THEME: Record<InlineMessageTheme, { box: string; icon: string; title: string; glyph: IconGlyph }> = {
  negative: { box: 'zen-bg-error_subtle', icon: 'zen-object-error_subtle', title: 'zen-object-error_strong', glyph: IconAlertCircleSolid },
  warning: { box: 'zen-bg-warning_subtle', icon: 'zen-object-warning_subtle', title: 'zen-object-warning_strong', glyph: IconAlertTriangleSolid },
  positive: { box: 'zen-bg-success_subtle', icon: 'zen-object-success_subtle', title: 'zen-object-success_strong', glyph: IconCheckCircleSolid },
  info: { box: 'zen-bg-information_subtle', icon: 'zen-object-information_subtle', title: 'zen-object-information_strong', glyph: IconInfoCircleSolid },
  neutral: { box: 'zen-bg-neutral_subtle', icon: 'zen-object-primary', title: 'zen-object-primary', glyph: IconInfoCircleSolid },
  custom: { box: 'zen-bg-brand-primary_subtle', icon: 'zen-object-brand-primary_subtle', title: 'zen-object-brand-primary_strong', glyph: IconStars01Solid },
};

export type InlineMessageProps = {
  /** Màu theo ý nghĩa thông điệp — cùng tên trục `tone` với AlertBanner, Toast, Modal */
  tone?: InlineMessageTheme;
  /** @deprecated Dùng `tone` — sẽ gỡ ở bản sau */
  theme?: InlineMessageTheme;
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconGlyph;
  actionLabel?: string;
  onAction?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
  dataId?: string;
};

/**
 * Inline Message — phản hồi theo ngữ cảnh ngay trong nội dung. Animation: slide-up + fade khi vào ·
 * icon pop · đóng = thu chiều cao + mờ (450ms ease-zen-smooth).
 */
export function InlineMessage({ tone = 'info', theme: legacyTheme, title, children, icon, actionLabel, onAction, dismissible = false, onDismiss, className, dataId = 'inline-message' }: InlineMessageProps) {
  const theme = legacyTheme ?? tone;
  const [open, setOpen] = useState(true);
  const t = THEME[theme];
  return (
    <div data-ds="InlineMessage"
      role={theme === 'negative' ? 'alert' : 'status'}
      data-id={dataId}
      className={cn('grid w-full transition-[grid-template-rows,opacity] duration-(--transition-duration-zen-slow) ease-zen-smooth', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0', className)}
      onTransitionEnd={(e) => !open && e.propertyName === 'grid-template-rows' && onDismiss?.()}
    >
      <div className="min-h-0 overflow-hidden">
        <div className={cn('flex animate-zen-slide-up gap-3 rounded-zen-lg p-4', t.box)}>
          <span className={cn('inline-flex h-5 items-center', theme === 'warning' || theme === 'negative' ? 'animate-zen-pop-bounce' : 'animate-zen-pop', t.icon)}>
            <Icon glyph={icon ?? t.glyph} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              {title && <p className={cn('text-zen-body_md font-zen-semibold', t.title)} data-id={`${dataId}-title`}>{title}</p>}
              {children && <div className="text-zen-body_md zen-object-primary" data-id={`${dataId}-content`}>{children}</div>}
            </div>
            {actionLabel && (
              <div>
                <Button size="sm" level="tertiary" onClick={onAction} dataId={`${dataId}-action`}>
                  {actionLabel}
                </Button>
              </div>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              aria-label="Đóng"
              data-id={`${dataId}-close`}
              onClick={() => setOpen(false)}
              className="pressable inline-flex h-5 shrink-0 items-center rounded-zen-pill zen-object-secondary transition-transform hover:rotate-90 hover:zen-object-primary"
            >
              <Icon glyph={IconXSmallLine} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
