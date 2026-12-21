'use client';

import { useId, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconAlertCircleSolid } from '@zen/foundation/icon/icons';

export type FieldsetProps = {
  children: ReactNode;
  /** Tên nhóm — trình đọc màn hình đọc kèm mỗi ô bên trong */
  legend: ReactNode;
  /** Mô tả cấp nhóm (vd "Chọn ít nhất 1 kênh") */
  description?: ReactNode;
  /** Lỗi cấp nhóm — lỗi của cả nhóm chứ không của 1 ô (vd chưa chọn kênh nào) */
  error?: ReactNode;
  required?: boolean;
  /** Khoá mọi control bên trong (native fieldset disabled) */
  disabled?: boolean;
  /** vertical = mỗi ô 1 dòng · horizontal = xếp ngang, tràn thì xuống dòng */
  direction?: 'vertical' | 'horizontal';
  /** Ẩn legend khỏi mắt (vẫn đọc) — khi tiêu đề nhóm đã hiện ở chỗ khác */
  hideLegend?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * Fieldset — nhóm các control cùng 1 câu hỏi (nhóm Radio, nhóm Checkbox, cặp ô ngày bắt đầu – kết thúc)
 * dưới 1 legend, kèm mô tả và lỗi ở cấp nhóm. Chia form dài thành phần → FormSection.
 */
export function Fieldset({ children, legend, description, error, required, disabled, direction = 'vertical', hideLegend, className, dataId }: FieldsetProps) {
  const uid = useId();
  const descId = description ? `${uid}-desc` : undefined;
  const errId = error ? `${uid}-err` : undefined;
  return (
    <fieldset
      disabled={disabled}
      aria-describedby={[descId, errId].filter(Boolean).join(' ') || undefined}
      aria-invalid={!!error || undefined}
      data-ds="Fieldset"
      data-id={dataId}
      className={cn('flex min-w-0 flex-col gap-3', disabled && 'cursor-not-allowed', className)}
    >
      <div className={cn('flex flex-col gap-0.5', hideLegend && 'sr-only')}>
        <legend className={cn('float-left w-full text-zen-body_md font-zen-medium', disabled ? 'zen-object-disabled' : 'zen-object-primary')}>
          {legend}
          {required && (
            <span aria-hidden className="ml-0.5 zen-object-error_subtle">
              *
            </span>
          )}
          {required && <span className="sr-only"> (bắt buộc)</span>}
        </legend>
        {description && (
          <p id={descId} className="clear-both text-zen-body_sm zen-object-tertiary">
            {description}
          </p>
        )}
      </div>
      <div className={cn('clear-both flex', direction === 'vertical' ? 'flex-col gap-3' : 'flex-wrap items-center gap-x-6 gap-y-3')}>{children}</div>
      {error && (
        <p id={errId} key={String(error)} className="flex animate-zen-slide-down items-start gap-1 text-zen-body_sm zen-object-error_subtle [animation-duration:var(--transition-duration-zen-base)]">
          <Icon glyph={IconAlertCircleSolid} size={16} className="mt-px" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
