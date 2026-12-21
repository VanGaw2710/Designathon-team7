import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type ButtonLevel =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'tertiary'
  | 'danger'
  | 'danger-subtle'
  | 'positive'
  | 'positive-subtle'
  | 'flat'
  | 'flat-accent';
export type ButtonSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';

/* Map tĩnh — Tailwind không sinh class ghép động. Nguồn: Button › Button/Main + Button/Flat */
const LEVEL: Record<ButtonLevel, string> = {
  primary:
    'bg-(--zen-bg-color-button-primary) text-(--zen-object-color-button-primary) hover:bg-(--zen-bg-color-button-primary_hover) hover:text-(--zen-object-color-button-primary_hover) active:bg-(--zen-bg-color-button-primary_pressed) active:text-(--zen-object-color-button-primary_pressed)',
  accent:
    'bg-(--zen-bg-color-button-accent) text-(--zen-object-color-button-accent) hover:bg-(--zen-bg-color-button-accent_hover) hover:text-(--zen-object-color-button-accent_hover) active:bg-(--zen-bg-color-button-accent_pressed) active:text-(--zen-object-color-button-accent_pressed)',
  secondary:
    'zen-bg-brand-primary_subtle zen-object-brand-primary hover:zen-bg-brand-primary_subtle_hover active:zen-bg-brand-primary_subtle_pressed',
  tertiary:
    'bg-(--zen-bg-color-button-tertiary) text-(--zen-object-color-button-tertiary) border border-(--zen-border-color-button-tertiary) shadow-zen-action hover:bg-(--zen-bg-color-button-tertiary_hover) active:bg-(--zen-bg-color-button-tertiary_pressed)',
  danger: 'zen-bg-error zen-object-oncolor hover:zen-bg-error_hover active:zen-bg-error_pressed',
  'danger-subtle':
    'zen-bg-error_subtle zen-object-error_subtle hover:zen-bg-error_subtle_hover active:zen-bg-error_subtle_pressed',
  positive: 'zen-bg-success zen-object-oncolor hover:zen-bg-success_hover active:zen-bg-success_pressed',
  'positive-subtle':
    'zen-bg-success_subtle zen-object-success_subtle hover:zen-bg-success_subtle_hover active:zen-bg-success_subtle_pressed',
  flat: 'zen-bg-neutral_flat zen-object-primary hover:zen-bg-neutral_flat_hover active:zen-bg-neutral_flat_pressed',
  'flat-accent': 'zen-bg-brand-primary_flat zen-object-brand-primary hover:zen-bg-brand-primary_flat_hover active:zen-bg-brand-primary_flat_pressed',
};

/* Disabled theo nhóm nền: Solid → Solid-Disabled · Subtle → Subtle-Disabled · Tertiary → viền Border/Disabled · Flat → trong suốt */
const DISABLED: Record<ButtonLevel, string> = {
  primary: 'disabled:zen-bg-disabled',
  accent: 'disabled:zen-bg-disabled',
  danger: 'disabled:zen-bg-disabled',
  positive: 'disabled:zen-bg-disabled',
  secondary: 'disabled:zen-bg-disabled_subtle',
  'danger-subtle': 'disabled:zen-bg-disabled_subtle',
  'positive-subtle': 'disabled:zen-bg-disabled_subtle',
  tertiary: 'disabled:zen-bg-disabled_ghost disabled:zen-border-disabled disabled:shadow-none',
  flat: 'disabled:zen-bg-disabled_flat',
  'flat-accent': 'disabled:zen-bg-disabled_flat',
};

const SIZE: Record<ButtonSize, { box: string; text: string; icon: number }> = {
  xl: { box: 'h-(--size-zen-button_xl) px-(--spacing-zen-button-x_xl) gap-(--spacing-zen-button-gap_xl) rounded-zen-control_xl', text: 'text-zen-button_xl px-(--spacing-zen-button-text-x_xl)', icon: 24 },
  lg: { box: 'h-(--size-zen-button_lg) px-(--spacing-zen-button-x_lg) gap-(--spacing-zen-button-gap_lg) rounded-zen-control_lg', text: 'text-zen-button_lg px-(--spacing-zen-button-text-x_lg)', icon: 20 },
  md: { box: 'h-(--size-zen-button_md) px-(--spacing-zen-button-x_md) gap-(--spacing-zen-button-gap_md) rounded-zen-control_md', text: 'text-zen-button_md px-(--spacing-zen-button-text-x_md)', icon: 20 },
  sm: { box: 'h-(--size-zen-button_sm) px-(--spacing-zen-button-x_sm) gap-(--spacing-zen-button-gap_sm) rounded-zen-control_sm', text: 'text-zen-button_sm px-(--spacing-zen-button-text-x_sm)', icon: 16 },
  xs: { box: 'h-(--size-zen-button_xs) px-(--spacing-zen-button-x_xs) gap-(--spacing-zen-button-gap_xs) rounded-zen-control_xs', text: 'text-zen-button_xs px-(--spacing-zen-button-text-x_xs)', icon: 16 },
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  level?: ButtonLevel;
  size?: ButtonSize;
  leadingIcon?: IconGlyph;
  trailingIcon?: IconGlyph;
  /** Trạng thái đang xử lý: hiện spinner, khoá click */
  loading?: boolean;
  /** Kéo full chiều ngang khung chứa */
  block?: boolean;
  children?: ReactNode;
  dataId?: string;
};

/**
 * Button — ZEN Kaiz Button/Main & Button/Flat.
 * Animation: đổi màu nền 300ms ease-zen-standard · nhấn co 0.95, nhả trượt mượt về ease-zen-smooth · focus ring nở offset · spinner xoay khi loading.
 */
export function Button({
  level = 'primary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  loading = false,
  block = false,
  disabled,
  className,
  children,
  dataId,
  type = 'button',
  ...rest
}: ButtonProps) {
  const s = SIZE[size];
  return (
    <button data-ds="Button"
      type={type}
      data-id={dataId}
      data-level={level}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'pressable relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-zen-semibold',
        'disabled:zen-object-disabled',
        s.box,
        LEVEL[level],
        DISABLED[level],
        loading && 'disabled:cursor-progress',
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span aria-hidden className="size-4 animate-zen-spin rounded-zen-pill border-2 border-current border-r-transparent" />
      ) : (
        leadingIcon && <Icon glyph={leadingIcon} size={s.icon} />
      )}
      {children != null && <span className={s.text}>{children}</span>}
      {trailingIcon && !loading && <Icon glyph={trailingIcon} size={s.icon} />}
    </button>
  );
}
