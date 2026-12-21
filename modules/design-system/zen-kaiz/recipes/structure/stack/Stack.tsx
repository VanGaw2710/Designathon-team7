import { Children, createElement, Fragment, isValidElement, type ElementType, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type StackGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

/** Khoảng cách semantic → thang 4px: none 0 · xs 4 · sm 8 · md 16 · lg 24 · xl 32 */
export const STACK_GAP: Record<StackGap, string> = { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-8' };
const ALIGN: Record<StackAlign, string> = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline' };
const JUSTIFY: Record<StackJustify, string> = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' };

export type StackProps = {
  children: ReactNode;
  /** vertical = dọc (mặc định) · horizontal = ngang */
  direction?: 'vertical' | 'horizontal';
  gap?: StackGap;
  /** Mặc định: dọc = stretch · ngang = center */
  align?: StackAlign;
  justify?: StackJustify;
  /** Ngang: tràn thì xuống dòng (nhóm tag, nhóm nút) */
  wrap?: boolean;
  /** Đường kẻ mảnh giữa các con */
  divider?: boolean;
  /** Thẻ HTML — ul / ol khi là danh sách (con nên là li) */
  as?: ElementType;
  className?: string;
  dataId?: string;
};

/**
 * Stack — xếp con theo 1 trục với khoảng cách chuẩn. Thay cho `flex flex-col gap-*` viết tay để AI chọn đúng khoảng cách.
 * Cần lưới 2 chiều → Grid · khối có tiêu đề + nút → Section.
 */
export function Stack({ children, direction = 'vertical', gap = 'md', align, justify, wrap, divider, as = 'div', className, dataId }: StackProps) {
  const vertical = direction === 'vertical';
  const items = Children.toArray(children);
  return createElement(
    as,
    {
      'data-ds': 'Stack',
      'data-id': dataId,
      className: cn(
        'flex min-w-0',
        vertical ? 'flex-col' : 'flex-row',
        STACK_GAP[gap],
        ALIGN[align ?? (vertical ? 'stretch' : 'center')],
        justify && JUSTIFY[justify],
        wrap && !vertical && 'flex-wrap',
        className,
      ),
    },
    divider
      ? items.map((c, i) => (
          <Fragment key={isValidElement(c) && c.key != null ? c.key : i}>
            {i > 0 && <span role="presentation" className={cn('shrink-0 self-stretch bg-(color:--zen-border-color-neutral_pale)', vertical ? 'h-px' : 'w-px')} />}
            {c}
          </Fragment>
        ))
      : items,
  );
}
