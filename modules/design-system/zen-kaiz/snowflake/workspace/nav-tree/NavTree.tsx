/**
 * DỰNG — mảnh cây điều hướng side panel có kẻ dọc nối cấp (mẫu FlowPanel v3, 2026-11-29 — ZEN FREE không có Tree / Sidebar nav).
 * NAV_ROW = class dòng (thường · đang xem nền brand nhạt · số đếm · tiêu đề chữ hoa) · NavToggle = dòng có chevron mở / đóng nhánh ·
 * NavBranch = nhánh con (cao 0fr → 1fr, nhanh, không nảy — ui.md › ngoại lệ workspace; kẻ dọc trái).
 * Dùng ở DsNavPanel · AssetNavPanel (PLAN §5.11). FlowPanel còn bản riêng cùng class — gộp khi tiện.
 */
import type { ReactNode } from 'react';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronRight01Line } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';

export const NAV_ROW = {
  base: 'flex w-full min-w-0 items-center gap-2 rounded-zen-sm px-2 py-1.5 text-left transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
  idle: 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary',
  active: 'zen-bg-brand-primary_subtle font-zen-medium zen-object-primary',
  count: 'ml-auto shrink-0 text-zen-body_sm font-zen-regular tabular-nums zen-object-tertiary',
  caps: 'min-w-0 truncate text-zen-caps_sm font-zen-bold uppercase tracking-wide zen-object-tertiary',
} as const;

export function NavChevron({ open }: { open: boolean }) {
  return <Icon glyph={IconChevronRight01Line} size={16} className={cn('transition-transform duration-(--transition-duration-zen-fast) ease-zen-standard', open && 'rotate-90')} />;
}

export function NavToggle({ open, onToggle, children, title, dataId }: { open: boolean; onToggle: () => void; children: ReactNode; title: string; dataId: string }) {
  return (
    <button type="button" data-id={dataId} aria-expanded={open} title={title} onClick={onToggle} className={cn(NAV_ROW.base, NAV_ROW.idle)}>
      <NavChevron open={open} />
      {children}
    </button>
  );
}

export function NavBranch({ open, children, dataId }: { open: boolean; children: ReactNode; dataId: string }) {
  return (
    <div className={cn('grid transition-[grid-template-rows] duration-(--transition-duration-zen-fast) ease-zen-standard', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')} inert={!open}>
      <ul data-id={dataId} className="ml-3 flex min-h-0 flex-col gap-0.5 overflow-hidden border-l pl-2">
        {children}
      </ul>
    </div>
  );
}
