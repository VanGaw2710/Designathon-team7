'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconCheckLine, IconChevronDownLine, IconXSmallLine } from '@zen/foundation/icon/icons';

export type ChipSize = 'md' | 'sm' | 'xs';
export type ChipLevel = 'primary' | 'secondary';

/* Nguồn: Chip/Pill › Chip/Normal — Chip/Size · Chip/Spacing (Compact: md 40 · sm 32 · xs 28) */
const SIZE: Record<ChipSize, { box: string; lead: string; photo: string; text: string; icon: number; square: string }> = {
  md: { box: 'h-(--size-zen-chip_md) px-(--spacing-zen-chip-x_md) gap-(--spacing-zen-chip-gap_md) rounded-zen-control_md', lead: 'pl-(--spacing-zen-chip-x-custom_md)', photo: 'pl-(--spacing-zen-chip-x-min_md)', text: 'text-zen-button_md', icon: 20, square: 'w-(--size-zen-chip_md) px-0' },
  sm: { box: 'h-(--size-zen-chip_sm) px-(--spacing-zen-chip-x_sm) gap-(--spacing-zen-chip-gap_sm) rounded-zen-control_sm', lead: 'pl-(--spacing-zen-chip-x-custom_sm)', photo: 'pl-(--spacing-zen-chip-x-min_sm)', text: 'text-zen-button_sm', icon: 16, square: 'w-(--size-zen-chip_sm) px-0' },
  xs: { box: 'h-(--size-zen-chip_xs) px-(--spacing-zen-chip-x_xs) gap-(--spacing-zen-chip-gap_xs) rounded-zen-control_xs', lead: 'pl-(--spacing-zen-chip-x-custom_xs)', photo: 'pl-(--spacing-zen-chip-x-min_xs)', text: 'text-zen-button_xs', icon: 16, square: 'w-(--size-zen-chip_xs) px-0' },
};

const LEVEL: Record<ChipLevel, { off: string; on: string }> = {
  primary: {
    off: 'border-(--zen-border-color-chip-primary) bg-(--zen-bg-color-chip-primary) zen-object-primary hover:border-(--zen-border-color-chip-primary_hover) hover:bg-(--zen-bg-color-chip-primary_hover)',
    on: 'border-transparent bg-(--zen-bg-color-chip-primary_selected) text-(--zen-object-color-chip-primary_selected) hover:bg-(--zen-bg-color-chip-primary_selected_hover)',
  },
  secondary: {
    off: 'border-(--zen-border-color-chip-secondary) bg-(--zen-bg-color-chip-secondary) zen-object-primary hover:border-(--zen-border-color-chip-secondary_hover) hover:bg-(--zen-bg-color-chip-secondary_hover)',
    on: 'border-(--zen-border-color-chip-secondary_selected) bg-(--zen-bg-color-chip-secondary_selected) text-(--zen-object-color-chip-secondary_selected) hover:bg-(--zen-bg-color-chip-secondary_selected_hover)',
  },
};

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  children?: ReactNode;
  selected?: boolean;
  level?: ChipLevel;
  size?: ChipSize;
  /** Theme=Leading-Icon */
  icon?: IconGlyph;
  /** Theme=Leading-Photo — đường dẫn ảnh tròn */
  photo?: string;
  /** Hiện dấu check khi chọn (filter nhiều lựa chọn) */
  showCheck?: boolean;
  /** Phần đuôi: dropdown (chevron) hoặc remove (nút x) */
  trailing?: 'dropdown' | 'remove';
  onRemove?: () => void;
  /** Chip/Number-Only — hình vuông tròn, chỉ 1 số */
  numberOnly?: boolean;
  dataId?: string;
};

/**
 * Chip / Pill — ZEN Kaiz Chip/Pill (Chip/Normal · Chip/Number-Only). Dùng cho filter, lựa chọn nhanh, phân loại.
 * Animation: nền/viền 200ms · nhấn co 0.95 · khi chọn: chip pop (ease-zen-smooth) + dấu check trượt vào · chevron xoay khi hover.
 */
export function Chip({ children, selected = false, level = 'primary', size = 'md', icon, photo, showCheck, trailing, onRemove, numberOnly, className, dataId, type = 'button', ...rest }: ChipProps) {
  const s = SIZE[size];
  const l = LEVEL[level];
  return (
    <button data-ds="Chip"
      type={type}
      aria-pressed={selected}
      data-id={dataId}
      data-selected={selected || undefined}
      className={cn(
        'pressable group/chip inline-flex shrink-0 items-center justify-center border font-zen-semibold whitespace-nowrap',
        'disabled:zen-border-disabled disabled:bg-transparent disabled:zen-object-disabled',
        s.box,
        numberOnly ? s.square : photo ? s.photo : icon || (showCheck && selected) ? s.lead : '',
        selected ? l.on : l.off,
        className,
      )}
      {...rest}
    >
      <span key={String(selected)} className={cn('inline-flex items-center gap-[inherit]', selected && 'animate-zen-pop')}>
        {showCheck && selected && !icon && !photo && <Icon glyph={IconCheckLine} size={s.icon} />}
        {photo && <img src={photo} alt="" className="size-[calc(var(--size-zen-chip_sm)-8px)] rounded-zen-pill object-cover ring-1 ring-(color:--zen-border-color-inverse)" />}
        {icon && <Icon glyph={icon} size={s.icon} />}
        {children != null && <span className={cn(s.text, 'tracking-normal')}>{children}</span>}
      </span>
      {trailing === 'dropdown' && <Icon glyph={IconChevronDownLine} size={s.icon} className="transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/chip:translate-y-0.5" />}
      {trailing === 'remove' && (
        <span
          role="button"
          tabIndex={0}
          aria-label="Bỏ chọn"
          onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onRemove?.(); } }}
          className="-mr-1 inline-flex rounded-zen-pill opacity-70 transition-[opacity,rotate] duration-(--transition-duration-zen-base) ease-zen-smooth hover:rotate-90 hover:opacity-100"
        >
          <Icon glyph={IconXSmallLine} size={s.icon} />
        </span>
      )}
    </button>
  );
}
