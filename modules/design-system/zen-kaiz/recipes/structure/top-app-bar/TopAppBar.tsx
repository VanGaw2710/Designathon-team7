import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type TopAppBarVariant = 'solid' | 'glass' | 'transparent';

export type TopAppBarProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Trái: IconButton Back (màn con) · ZenLogo / Avatar (màn chính) */
  leadingAction?: ReactNode;
  /** Phải: tối đa 2 IconButton */
  trailingActions?: ReactNode;
  variant?: TopAppBarVariant;
  /** Dính đỉnh khung cuộn (sticky top-0) */
  sticky?: boolean;
  /** 0..100 — vạch tiến độ 2px sát mép dưới (Onboarding, form nhiều bước) */
  progress?: number;
  /** Slot dưới tiêu đề: SearchBar, Segmented, Tabs */
  children?: ReactNode;
  className?: string;
  dataId?: string;
};

/* DỰNG — không có trong file FREE. Nền theo Effect/Popover: glass = Background/Surface-Glass + blur popover */
const VARIANT: Record<TopAppBarVariant, string> = {
  solid: 'zen-bg-layer-2 border-b zen-border-neutral_pale',
  glass: 'glass zen-bg-layer-2_glass border-b zen-border-neutral_pale',
  transparent: 'bg-transparent border-b border-transparent',
};

/**
 * Top App Bar — thanh đầu màn mobile, ghép cặp với BottomNavigation.
 * Animation: tiêu đề fade-in khi đổi (key = title), vạch tiến độ chạy mượt, nền đổi 300ms ease-zen-standard.
 */
export function TopAppBar({ title, subtitle, leadingAction, trailingActions, variant = 'solid', sticky, progress, children, className, dataId = 'top-app-bar' }: TopAppBarProps) {
  const p = progress === undefined ? undefined : Math.max(0, Math.min(100, progress));
  return (
    <header data-ds="TopAppBar"
      data-id={dataId}
      className={cn('relative z-30 flex w-full flex-col transition-[background-color,border-color] duration-(--transition-duration-zen-base) ease-zen-standard', sticky && 'sticky top-0', VARIANT[variant], className)}
    >
      <div className="flex min-h-14 items-center gap-2 px-2">
        {leadingAction && (
          <div className="flex shrink-0 items-center" data-id={`${dataId}-leading`}>
            {leadingAction}
          </div>
        )}
        <div className={cn('flex min-w-0 flex-1 flex-col', !leadingAction && 'pl-2')}>
          {title && (
            <span key={String(title)} className="animate-zen-fade-in truncate text-zen-body_lg font-zen-bold zen-object-primary" data-id={`${dataId}-title`}>
              {title}
            </span>
          )}
          {subtitle && (
            <span className="truncate text-zen-body_sm zen-object-tertiary" data-id={`${dataId}-subtitle`}>
              {subtitle}
            </span>
          )}
        </div>
        {trailingActions && (
          <div className="flex shrink-0 items-center gap-1" data-id={`${dataId}-trailing`}>
            {trailingActions}
          </div>
        )}
      </div>
      {children && <div className="px-4 pb-3">{children}</div>}
      {p !== undefined && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={p}
          className="absolute inset-x-0 bottom-0 h-0.5 zen-bg-neutral_subtle"
          data-id={`${dataId}-progress`}
        >
          <div className="h-full zen-bg-brand-primary transition-[width] duration-(--transition-duration-zen-slow) ease-zen-smooth" style={{ width: `${p}%` }} />
        </div>
      )}
    </header>
  );
}
