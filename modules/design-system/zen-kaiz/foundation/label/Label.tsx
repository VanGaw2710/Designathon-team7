import type { LabelHTMLAttributes, ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type LabelSize = 'sm' | 'md';

export type LabelProps = Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children'> & {
  children: ReactNode;
  /** Dấu * đỏ — trường bắt buộc */
  required?: boolean;
  /** Chữ "(không bắt buộc)" — dùng khi phần lớn form là bắt buộc. Không bật cùng required */
  optional?: boolean | string;
  /** Mô tả phụ dưới tên trường */
  description?: ReactNode;
  size?: LabelSize;
  disabled?: boolean;
  dataId?: string;
};

const SIZE: Record<LabelSize, string> = { sm: 'text-zen-body_sm', md: 'text-zen-body_md' };

/**
 * Label — tên của 1 trường nhập, gắn với control qua `htmlFor`.
 * required = dấu * đỏ · optional = chữ mờ "(không bắt buộc)" · description = dòng mô tả phụ.
 */
export function Label({ children, required, optional, description, size = 'sm', disabled, className, dataId, ...rest }: LabelProps) {
  return (
    <span data-ds="Label" data-id={dataId} className={cn('flex min-w-0 flex-col gap-0.5', className)}>
      <label
        className={cn('font-zen-medium', SIZE[size], disabled ? 'cursor-not-allowed zen-object-disabled' : 'zen-object-primary')}
        {...rest}
      >
        {children}
        {required && (
          <span aria-hidden className="ml-0.5 zen-object-error_subtle">
            *
          </span>
        )}
        {required && <span className="sr-only"> (bắt buộc)</span>}
        {optional && !required && (
          <span className="ml-1 font-normal zen-object-tertiary">{typeof optional === 'string' ? optional : '(không bắt buộc)'}</span>
        )}
      </label>
      {description && <span className="text-zen-body_sm zen-object-tertiary">{description}</span>}
    </span>
  );
}
