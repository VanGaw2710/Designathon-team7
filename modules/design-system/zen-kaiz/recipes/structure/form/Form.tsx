'use client';

import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconAlertCircleSolid } from '@zen/foundation/icon/icons';

export type FormErrorItem = { /** id của ô nhập (htmlFor) — bấm lỗi thì focus ô đó */ fieldId: string; message: ReactNode };

export type FormProps = {
  children: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Vùng nút cuối form — thường FormActions */
  actions?: ReactNode;
  /** Tóm tắt lỗi đầu form sau khi gửi — mỗi dòng bấm được để nhảy tới ô. Đổi từ rỗng sang có → tự focus khối tóm tắt */
  errors?: FormErrorItem[];
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** Tắt kiểm tra mặc định của trình duyệt (dùng error của Field) — mặc định true */
  noValidate?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * Form — khung biểu mẫu: tiêu đề · mô tả · tóm tắt lỗi · các FormSection · vùng nút.
 * Ô nhập dùng TextField / SelectField / TextArea / Combobox (đã có Label + help + lỗi). Form chỉ lo bố cục + luồng lỗi.
 * preventDefault sẵn khi submit. Tóm tắt lỗi animate-zen-slide-down.
 */
export function Form({ children, title, description, actions, errors = [], onSubmit, noValidate = true, className, dataId = 'form' }: FormProps) {
  const summaryRef = useRef<HTMLDivElement>(null);
  const had = useRef(false);
  useEffect(() => {
    if (errors.length && !had.current) summaryRef.current?.focus();
    had.current = errors.length > 0;
  }, [errors.length]);

  return (
    <form
      noValidate={noValidate}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(e);
      }}
      data-ds="Form"
      data-id={dataId}
      className={cn('@container flex w-full min-w-0 flex-col gap-6', className)}
    >
      {(title || description) && (
        <header className="flex flex-col gap-1">
          {title && <h2 className="text-zen-heading_4 font-zen-semibold zen-object-primary">{title}</h2>}
          {description && <p className="text-zen-body_md zen-object-tertiary">{description}</p>}
        </header>
      )}
      {errors.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="flex animate-zen-slide-down flex-col gap-2 rounded-zen-md border zen-border-error_subtle zen-bg-error_flat p-4 outline-none focus-visible:ring-2 focus-visible:ring-(color:--zen-border-color-error)"
          data-id={`${dataId}-errors`}
        >
          <p className="flex items-center gap-2 text-zen-body_md font-zen-semibold zen-object-error_strong">
            <Icon glyph={IconAlertCircleSolid} size={20} />
            Còn {errors.length} chỗ cần sửa
          </p>
          <ul className="flex flex-col gap-1 pl-7">
            {errors.map((e) => (
              <li key={e.fieldId}>
                <a
                  href={`#${e.fieldId}`}
                  onClick={(ev) => {
                    ev.preventDefault();
                    const el = document.getElementById(e.fieldId);
                    el?.focus();
                    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                  }}
                  className="text-zen-body_sm zen-object-error underline underline-offset-2 hover:zen-object-error_strong"
                >
                  {e.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {children}
      {actions}
    </form>
  );
}

export type FormSectionProps = {
  children: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** 2 = chia 2 cột khi khung form ≥ 36rem (container query), hẹp hơn tự về 1 cột. Ô cần cả hàng → bọc FormFull */
  columns?: 1 | 2;
  className?: string;
  dataId?: string;
};

/** FormSection — nhóm ô cùng chủ đề (fieldset + legend). Section sau có đường kẻ trên. */
export function FormSection({ children, title, description, columns = 1, className, dataId }: FormSectionProps) {
  return (
    <fieldset data-id={dataId} className={cn('flex min-w-0 flex-col gap-4 zen-border-neutral_pale [&+&]:border-t [&+&]:pt-6', className)}>
      {(title || description) && (
        <div className="flex flex-col gap-0.5">
          {title && <legend className="float-left w-full text-zen-body_lg font-zen-semibold zen-object-primary">{title}</legend>}
          {description && <p className="clear-both text-zen-body_sm zen-object-tertiary">{description}</p>}
        </div>
      )}
      <div className={cn('clear-both grid grid-cols-1 gap-4', columns === 2 && '@xl:grid-cols-2')}>{children}</div>
    </fieldset>
  );
}

/** FormFull — 1 ô chiếm cả hàng trong FormSection 2 cột (ghi chú, địa chỉ) */
export function FormFull({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('col-span-full min-w-0', className)}>{children}</div>;
}

export type FormActionsProps = {
  children: ReactNode;
  /** end = nút chính sát phải (mặc định) · start · between = trái 1 nút phụ, phải nút chính */
  align?: 'start' | 'end' | 'between';
  /** Dính đáy khung cuộn (form dài trong Drawer / panel) */
  sticky?: boolean;
  className?: string;
  dataId?: string;
};

/** FormActions — hàng nút cuối form. Khung hẹp (< 24rem) nút xếp dọc full-width, nút chính lên trên. */
export function FormActions({ children, align = 'end', sticky, className, dataId }: FormActionsProps) {
  return (
    <div
      data-id={dataId}
      className={cn(
        'flex flex-col-reverse gap-2 border-t zen-border-neutral_pale pt-4 @sm:flex-row @sm:items-center [&>*]:w-full @sm:[&>*]:w-auto',
        align === 'end' && '@sm:justify-end',
        align === 'between' && '@sm:justify-between',
        sticky && 'sticky bottom-0 z-10 zen-bg-layer-2 pb-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
