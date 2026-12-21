'use client';

import { useLayoutEffect, useRef, useState, type ElementType } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconChevronDownLine } from '@zen/foundation/icon/icons';
import { PopoverMenu, type PopoverMenuItem } from '@zen/foundation/popover-menu/PopoverMenu';

export type TopNavItem = {
  id: string;
  label: string;
  icon?: IconGlyph;
  /** Có href → thẻ <a> (hoặc linkAs) · không có → <button> gọi onValueChange */
  href?: string;
  /** Có thì mục thành nút mở menu con (mục cha không tự điều hướng) */
  children?: TopNavItem[];
  disabled?: boolean;
};

export type TopNavProps = {
  items: TopNavItem[];
  /** id mục đang mở — mục con active thì mục cha cũng sáng */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Link của router (next/link) thay cho <a> */
  linkAs?: ElementType;
  /** Tên vùng điều hướng */
  label?: string;
  className?: string;
  dataId?: string;
};

const ITEM =
  'pressable inline-flex h-8 shrink-0 items-center gap-1.5 rounded-zen-sm px-2.5 text-zen-body_md font-zen-medium whitespace-nowrap transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard disabled:cursor-not-allowed disabled:zen-object-disabled';

/**
 * TopNav — điều hướng cấp cao nằm ngang (đặt vào slot `nav` của Header): link · mục active có vạch dưới ·
 * mục có con mở PopoverMenu · thiếu chỗ thì mục cuối dồn vào menu "Thêm" (đo bằng ResizeObserver, không theo breakpoint).
 * Điều hướng chính bên trái → SidebarNav · chuyển chế độ xem trong 1 trang → Tabs.
 */
export function TopNav({ items, value, onValueChange, linkAs, label = 'Điều hướng chính', className, dataId = 'top-nav' }: TopNavProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(items.length);

  // Đo bề rộng từng mục ở hàng ẩn → số mục vừa khung (chừa chỗ nút "Thêm" khi phải dồn)
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const measure = measureRef.current;
    if (!wrap || !measure) return;
    const calc = () => {
      const widths = Array.from(measure.children).map((c) => (c as HTMLElement).offsetWidth);
      const more = widths.pop() ?? 0;
      const gap = 4;
      const avail = wrap.clientWidth;
      const total = widths.reduce((a, w) => a + w + gap, 0);
      if (total <= avail) return setFit(widths.length);
      let used = more;
      let n = 0;
      while (n < widths.length && used + widths[n] + gap <= avail) used += widths[n++] + gap;
      setFit(n);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [items]);

  const isActive = (it: TopNavItem): boolean => it.id === value || !!it.children?.some(isActive);
  const go = (it: TopNavItem) => () => {
    onValueChange?.(it.id);
    if (it.href && !onValueChange) location.assign(it.href);
  };
  const menuItem = (it: TopNavItem): PopoverMenuItem => ({ id: it.id, label: it.label, icon: it.icon, disabled: it.disabled, onSelect: go(it) });

  const render = (it: TopNavItem, measuring = false) => {
    const active = isActive(it);
    const cls = cn(
      ITEM,
      'relative',
      active ? 'zen-object-primary' : 'zen-object-tertiary hover:zen-bg-neutral_flat_hover hover:zen-object-primary',
    );
    const inner = (
      <>
        {it.icon && <Icon glyph={it.icon} size={16} />}
        {it.label}
        {it.children && <Icon glyph={IconChevronDownLine} size={16} />}
        {/* Vạch active dưới mục — trượt vào bằng scale-x */}
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-2.5 -bottom-3 h-0.5 origin-center rounded-zen-pill bg-(color:--zen-object-color-primary) transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth',
            active ? 'scale-x-100' : 'scale-x-0',
          )}
        />
      </>
    );
    if (measuring) return <span key={it.id} className={cls}>{inner}</span>;
    if (it.children) {
      return (
        <PopoverMenu
          key={it.id}
          align="start"
          label={it.label}
          trigger={
            <button type="button" disabled={it.disabled} className={cls} data-id={`${dataId}-item-${it.id}`}>
              {inner}
            </button>
          }
          groups={[it.children.map(menuItem)]}
          dataId={`${dataId}-menu-${it.id}`}
        />
      );
    }
    const Tag: ElementType = it.href ? (linkAs ?? 'a') : 'button';
    return (
      <Tag
        key={it.id}
        href={it.href}
        type={it.href ? undefined : 'button'}
        disabled={it.href ? undefined : it.disabled}
        aria-current={active ? 'page' : undefined}
        onClick={it.href ? () => onValueChange?.(it.id) : go(it)}
        className={cls}
        data-id={`${dataId}-item-${it.id}`}
      >
        {inner}
      </Tag>
    );
  };

  const shown = items.slice(0, fit);
  const rest = items.slice(fit);
  const restActive = rest.some(isActive);

  return (
    <nav aria-label={label} data-ds="TopNav" data-id={dataId} className={cn('relative min-w-0 flex-1', className)}>
      {/* Hàng đo: ẩn, không chiếm chỗ — mục cuối là nút "Thêm" */}
      <div ref={measureRef} aria-hidden className="pointer-events-none invisible absolute top-0 left-0 flex gap-1">
        {items.map((it) => render(it, true))}
        <span className={ITEM}>
          Thêm
          <Icon glyph={IconChevronDownLine} size={16} />
        </span>
      </div>
      <div ref={wrapRef} className="flex min-w-0 items-center gap-1 overflow-hidden py-3">
        {shown.map((it) => render(it))}
        {rest.length > 0 && (
          <PopoverMenu
            align="end"
            label="Mục điều hướng khác"
            trigger={
              <button
                type="button"
                className={cn(ITEM, restActive ? 'zen-object-primary' : 'zen-object-tertiary hover:zen-bg-neutral_flat_hover hover:zen-object-primary')}
                data-id={`${dataId}-more`}
              >
                Thêm
                <Icon glyph={IconChevronDownLine} size={16} />
              </button>
            }
            groups={rest.map((it) => (it.children ? it.children.map(menuItem) : [menuItem(it)]))}
            dataId={`${dataId}-more-menu`}
          />
        )}
      </div>
    </nav>
  );
}
