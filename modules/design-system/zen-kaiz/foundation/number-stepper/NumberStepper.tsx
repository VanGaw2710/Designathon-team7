'use client';

import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconMinusLine, IconPlusLine } from '@zen/foundation/icon/icons';

export type NumberStepperProps = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** VD 'người', 'hộp', 'kg' */
  unit?: string;
  size?: 'md' | 'sm';
  disabled?: boolean;
  /** Nhãn cho trình đọc màn hình */
  label?: string;
  className?: string;
  dataId?: string;
};

const SIZE = {
  md: { btn: 'sm', text: 'text-zen-body_lg', box: 'gap-1 p-1' },
  sm: { btn: 'xs', text: 'text-zen-body_md', box: 'gap-0.5 p-0.5' },
} as const;

/**
 * Number Stepper — DỰNG. Nút −/+ là IconButton tertiary (tự disable ở min/max).
 * Animation: số đổi → animate-zen-pop (key = value) · nút pressable. Bàn phím trên ô số: ↑ ↓ PageUp PageDown Home End.
 */
export function NumberStepper({ value, onChange, min = 0, max = Number.MAX_SAFE_INTEGER, step = 1, unit, size = 'md', disabled, label = 'Số lượng', className, dataId = 'number-stepper' }: NumberStepperProps) {
  const s = SIZE[size];
  const set = (n: number) => onChange(Math.min(max, Math.max(min, +n.toFixed(6))));
  return (
    <div data-ds="NumberStepper" className={cn('inline-flex items-center rounded-zen-pill border zen-border-neutral_subtle zen-bg-layer-2', s.box, disabled && 'opacity-50', className)} data-id={dataId}>
      <IconButton icon={IconMinusLine} label={`Giảm ${label}`} level="tertiary" size={s.btn} disabled={disabled || value <= min} onClick={() => set(value - step)} dataId={`${dataId}-minus`} />
      <span
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max === Number.MAX_SAFE_INTEGER ? undefined : max}
        aria-valuetext={unit ? `${value} ${unit}` : undefined}
        onKeyDown={(e) => {
          if (disabled) return;
          const map: Record<string, number> = { ArrowUp: value + step, ArrowDown: value - step, PageUp: value + step * 10, PageDown: value - step * 10, Home: min, End: max };
          if (e.key in map && !(e.key === 'End' && max === Number.MAX_SAFE_INTEGER)) {
            e.preventDefault();
            set(map[e.key]);
          }
        }}
        className="flex min-w-12 items-baseline justify-center gap-1 rounded-zen-sm px-1 outline-offset-0"
        data-id={`${dataId}-value`}
      >
        <span key={value} className={cn('animate-zen-pop font-zen-bold zen-object-primary tabular-nums', s.text)}>
          {value.toLocaleString('vi-VN')}
        </span>
        {unit && <span className="text-zen-body_sm zen-object-tertiary">{unit}</span>}
      </span>
      <IconButton icon={IconPlusLine} label={`Tăng ${label}`} level="tertiary" size={s.btn} disabled={disabled || value >= max} onClick={() => set(value + step)} dataId={`${dataId}-plus`} />
    </div>
  );
}
