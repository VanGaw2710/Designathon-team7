'use client';

import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { PopoverMenu } from '@zen/foundation/popover-menu/PopoverMenu';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconDotsHorizontalLine } from '@zen/foundation/icon/icons';

export type HeaderAction = {
  id: string;
  label: string;
  icon?: IconGlyph;
  onSelect: () => void;
  /** Hành động chính — luôn hiện kể cả khổ hẹp, nút đặc. Tối đa 1 */
  primary?: boolean;
  disabled?: boolean;
};

export type HeaderProps = {
  title?: ReactNode;
  /** Slot trái: logo, nút mở menu (mobile), nút Back */
  leading?: ReactNode;
  /** Slot trên tiêu đề: Breadcrumbs */
  breadcrumb?: ReactNode;
  /** Slot giữa: link / Tabs điều hướng ngang — ẩn khi khung hẹp */
  nav?: ReactNode;
  /** Nút hành động. Khung hẹp: chỉ giữ nút primary, phần còn lại gom vào menu "…" */
  actions?: HeaderAction[];
  /** Slot phải cùng: Avatar, nút thông báo */
  trailing?: ReactNode;
  variant?: 'solid' | 'glass';
  /** Dính đỉnh khung cuộn */
  sticky?: boolean;
  className?: string;
  dataId?: string;
};

const VARIANT = {
  solid: 'zen-bg-layer-2',
  glass: 'glass zen-bg-layer-2_glass',
};

/**
 * Header — thanh đầu trang desktop: leading · (breadcrumb + tiêu đề) · nav · actions · trailing.
 * Co giãn theo bề rộng KHUNG CHỨA (container query, không theo viewport): < 42rem ẩn nav · < 48rem actions phụ gom vào PopoverMenu "…".
 * Mobile 1 cột có Back → dùng TopAppBar.
 */
export function Header({ title, leading, breadcrumb, nav, actions = [], trailing, variant = 'solid', sticky, className, dataId = 'header' }: HeaderProps) {
  const primary = actions.find((a) => a.primary);
  const rest = actions.filter((a) => a !== primary);
  const btn = (a: HeaderAction) => (
    <Button key={a.id} size="sm" level={a.primary ? 'primary' : 'tertiary'} leadingIcon={a.icon} onClick={a.onSelect} disabled={a.disabled} dataId={`${dataId}-action-${a.id}`}>
      {a.label}
    </Button>
  );
  return (
    <header
      data-ds="Header"
      data-id={dataId}
      className={cn('@container relative z-30 w-full border-b zen-border-neutral_pale', sticky && 'sticky top-0', VARIANT[variant], className)}
    >
      <div className="flex min-h-14 items-center gap-3 px-4">
        {leading && (
          <div className="flex shrink-0 items-center" data-id={`${dataId}-leading`}>
            {leading}
          </div>
        )}
        {/* Có nav: tiêu đề theo nội dung (tối đa 2/5), nav lấp phần còn lại để TopNav đo chỗ và dồn mục thừa vào "Thêm" */}
        <div className={cn('flex min-w-0 flex-col justify-center gap-0.5 py-2', nav ? 'flex-initial @2xl:max-w-2/5' : 'flex-1')}>
          {breadcrumb && (
            <div className="-ml-2 min-w-0 overflow-hidden" data-id={`${dataId}-breadcrumb`}>
              {breadcrumb}
            </div>
          )}
          {title && (
            <h1 key={String(title)} className="animate-zen-fade-in truncate text-zen-body_lg font-zen-bold zen-object-primary" data-id={`${dataId}-title`}>
              {title}
            </h1>
          )}
        </div>
        {nav && (
          <div className="hidden min-w-0 flex-1 items-center @2xl:flex" data-id={`${dataId}-nav`}>
            {nav}
          </div>
        )}
        {actions.length > 0 && (
          <div className="flex shrink-0 items-center gap-2" data-id={`${dataId}-actions`}>
            {/* Rộng: đủ nút phụ · Hẹp: gom nút phụ vào menu "…". Nút chính luôn hiện, đứng cuối */}
            {rest.length > 0 && <span className="hidden items-center gap-2 @3xl:flex">{rest.map(btn)}</span>}
            {rest.length > 0 && (
              <span className="flex @3xl:hidden">
                <PopoverMenu
                  label="Thêm hành động"
                  trigger={<IconButton icon={IconDotsHorizontalLine} label="Thêm hành động" level="flat" size="sm" dataId={`${dataId}-overflow`} />}
                  groups={[rest.map((a) => ({ id: a.id, label: a.label, icon: a.icon, disabled: a.disabled, onSelect: a.onSelect }))]}
                  dataId={`${dataId}-overflow-menu`}
                />
              </span>
            )}
            {primary && btn(primary)}
          </div>
        )}
        {trailing && (
          <div className="flex shrink-0 items-center gap-1" data-id={`${dataId}-trailing`}>
            {trailing}
          </div>
        )}
      </div>
    </header>
  );
}
