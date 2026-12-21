'use client';

import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine } from '@zen/foundation/icon/icons';

export type ColorSwatchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> & {
  /** Màu hiển thị — truyền CSS var token (vd 'var(--zen-bg-color-support-blue)'). Đây là giá trị động nên dùng style */
  color: string;
  /** Tên màu cho screen reader, vd "Xanh dương" */
  name: string;
  selected?: boolean;
  /** Màu nền sáng → dấu check đổi sang màu tối */
  light?: boolean;
  dataId?: string;
};

/**
 * Color Selector — ZEN Kaiz Color Selector. Swatch tròn 32, viền Border/Neutral/Subtle/Hover, check 16 khi chọn.
 * Hover: vòng 40px viền Focus/Neutral/Solid 2px · Focused: halo 48px Neutral/Flat/Hover.
 * Animation: vòng hover nở (scale 0.8 → 1, ease-zen-smooth) · check pop · nhấn co 0.95.
 */
export function ColorSwatch({ color, name, selected, light, className, dataId, ...rest }: ColorSwatchProps) {
  return (
    <button data-ds="ColorSwatch"
      type="button"
      role="radio"
      aria-checked={!!selected}
      aria-label={name}
      title={name}
      data-id={dataId}
      className={cn('pressable group/sw relative inline-flex size-10 items-center justify-center rounded-zen-pill focus-visible:outline-none', className)}
      {...rest}
    >
      <span aria-hidden className="absolute -inset-1 scale-75 rounded-zen-pill zen-bg-neutral_flat_hover opacity-0 transition-all duration-(--transition-duration-zen-base) ease-zen-smooth group-focus-visible/sw:scale-100 group-focus-visible/sw:opacity-100" />
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 scale-75 rounded-zen-pill border-2 zen-border-focus-neutral opacity-0 transition-all duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/sw:scale-100 group-hover/sw:opacity-100',
          selected && 'scale-100 opacity-100',
        )}
      />
      <span
        className={cn('relative inline-flex size-8 items-center justify-center rounded-zen-pill border zen-border-neutral_subtle_hover', light ? 'zen-object-primary' : 'zen-object-oncolor')}
        style={{ background: color }}
      >
        {selected && <Icon glyph={IconCheckLine} size={16} className="animate-zen-pop" />}
      </span>
    </button>
  );
}

export type ColorSelectorProps = {
  colors: Array<{ value: string; name: string; color: string; light?: boolean }>;
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
  dataId?: string;
};

/** Nhóm swatch chọn 1 (role=radiogroup) */
export function ColorSelector({ colors, value, onChange, label, className, dataId }: ColorSelectorProps) {
  return (
    <div data-ds="ColorSelector" role="radiogroup" aria-label={label} data-id={dataId} className={cn('flex flex-wrap items-center gap-1', className)}>
      {colors.map((c) => (
        <ColorSwatch key={c.value} color={c.color} name={c.name} light={c.light} selected={c.value === value} onClick={() => onChange?.(c.value)} dataId={dataId ? `${dataId}-${c.value}` : undefined} />
      ))}
    </div>
  );
}
