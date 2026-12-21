import { createElement, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { STACK_GAP as GAP, type StackGap } from '@zen/recipes/structure/stack/Stack';

/** Số cột theo bề rộng KHUNG CHỨA (container query): mặc định 1 cột, ≥ @sm (24rem) 2, ≥ @xl (36rem) đủ số cột */
const COLS: Record<2 | 3 | 4 | 6 | 12, string> = {
  2: 'grid-cols-1 @sm:grid-cols-2',
  3: 'grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3',
  4: 'grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-4',
  6: 'grid-cols-2 @sm:grid-cols-3 @xl:grid-cols-6',
  12: 'grid-cols-4 @sm:grid-cols-6 @xl:grid-cols-12',
};

export type GridProps = {
  children: ReactNode;
  /** Số cột cố định ở khung rộng (tự giảm khi hẹp). Bỏ qua nếu có minItemWidth */
  columns?: 2 | 3 | 4 | 6 | 12;
  /** Tự lấp: mỗi ô rộng tối thiểu (token độ dài, vd "16rem") — số cột tự tính theo khung. Dùng cho lưới thẻ */
  minItemWidth?: string;
  gap?: StackGap;
  as?: ElementType;
  className?: string;
  dataId?: string;
};

/**
 * Grid — lưới 2 chiều co giãn theo khung chứa (không theo viewport), để thẻ trong panel hẹp vẫn đúng.
 * 2 cách: `columns` (bố cục cố định 2/3/4/6/12, ô chiếm nhiều cột bằng GridItem span) hoặc `minItemWidth` (lưới thẻ tự lấp).
 */
export function Grid({ children, columns = 3, minItemWidth, gap = 'md', as = 'div', className, dataId }: GridProps) {
  const style: CSSProperties | undefined = minItemWidth ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))` } : undefined;
  return (
    <div className="@container w-full min-w-0" data-ds="Grid" data-id={dataId}>
      {createElement(as, { className: cn('grid min-w-0', !minItemWidth && COLS[columns], GAP[gap], className), style }, children)}
    </div>
  );
}

const SPAN: Record<'full' | 2 | 3 | 4 | 6, string> = {
  full: 'col-span-full',
  2: '@sm:col-span-2',
  3: '@sm:col-span-2 @xl:col-span-3',
  4: '@sm:col-span-2 @xl:col-span-4',
  6: '@sm:col-span-3 @xl:col-span-6',
};

/** GridItem — ô chiếm nhiều cột trong Grid `columns` (khung hẹp tự co về số cột đang có) */
export function GridItem({ children, span = 'full', className, dataId }: { children: ReactNode; span?: 'full' | 2 | 3 | 4 | 6; className?: string; dataId?: string }) {
  return (
    <div data-id={dataId} className={cn('min-w-0', SPAN[span], className)}>
      {children}
    </div>
  );
}

export type SectionProps = {
  children: ReactNode;
  /** Tiêu đề khối — mặc định h2. Truyền headingLevel để giữ đúng thứ tự trong trang */
  title?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  description?: ReactNode;
  /** Nút / link bên phải tiêu đề ("Xem tất cả", "Thêm") — khung hẹp tự xuống dưới tiêu đề */
  actions?: ReactNode;
  /** id cho neo (#id) — OutlineNav dẫn tới */
  id?: string;
  /** Kẻ đường trên giữa các Section liền nhau */
  divided?: boolean;
  /** Khoảng cách tiêu đề → nội dung */
  gap?: StackGap;
  className?: string;
  dataId?: string;
};

const TITLE: Record<2 | 3 | 4, string> = { 2: 'text-zen-heading_4', 3: 'text-zen-body_lg', 4: 'text-zen-body_md' };

/**
 * Section — khung 1 khối nội dung: slot heading · mô tả · actions · body. Thẻ section có tên (aria-labelledby theo tiêu đề).
 * Chỉ là khung — nền, viền thẻ → Card. Nhóm ô form → FormSection.
 */
export function Section({ children, title, headingLevel = 2, description, actions, id, divided, gap = 'md', className, dataId }: SectionProps) {
  const headId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headId : undefined}
      data-ds="Section"
      data-id={dataId}
      className={cn('@container flex min-w-0 scroll-mt-20 flex-col', GAP[gap], divided && 'zen-border-neutral_pale [&+&]:border-t [&+&]:pt-6', className)}
    >
      {(title || description || actions) && (
        <header className="flex flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between" data-id={dataId ? `${dataId}-header` : undefined}>
          <div className="flex min-w-0 flex-col gap-0.5">
            {title && createElement(`h${headingLevel}`, { id: headId, className: cn(TITLE[headingLevel], 'font-zen-semibold zen-object-primary') }, title)}
            {description && <p className="text-zen-body_sm zen-object-tertiary">{description}</p>}
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2" data-id={dataId ? `${dataId}-actions` : undefined}>
              {actions}
            </div>
          )}
        </header>
      )}
      {children}
    </section>
  );
}
