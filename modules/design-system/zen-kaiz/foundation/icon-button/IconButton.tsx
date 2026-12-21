import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type IconButtonLevel =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'tertiary'
  | 'danger'
  | 'positive'
  | 'danger-subtle'
  | 'positive-subtle'
  /** @deprecated Dùng `danger-subtle` (cùng tên với Button) */
  | 'danger-secondary'
  /** @deprecated Dùng `positive-subtle` (cùng tên với Button) */
  | 'positive-secondary'
  | 'flat'
  | 'flat-accent'
  | 'flat-danger'
  | 'flat-positive';
export type IconButtonSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs' | '2xs';

/* Nguồn: Button › Button/Icon-Main + Button/Icon-Flat */
const LEVEL: Record<IconButtonLevel, string> = {
  primary: 'bg-(--zen-bg-color-button-primary) text-(--zen-object-color-button-primary) hover:bg-(--zen-bg-color-button-primary_hover) active:bg-(--zen-bg-color-button-primary_pressed) disabled:zen-bg-disabled',
  accent: 'bg-(--zen-bg-color-button-accent) text-(--zen-object-color-button-accent) hover:bg-(--zen-bg-color-button-accent_hover) active:bg-(--zen-bg-color-button-accent_pressed) disabled:zen-bg-disabled',
  secondary: 'zen-bg-brand-primary_subtle zen-object-brand-primary hover:zen-bg-brand-primary_subtle_hover active:zen-bg-brand-primary_subtle_pressed disabled:zen-bg-disabled_subtle',
  tertiary: 'bg-(--zen-bg-color-button-tertiary) text-(--zen-object-color-button-tertiary) border border-(--zen-border-color-button-tertiary) shadow-zen-action hover:bg-(--zen-bg-color-button-tertiary_hover) active:bg-(--zen-bg-color-button-tertiary_pressed) disabled:zen-border-disabled disabled:shadow-none',
  danger: 'zen-bg-error zen-object-oncolor hover:zen-bg-error_hover active:zen-bg-error_pressed disabled:zen-bg-disabled',
  positive: 'zen-bg-success zen-object-oncolor hover:zen-bg-success_hover active:zen-bg-success_pressed disabled:zen-bg-disabled',
  'danger-subtle': 'zen-bg-error_subtle zen-object-error_subtle hover:zen-bg-error_subtle_hover active:zen-bg-error_subtle_pressed disabled:zen-bg-disabled_subtle',
  'positive-subtle': 'zen-bg-success_subtle zen-object-success_subtle hover:zen-bg-success_subtle_hover active:zen-bg-success_subtle_pressed disabled:zen-bg-disabled_subtle',
  'danger-secondary': 'zen-bg-error_subtle zen-object-error_subtle hover:zen-bg-error_subtle_hover active:zen-bg-error_subtle_pressed disabled:zen-bg-disabled_subtle',
  'positive-secondary': 'zen-bg-success_subtle zen-object-success_subtle hover:zen-bg-success_subtle_hover active:zen-bg-success_subtle_pressed disabled:zen-bg-disabled_subtle',
  flat: 'zen-bg-neutral_flat zen-object-primary hover:zen-bg-neutral_flat_hover active:zen-bg-neutral_flat_pressed',
  'flat-accent': 'zen-bg-brand-primary_flat zen-object-brand-primary hover:zen-bg-brand-primary_flat_hover active:zen-bg-brand-primary_flat_pressed',
  'flat-danger': 'zen-bg-error_flat zen-object-error_subtle hover:zen-bg-error_flat_hover active:zen-bg-error_flat_pressed',
  'flat-positive': 'zen-bg-success_flat zen-object-success_subtle hover:zen-bg-success_flat_hover active:zen-bg-success_flat_pressed',
};

const SIZE: Record<IconButtonSize, { box: string; icon: number }> = {
  xl: { box: 'size-(--size-zen-button_xl) rounded-zen-control_xl', icon: 24 },
  lg: { box: 'size-(--size-zen-button_lg) rounded-zen-control_lg', icon: 24 },
  md: { box: 'size-(--size-zen-button_md) rounded-zen-control_md', icon: 20 },
  sm: { box: 'size-(--size-zen-button_sm) rounded-zen-control_sm', icon: 16 },
  xs: { box: 'size-(--size-zen-button_xs) rounded-zen-control_xs', icon: 16 },
  '2xs': { box: 'size-(--size-zen-button_2xs) rounded-zen-control_xs', icon: 12 },
};

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconGlyph;
  /** Bắt buộc — nhãn cho screen reader (nút không có chữ) */
  label: string;
  /** Mức nhấn — cùng bộ giá trị với `Button.level` (+ `flat-danger`, `flat-positive`). `danger-secondary` / `positive-secondary` là tên cũ, dùng `-subtle` */
  level?: IconButtonLevel;
  size?: IconButtonSize;
  dataId?: string;
};

/** Icon Button — nút chỉ có icon. Animation: nền 200ms · nhấn co 0.95 · icon xoay nhẹ khi hover (rotate-6). */
export function IconButton({ icon, label, level = 'tertiary', size = 'md', className, dataId, type = 'button', ...rest }: IconButtonProps) {
  const s = SIZE[size];
  return (
    <button data-ds="IconButton"
      type={type}
      aria-label={label}
      title={label}
      data-id={dataId}
      className={cn(
        'pressable group/ib inline-flex shrink-0 items-center justify-center disabled:zen-object-disabled',
        s.box,
        LEVEL[level],
        className,
      )}
      {...rest}
    >
      <Icon glyph={icon} size={s.icon} className="transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/ib:scale-110 group-active/ib:scale-95" />
    </button>
  );
}
