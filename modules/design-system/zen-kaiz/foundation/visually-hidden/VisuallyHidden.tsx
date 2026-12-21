import { createElement, type ElementType, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type VisuallyHiddenProps = {
  children: ReactNode;
  /** Thẻ HTML — mặc định span. Dùng `a` cho skip link, `h2` cho tiêu đề vùng chỉ trình đọc màn hình cần */
  as?: ElementType;
  /** true = hiện ra khi nhận focus bàn phím (skip link "Bỏ qua tới nội dung") */
  focusable?: boolean;
  href?: string;
  id?: string;
  className?: string;
  dataId?: string;
};

/**
 * VisuallyHidden — chữ chỉ dành cho trình đọc màn hình: không chiếm chỗ, không hiện, vẫn được đọc.
 * Dùng cho nhãn của nút chỉ có icon trong rail, tiêu đề vùng, số liệu đọc kèm biểu đồ.
 * focusable = skip link: ẩn tới khi Tab vào thì hiện thành nhãn nổi góc trên trái.
 */
export function VisuallyHidden({ children, as, focusable, href, id, className, dataId }: VisuallyHiddenProps) {
  return createElement(
    as ?? (href ? 'a' : 'span'),
    {
      id,
      href,
      'data-ds': 'VisuallyHidden',
      'data-id': dataId,
      className: cn(
        'sr-only',
        focusable &&
          'focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-zen-md focus:zen-bg-layer-2 focus:px-4 focus:py-2 focus:text-zen-body_md focus:font-zen-medium focus:zen-object-primary focus:shadow-zen-bottom_03 focus:outline-2 focus:outline-(color:--zen-border-color-focus-neutral)',
        className,
      ),
    },
    children,
  );
}
