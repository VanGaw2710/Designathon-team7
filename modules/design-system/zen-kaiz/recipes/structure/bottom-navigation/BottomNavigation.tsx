'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type BottomNavItem = {
  value: string;
  label: string;
  icon: IconGlyph;
  /** Icon khi được chọn (thường bản -solid) */
  activeIcon?: IconGlyph;
  /** Chấm thông báo đỏ */
  dot?: boolean;
};

export type BottomNavigationProps = {
  items: BottomNavItem[];
  value: string;
  onChange: (value: string) => void;
  /** default: thanh full width · floating: viên thuốc nổi · floating-glass: viên thuốc kính mờ */
  variant?: 'default' | 'floating' | 'floating-glass';
  /** Màu item chọn: neutral (đen) · accent (thương hiệu) */
  theme?: 'neutral' | 'accent';
  /** Floating: nền item chọn surface (trắng nổi) hoặc solid (đặc) */
  selectedStyle?: 'surface' | 'solid';
  /** Hiện nhãn dưới icon */
  showLabel?: boolean;
  /** Nút tròn hành động bên phải (chỉ floating) */
  cta?: { icon: IconGlyph; label: string; onClick?: () => void };
  className?: string;
  dataId?: string;
};

/* Nguồn: Bottom-Navigations (Mobile) — Default (nền Surface, cao 56 + home indicator) · Floating (pill 64, nền Surface/Glass, shadow Container + blur) */
const PILL = {
  surface: { neutral: 'zen-bg-layer-2 shadow-zen-bottom_01', accent: 'zen-bg-layer-2 shadow-zen-bottom_01' },
  solid: { neutral: 'zen-bg-selected-neutral_strong shadow-zen-bottom_01', accent: 'zen-bg-selected_strong shadow-zen-bottom_01' },
};
const ACTIVE_TEXT = {
  surface: { neutral: 'zen-object-primary', accent: 'zen-object-brand-primary' },
  solid: { neutral: 'zen-object-inverse_strong', accent: 'zen-object-onbrand' },
};

/**
 * Bottom Navigation (mobile) — điều hướng gốc 3–5 mục. Animation: pill/vạch active trượt theo item (450ms ease-zen-smooth) ·
 * icon chọn `animate-zen-pop` · nhấn co 0.95 · chấm thông báo có sóng `animate-zen-ping`.
 */
export function BottomNavigation({ items, value, onChange, variant = 'default', theme = 'neutral', selectedStyle = 'surface', showLabel = variant === 'default', cta, className, dataId = 'bottom-nav' }: BottomNavigationProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const floating = variant !== 'default';

  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`);
      if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [value, items.length]);

  const activeText = floating ? ACTIVE_TEXT[selectedStyle][theme] : theme === 'accent' ? 'zen-object-brand-primary' : 'zen-object-primary';

  const list = (
    <div ref={listRef} role="tablist" aria-label="Điều hướng chính" className={cn('relative flex flex-1 items-stretch', floating && 'p-1')}>
      {thumb &&
        (floating ? (
          <span aria-hidden className={cn('absolute top-1 bottom-1 left-0 rounded-zen-pill transition-[transform,width] duration-(--transition-duration-zen-slow) ease-zen-smooth', PILL[selectedStyle][theme])} style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }} />
        ) : (
          <span aria-hidden className={cn('absolute top-0 left-0 flex justify-center transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth')} style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }}>
            <span className={cn('h-0.5 w-8 rounded-zen-pill', theme === 'accent' ? 'zen-bg-brand-primary' : 'zen-bg-neutral')} />
          </span>
        ))}
      {items.map((it) => {
        const active = it.value === value;
        return (
          <button
            key={it.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={it.label}
            data-value={it.value}
            data-id={`${dataId}-${it.value}`}
            onClick={() => onChange(it.value)}
            className={cn(
              'pressable relative z-10 flex flex-1 flex-col items-center justify-center gap-0.5 rounded-zen-pill',
              floating ? 'h-14' : 'h-14 py-1',
              active ? activeText : 'zen-object-tertiary hover:zen-object-secondary',
            )}
          >
            <span className="relative inline-flex">
              <Icon key={String(active)} glyph={active && it.activeIcon ? it.activeIcon : it.icon} size={24} className={active ? 'animate-zen-pop' : undefined} />
              {it.dot && (
                <span className="absolute -top-0.5 -right-0.5 flex size-2">
                  <span className="absolute inset-0 animate-zen-ping rounded-zen-pill zen-bg-error" />
                  <span className="relative size-2 rounded-zen-pill zen-bg-error ring-2 ring-(color:--zen-border-color-inverse)" />
                </span>
              )}
            </span>
            {showLabel && <span className={cn('text-zen-caption', active ? 'font-zen-semibold' : 'font-zen-medium')}>{it.label}</span>}
          </button>
        );
      })}
    </div>
  );

  if (!floating)
    return (
      <nav data-ds="BottomNavigation" data-id={dataId} className={cn('w-full zen-bg-layer-2 pb-7 shadow-zen-top_01', className)}>
        {list}
      </nav>
    );

  const shell = variant === 'floating-glass' ? 'glass zen-bg-layer-2_glass' : 'zen-bg-layer-2_glass';
  return (
    <nav data-ds="BottomNavigation" data-id={dataId} className={cn('flex w-full items-center gap-3 px-4 pb-7', className)}>
      <div className={cn('flex flex-1 rounded-zen-pill border-[0.5px] zen-border-neutral_pale shadow-zen-container', shell)}>{list}</div>
      {cta && (
        <button
          type="button"
          aria-label={cta.label}
          onClick={cta.onClick}
          data-id={`${dataId}-cta`}
          className={cn('pressable group/cta inline-flex size-16 shrink-0 items-center justify-center rounded-zen-pill border-[0.5px] zen-border-neutral_pale p-1 shadow-zen-container', shell)}
        >
          <span className="inline-flex size-14 items-center justify-center rounded-zen-pill bg-(--zen-bg-color-button-primary) text-(--zen-object-color-button-primary) transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/cta:rotate-90">
            <Icon glyph={cta.icon} size={24} />
          </span>
        </button>
      )}
    </nav>
  );
}
