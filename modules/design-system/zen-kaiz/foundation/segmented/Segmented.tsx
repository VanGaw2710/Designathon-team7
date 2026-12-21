'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type SegmentedOption = { value: string; label?: ReactNode; icon?: IconGlyph; disabled?: boolean };

export type SegmentedProps = {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** primary: item chọn nền đặc (Segmented-Item-Primary) · secondary: item chọn nền trắng nổi (Segmented-Item-Secondary) */
  level?: 'primary' | 'secondary';
  size?: 'md' | 'sm';
  block?: boolean;
  className?: string;
  dataId?: string;
  'aria-label'?: string;
};

/* Nguồn: Segmented — container Neutral/Subtle, pad 4, radius 16 (md) / full (sm); item radius 12 (md) / full (sm) */
const SIZE = {
  md: { wrap: 'p-1 rounded-[var(--zen-radius-segmented-container_md)]', item: 'h-(--size-zen-segmented_md) px-(--spacing-zen-segmented-x_md) gap-(--spacing-zen-segmented-gap_md) rounded-[var(--zen-radius-segmented-item_md)] text-zen-button_md', icon: 20 },
  sm: { wrap: 'p-1 rounded-zen-pill', item: 'h-(--size-zen-segmented_sm) px-(--spacing-zen-segmented-x_sm) gap-(--spacing-zen-segmented-gap_sm) rounded-zen-pill text-zen-button_xs', icon: 16 },
};

/**
 * Segmented — chọn 1 trong nhiều view. Animation: thumb trượt theo item chọn (450ms ease-zen-smooth),
 * chữ đổi màu 200ms, nhấn co 0.95.
 */
export function Segmented({ options, value, onChange, level = 'secondary', size = 'md', block, className, dataId, ...aria }: SegmentedProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const s = SIZE[size];

  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`);
      if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [value, options.length]);

  return (
    <div data-ds="Segmented"
      role="tablist"
      aria-label={aria['aria-label']}
      data-id={dataId}
      ref={listRef}
      className={cn('relative inline-flex items-center zen-bg-neutral_subtle', s.wrap, block && 'flex w-full', className)}
    >
      {thumb && (
        <span
          aria-hidden
          className={cn(
            'absolute top-1 bottom-1 transition-[transform,width] duration-(--transition-duration-zen-slow) ease-zen-smooth',
            size === 'md' ? 'rounded-[var(--zen-radius-segmented-item_md)]' : 'rounded-zen-pill',
            level === 'primary'
              ? 'bg-(--zen-bg-color-segmented-item-primary_selected)'
              : 'bg-(--zen-bg-color-segmented-item-secondary_selected) shadow-zen-bottom_01 ring-[0.5px] ring-(color:--zen-border-color-neutral_pale)',
          )}
          style={{ width: thumb.w, transform: `translateX(${thumb.x - 4}px)`, left: 4 }}
        />
      )}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={o.disabled}
            data-value={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'pressable relative z-10 inline-flex items-center justify-center whitespace-nowrap font-zen-semibold',
              s.item,
              block && 'flex-1',
              active
                ? level === 'primary'
                  ? 'text-(--zen-object-color-segmented-item-primary_selected)'
                  : 'text-(--zen-object-color-segmented-item-secondary_selected)'
                : 'zen-object-tertiary hover:zen-bg-neutral_flat_hover hover:zen-object-secondary',
              'disabled:zen-object-disabled disabled:hover:bg-transparent',
            )}
          >
            {o.icon && <Icon glyph={o.icon} size={s.icon} />}
            {o.label != null && <span className="px-1">{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
