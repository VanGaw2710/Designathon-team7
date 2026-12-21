'use client';

import { useRef, type ElementType, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconLayoutLeftLine } from '@zen/foundation/icon/icons';

export type SidebarNavItem = {
  id: string;
  label: string;
  icon: IconGlyph;
  /** Icon khi đang chọn (thường bản Solid) */
  iconActive?: IconGlyph;
  /** Có href → thẻ <a> (hoặc linkAs) · không có → <button> */
  href?: string;
  /** Số đếm / Badge sau nhãn — thu gọn thì thành chấm trên icon */
  badge?: ReactNode;
  disabled?: boolean;
};

export type SidebarNavSection = { id: string; label?: string; items: SidebarNavItem[] };

export type SidebarNavProps = {
  /** Các nhóm mục — nhóm có label hiện tiêu đề nhỏ (ẩn khi thu gọn / rail) */
  sections: SidebarNavSection[];
  /** id mục đang chọn */
  value?: string;
  onValueChange?: (id: string) => void;
  /**
   * sidebar = icon + nhãn ngang, thu gọn được thành cột icon (tooltip nhãn) ·
   * rail = cột hẹp cố định, icon trên nhãn nhỏ (kiểu rail 4 tab)
   */
  layout?: 'sidebar' | 'rail';
  /** Chỉ layout sidebar: thu gọn thành cột icon */
  collapsed?: boolean;
  /** Có thì hiện nút thu gọn / mở rộng ở chân */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Slot đầu — logo (nhận trạng thái thu gọn để đổi mark / full) */
  header?: ReactNode | ((collapsed: boolean) => ReactNode);
  /** Slot chân — avatar, nút cài đặt */
  footer?: ReactNode | ((collapsed: boolean) => ReactNode);
  /** Component link của framework (vd next/link) — ZEN không import thẳng */
  linkAs?: ElementType;
  /** Tên vùng điều hướng */
  label?: string;
  className?: string;
  dataId?: string;
};

const ROW = 'pressable relative flex w-full items-center overflow-hidden rounded-zen-md transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard disabled:pointer-events-none disabled:opacity-50';
const IDLE = 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary';
const ACTIVE = 'zen-bg-neutral_subtle zen-object-primary';

/**
 * Sidebar Nav — điều hướng chính dọc cạnh trái (khung app desktop). Mobile: đặt trong Drawer side="left" (App Shell tự làm).
 * Thu gọn: bề rộng chuyển `--transition-duration-zen-fast` ease-zen-standard (công cụ — không nảy), nhãn ẩn, tooltip hiện nhãn khi rê / focus.
 * ↑ ↓ / Home / End đi giữa các mục.
 */
export function SidebarNav({ sections, value, onValueChange, layout = 'sidebar', collapsed = false, onCollapsedChange, header, footer, linkAs, label = 'Điều hướng chính', className, dataId = 'sidebar-nav' }: SidebarNavProps) {
  const ref = useRef<HTMLElement>(null);
  const rail = layout === 'rail';
  const iconOnly = !rail && collapsed;
  const slot = (s: SidebarNavProps['header']) => (typeof s === 'function' ? s(iconOnly) : s);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const els = [...(ref.current?.querySelectorAll<HTMLElement>('[data-nav-item]:not([disabled])') ?? [])];
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? els.length - 1 : Math.min(Math.max(i + (e.key === 'ArrowDown' ? 1 : -1), 0), els.length - 1);
    els[j]?.focus();
  };

  const renderItem = (it: SidebarNavItem) => {
    const active = it.id === value;
    const Tag: ElementType = it.href ? (linkAs ?? 'a') : 'button';
    const glyph = active && it.iconActive ? it.iconActive : it.icon;
    const el = (
      <Tag
        {...(it.href ? { href: it.href } : { type: 'button', disabled: it.disabled })}
        aria-current={active ? 'page' : undefined}
        aria-label={iconOnly ? it.label : undefined}
        onClick={() => onValueChange?.(it.id)}
        data-nav-item=""
        data-id={`${dataId}-item-${it.id}`}
        className={cn(
          ROW,
          active ? ACTIVE : IDLE,
          rail ? 'h-auto flex-col justify-center gap-1 px-1 py-2' : 'h-10 gap-3 px-3',
          iconOnly && 'justify-center px-0',
        )}
      >
        <span className="relative flex shrink-0">
          <Icon glyph={glyph} size={20} />
          {it.badge != null && (rail || iconOnly) && <span className="absolute -top-0.5 -right-0.5 size-2 rounded-zen-pill zen-bg-brand-primary" aria-hidden />}
        </span>
        {rail ? (
          <span className="line-clamp-2 w-full text-center text-zen-body_sm font-zen-medium break-words">{it.label}</span>
        ) : (
          !iconOnly && (
            <>
              <span className="min-w-0 flex-1 truncate text-left text-zen-body_md font-zen-medium">{it.label}</span>
              {it.badge != null && <span className="shrink-0">{it.badge}</span>}
            </>
          )
        )}
      </Tag>
    );
    return (
      <li key={it.id} className="flex">
        {iconOnly ? (
          <Tooltip content={it.label} side="right" className="w-full" dataId={`${dataId}-item-${it.id}-tip`}>
            {el}
          </Tooltip>
        ) : (
          el
        )}
      </li>
    );
  };

  return (
    <nav
      ref={ref}
      aria-label={label}
      data-ds="SidebarNav"
      data-id={dataId}
      onKeyDown={onKeyDown}
      className={cn(
        'flex h-full shrink-0 flex-col gap-2 zen-bg-layer-3 p-2 transition-[width] duration-(--transition-duration-zen-fast) ease-zen-standard',
        rail ? 'w-20' : iconOnly ? 'w-16' : 'w-60',
        className,
      )}
    >
      {header && (
        <div className={cn('flex min-h-12 shrink-0 items-center overflow-hidden', iconOnly || rail ? 'justify-center' : 'px-3')} data-id={`${dataId}-header`}>
          {slot(header)}
        </div>
      )}
      {/* Thu gọn: không đặt overflow — tooltip bên phải sẽ bị cắt */}
      <div className={cn('flex min-h-0 flex-1 flex-col gap-4', !iconOnly && 'overflow-x-hidden overflow-y-auto')}>
        {sections.map((sec) => (
          <div key={sec.id} className="flex flex-col gap-1" data-id={`${dataId}-section-${sec.id}`}>
            {sec.label && !iconOnly && !rail && <p className="truncate px-3 pt-1 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary">{sec.label}</p>}
            {sec.label && iconOnly && <span className="mx-3 my-1 h-px bg-(color:--zen-border-color-neutral_pale)" aria-hidden />}
            <ul aria-label={sec.label} className="flex flex-col gap-1">
              {sec.items.map(renderItem)}
            </ul>
          </div>
        ))}
      </div>
      {(footer || onCollapsedChange) && (
        <div className="flex shrink-0 flex-col gap-1" data-id={`${dataId}-footer`}>
          {slot(footer)}
          {onCollapsedChange && !rail && (
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              onClick={() => onCollapsedChange(!collapsed)}
              data-id={`${dataId}-collapse`}
              className={cn(ROW, IDLE, 'h-10 gap-3 px-3', iconOnly && 'justify-center px-0')}
            >
              <Icon glyph={IconLayoutLeftLine} size={20} className="shrink-0" />
              {!iconOnly && <span className="truncate text-zen-body_md font-zen-medium">Thu gọn</span>}
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
