'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type TabItem = { value: string; label?: ReactNode; icon?: IconGlyph; badge?: ReactNode; disabled?: boolean };

export type TabsProps = {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  /** indicator: gạch chân 2px trượt · subtle: nền pill trượt (Tab/Background/Selected) */
  variant?: 'indicator' | 'subtle';
  size?: 'md' | 'sm';
  className?: string;
  dataId?: string;
  'aria-label'?: string;
};

/* Nguồn: Tab › Tab-Bar + Primitives/Tab-Item — md cao 40 / sm 32 (Compact), item radius 12, gạch Tab/Border/Selected 2px */
const SIZE = {
  md: { item: 'h-(--size-zen-tab-item_md) min-w-(--size-zen-tab-item-min-w_md)', text: 'text-zen-body_md', icon: 20 },
  sm: { item: 'h-(--size-zen-tab-item_sm) min-w-(--size-zen-tab-item-min-w_sm)', text: 'text-zen-body_sm', icon: 16 },
};

/**
 * Tabs — chuyển giữa các nhóm nội dung cùng cấp. Animation: indicator / nền pill trượt theo tab chọn
 * (450ms ease-zen-smooth) · chữ đổi màu 200ms · bàn phím ← → Home End.
 * Nội dung panel: render `<div key={value} className="animate-zen-fade-in">` để có hiệu ứng chuyển.
 */
export function Tabs({ items, value, onChange, variant = 'indicator', size = 'md', className, dataId = 'tabs', ...aria }: TabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const s = SIZE[size];

  useLayoutEffect(() => {
    const measure = () => {
      const el = ref.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`);
      if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [value, items.length]);

  const onKey = (e: KeyboardEvent) => {
    const enabled = items.filter((i) => !i.disabled);
    const i = enabled.findIndex((x) => x.value === value);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % enabled.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + enabled.length) % enabled.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(enabled[next].value);
    ref.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(enabled[next].value)}"]`)?.focus();
  };

  return (
    <div data-ds="Tabs"
      ref={ref}
      role="tablist"
      aria-label={aria['aria-label']}
      data-id={dataId}
      onKeyDown={onKey}
      className={cn(
        'no-scrollbar relative flex max-w-full items-center overflow-x-auto',
        variant === 'indicator' ? 'gap-6 border-b zen-border-neutral_pale' : 'gap-1',
        className,
      )}
    >
      {thumb &&
        (variant === 'indicator' ? (
          <span aria-hidden className="absolute bottom-0 left-0 h-0.5 rounded-zen-pill bg-(--zen-border-color-tab_selected) transition-[transform,width] duration-(--transition-duration-zen-slow) ease-zen-smooth" style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }} />
        ) : (
          <span aria-hidden className="absolute top-0 left-0 rounded-zen-md bg-(--zen-bg-color-tab_selected) transition-[transform,width] duration-(--transition-duration-zen-slow) ease-zen-smooth" style={{ width: thumb.w, height: '100%', transform: `translateX(${thumb.x}px)` }} />
        ))}
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={it.disabled}
            data-value={it.value}
            data-id={`${dataId}-${it.value}`}
            onClick={() => onChange(it.value)}
            className={cn(
              'group/tab relative z-10 inline-flex shrink-0 items-center justify-center gap-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
              s.item,
              s.text,
              variant === 'subtle' && 'rounded-zen-md px-3',
              active ? 'font-zen-semibold text-(--zen-object-color-tab_selected)' : 'font-zen-medium text-(--zen-object-color-tab) hover:text-(--zen-object-color-tab_hover)',
              'disabled:zen-object-disabled disabled:hover:zen-object-disabled',
            )}
          >
            {variant === 'indicator' && (
              <span aria-hidden className="absolute -inset-x-2 inset-y-1 -z-10 rounded-zen-md transition-colors duration-(--transition-duration-zen-fast) group-hover/tab:bg-(--zen-bg-color-tab_hover) group-disabled/tab:bg-transparent" />
            )}
            {variant === 'subtle' && !active && (
              <span aria-hidden className="absolute inset-0 -z-10 rounded-zen-md transition-colors duration-(--transition-duration-zen-fast) group-hover/tab:bg-(--zen-bg-color-tab_hover) group-disabled/tab:bg-transparent" />
            )}
            {it.icon && <Icon glyph={it.icon} size={s.icon} className="transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-active/tab:scale-90" />}
            {it.label != null && <span className="whitespace-nowrap">{it.label}</span>}
            {it.badge != null && (
              <span className={cn('inline-flex h-4 min-w-4 items-center justify-center rounded-zen-pill px-1 text-zen-caption font-zen-medium', active ? 'zen-bg-neutral zen-object-inverse_strong' : 'zen-bg-neutral_subtle zen-object-primary')}>
                {it.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
