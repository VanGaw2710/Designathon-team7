'use client';

import { createContext, useContext, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

type GroupCtx = { name: string; value?: string; onChange?: (v: string) => void; disabled?: boolean };
const RadioCtx = createContext<GroupCtx | null>(null);

export type RadioGroupProps = {
  /** Giá trị đang chọn (controlled) */
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
  label?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  dataId?: string;
};

/** RadioGroup — gom Radio cùng `name`, điều khiển giá trị chọn. role=radiogroup, phím mũi tên do trình duyệt xử lý. */
export function RadioGroup({ value, onChange, name, label, orientation = 'vertical', disabled, children, className, dataId }: RadioGroupProps) {
  const auto = useId();
  return (
    <RadioCtx.Provider value={{ name: name ?? auto, value, onChange, disabled }}>
      <div data-ds="RadioGroup" role="radiogroup" aria-label={typeof label === 'string' ? label : undefined} data-id={dataId} className={cn('flex flex-col gap-3', className)}>
        {label && <span className="text-zen-body_sm font-zen-medium zen-object-secondary">{label}</span>}
        <div className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6')}>{children}</div>
      </div>
    </RadioCtx.Provider>
  );
}

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  label?: ReactNode;
  caption?: ReactNode;
  /** Vị trí nhãn so với nút tròn (Figma Radio-Side): end = nút trước, chữ sau · start = chữ trước, nút cuối hàng. Cùng prop với Checkbox, Toggle */
  labelPosition?: 'start' | 'end';
  /** @deprecated Dùng `labelPosition` (`left` → `end`, `right` → `start`) — sẽ gỡ ở bản sau */
  side?: 'left' | 'right';
  bold?: boolean;
  value: string;
  dataId?: string;
};

/**
 * Radio — ZEN Kaiz Radio Button (Radio-Mark + Radio-Button).
 * Mark tròn 16 (Compact) / 20, chọn = Radio-Button/Background/Selected + chấm Icon-Radio.
 * Animation: chấm giữa pop (scale 0 → 1, ease-zen-smooth 300ms) · nền đổi 200ms · halo hover 32px.
 */
export function Radio({ label, caption, labelPosition = 'end', side: legacySide, bold, className, dataId, value, disabled, ...rest }: RadioProps) {
  const g = useContext(RadioCtx);
  const isDisabled = disabled ?? g?.disabled;
  const groupProps = g
    ? { name: g.name, checked: g.value === undefined ? undefined : g.value === value, onChange: () => g.onChange?.(value) }
    : {};
  return (
    <label data-ds="Radio"
      data-id={dataId}
      className={cn(
        'group/rd inline-flex cursor-pointer gap-(--spacing-zen-radio-button-gap_md) has-[:disabled]:cursor-not-allowed',
        (legacySide ? legacySide === 'right' : labelPosition === 'start') && 'flex-row-reverse justify-between',
        className,
      )}
    >
      <span className="relative inline-flex shrink-0 items-center justify-center py-0.5">
        <span aria-hidden className="absolute size-8 scale-50 rounded-zen-pill zen-bg-neutral_flat_hover opacity-0 transition-all duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/rd:scale-100 group-hover/rd:opacity-100 group-has-[:disabled]/rd:hidden" />
        <input
          type="radio"
          value={value}
          disabled={isDisabled}
          className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...groupProps}
          {...rest}
        />
        <span
          aria-hidden
          className={cn(
            'relative inline-flex size-(--size-zen-radio-button_md) items-center justify-center rounded-zen-pill border transition-[background-color,border-color] duration-(--transition-duration-zen-fast) ease-zen-standard',
            'border-(--zen-border-color-radio-button) bg-(--zen-bg-color-radio-button) group-hover/rd:border-(--zen-border-color-radio-button_hover) group-hover/rd:bg-(--zen-bg-color-radio-button_hover)',
            'peer-checked:border-transparent peer-checked:bg-(--zen-bg-color-radio-button_selected) group-hover/rd:peer-checked:bg-(--zen-bg-color-radio-button_selected_hover)',
            'peer-disabled:zen-border-disabled peer-disabled:zen-bg-disabled peer-disabled:peer-checked:zen-bg-disabled-neutral',
            'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--focus-ring)',
            'peer-checked:[&>span]:scale-100',
          )}
        >
          <span className="size-1/3 scale-0 rounded-zen-pill bg-(--zen-object-color-radio-button_radio) transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth" />
        </span>
      </span>
      {(label || caption) && (
        <span className="flex min-w-0 flex-col gap-0.5">
          {label && (
            <span className={cn('text-zen-body_md zen-object-primary group-has-[:disabled]/rd:zen-object-disabled', bold ? 'font-zen-semibold' : 'font-zen-regular')}>{label}</span>
          )}
          {caption && <span className="text-zen-body_sm zen-object-tertiary group-has-[:disabled]/rd:zen-object-disabled">{caption}</span>}
        </span>
      )}
    </label>
  );
}
