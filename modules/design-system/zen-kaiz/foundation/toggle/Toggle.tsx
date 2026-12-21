'use client';

import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ToggleSize = 'sm' | 'md' | 'lg';

/* Nguồn: Toggle › Toggle-Button. Track = 2×dot + pad 2·2; dot = Toggle/Item/Size (12/16/20 Compact) */
const SIZE: Record<ToggleSize, { track: string; dot: string; on: string }> = {
  sm: { track: 'h-[calc(var(--zen-size-toggle-item_sm)+4px)] w-[calc(var(--zen-size-toggle-item_sm)*2+4px)]', dot: 'size-(--zen-size-toggle-item_sm)', on: 'peer-checked:[&>span]:translate-x-(--zen-size-toggle-item_sm)' },
  md: { track: 'h-[calc(var(--zen-size-toggle-item_md)+4px)] w-[calc(var(--zen-size-toggle-item_md)*2+4px)]', dot: 'size-(--zen-size-toggle-item_md)', on: 'peer-checked:[&>span]:translate-x-(--zen-size-toggle-item_md)' },
  lg: { track: 'h-[calc(var(--zen-size-toggle-item_lg)+4px)] w-[calc(var(--zen-size-toggle-item_lg)*2+4px)]', dot: 'size-(--zen-size-toggle-item_lg)', on: 'peer-checked:[&>span]:translate-x-(--zen-size-toggle-item_lg)' },
};

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  size?: ToggleSize;
  label?: ReactNode;
  caption?: ReactNode;
  /** Vị trí nhãn so với công tắc: start = chữ trước, công tắc bên phải (Figma Text-First, cài đặt) · end = công tắc trước (Toggle-First). Cùng prop với Checkbox, Radio */
  labelPosition?: 'start' | 'end';
  /** @deprecated Dùng `labelPosition` (`text-first` → `start`, `toggle-first` → `end`) — sẽ gỡ ở bản sau */
  theme?: 'text-first' | 'toggle-first';
  bold?: boolean;
  dataId?: string;
};

/**
 * Toggle — ZEN Kaiz Toggle (Toggle-Button + Toggle có nội dung). role="switch".
 * Animation: knob trượt 450ms ease-zen-smooth · knob giãn ngang khi nhấn giữ · track đổi màu 300ms.
 */
export function Toggle({ size = 'md', label, caption, labelPosition = 'start', theme: legacyTheme, bold, className, dataId, id, ...rest }: ToggleProps) {
  const auto = useId();
  const s = SIZE[size];
  const sw = (
    <span className="relative inline-flex shrink-0">
      <input id={id ?? auto} type="checkbox" role="switch" className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" data-id={dataId ? `${dataId}-input` : undefined} {...rest} />
      <span
        aria-hidden
        className={cn(
          'inline-flex items-center rounded-zen-pill p-0.5 transition-colors duration-(--transition-duration-zen-base) ease-zen-standard',
          s.track,
          s.on,
          'bg-(--zen-bg-color-toggle-bar) hover:bg-(--zen-bg-color-toggle-bar_hover) peer-hover:bg-(--zen-bg-color-toggle-bar_hover)',
          'peer-checked:bg-(--zen-bg-color-toggle-bar_selected) peer-checked:peer-hover:bg-(--zen-bg-color-toggle-bar_selected)',
          'peer-disabled:bg-(--zen-bg-color-toggle-bar_disabled) peer-disabled:peer-checked:bg-(--zen-bg-color-toggle-bar_selected_disabled)',
          'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--focus-ring)',
          'peer-checked:[&>span]:bg-(--zen-bg-color-toggle-dot_selected) peer-disabled:[&>span]:bg-(--zen-bg-color-toggle-dot_disabled) peer-disabled:[&>span]:shadow-none peer-disabled:peer-checked:[&>span]:bg-(--zen-bg-color-toggle-dot_selected_disabled)',
          'peer-active:[&>span]:scale-x-110',
        )}
      >
        <span className={cn('rounded-zen-pill bg-(--zen-bg-color-toggle-dot) shadow-zen-action ring-[0.5px] ring-(color:--zen-border-color-neutral_pale) transition-[translate,scale,background-color] duration-(--transition-duration-zen-slow) ease-zen-smooth', s.dot)} />
      </span>
    </span>
  );
  if (!label && !caption) return <span data-ds="Toggle" className={className} data-id={dataId}>{sw}</span>;
  return (
    <label data-ds="Toggle"
      htmlFor={id ?? auto}
      data-id={dataId}
      className={cn('group/tg flex cursor-pointer items-center gap-4 has-[:disabled]:cursor-not-allowed', (legacyTheme ? legacyTheme === 'text-first' : labelPosition === 'start') ? 'flex-row-reverse justify-between' : '', className)}
    >
      {sw}
      <span className="flex min-w-0 flex-col gap-0.5">
        {label && <span className={cn('text-zen-body_md zen-object-primary group-has-[:disabled]/tg:zen-object-disabled', bold ? 'font-zen-semibold' : 'font-zen-regular')}>{label}</span>}
        {caption && <span className="text-zen-body_sm zen-object-tertiary group-has-[:disabled]/tg:zen-object-disabled">{caption}</span>}
      </span>
    </label>
  );
}
