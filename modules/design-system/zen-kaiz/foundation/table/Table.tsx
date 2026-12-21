import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowNarrowDownLine, IconArrowNarrowUpLine, IconChevronSelectorVerticalLine } from '@zen/foundation/icon/icons';

export type TableDensity = 'compact' | 'default' | 'relaxed';
export type TableAlign = 'start' | 'center' | 'end';
export type SortDirection = 'asc' | 'desc' | 'none';

export type TableProps = {
  children: ReactNode;
  /** Tên bảng — bắt buộc cho a11y. Hiện trên bảng (captionSide="top") hoặc chỉ cho trình đọc màn hình */
  caption: ReactNode;
  captionSide?: 'top' | 'hidden';
  /** compact ≈ 28 · default ≈ 36 · relaxed ≈ 48 (chiều cao hàng chữ Body/Small) */
  density?: TableDensity;
  /** Kẻ nền xen kẽ — chỉ khi bảng nhiều cột số, khó dò hàng */
  striped?: boolean;
  /** Viền + bo góc quanh bảng. Tắt khi bảng nằm trong Card / panel đã có viền */
  bordered?: boolean;
  /** Dính hàng tiêu đề khi khung cuộn dọc (đặt chiều cao khung qua className, vd max-h-96) */
  stickyHeader?: boolean;
  className?: string;
  dataId?: string;
};

const ALIGN: Record<TableAlign, string> = { start: 'text-left', center: 'text-center', end: 'text-right' };
const JUSTIFY: Record<TableAlign, string> = { start: 'justify-start', center: 'justify-center', end: 'justify-end flex-row-reverse' };
/* Padding ô theo density của <table> cha (data-density) — không cần context */
const CELL_PAD =
  'px-3 py-2.5 group-data-[density=compact]/table:py-1.5 group-data-[density=relaxed]/table:py-4 first:pl-4 last:pr-4';

/**
 * Table — bảng dữ liệu tĩnh (Foundation): caption, header, ô, cuộn ngang khi hẹp, dính header, density, kẻ xen kẽ.
 * Sắp xếp / lọc / chọn hàng / phân trang → `DataTable` (Recipe UI) dựng trên bộ này.
 * Khung cuộn có tabIndex + role="region" để cuộn ngang bằng phím.
 */
export function Table({ children, caption, captionSide = 'hidden', density = 'default', striped, bordered = true, stickyHeader, className, dataId = 'table' }: TableProps) {
  return (
    <div
      role="region"
      aria-label={typeof caption === 'string' ? caption : undefined}
      tabIndex={0}
      data-ds="Table"
      data-id={dataId}
      className={cn('w-full min-w-0 overflow-auto zen-bg-layer-2', bordered && 'rounded-zen-md border zen-border-neutral_pale', className)}
    >
      <table data-density={density} data-striped={striped ? 'true' : undefined} data-sticky={stickyHeader ? 'true' : undefined} className="group/table w-full border-separate border-spacing-0 text-zen-body_sm zen-object-secondary">
        <caption className={cn('text-left', captionSide === 'hidden' ? 'sr-only' : 'px-4 pt-3 pb-2 text-zen-body_md font-zen-semibold zen-object-primary')}>{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children, className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead className={cn('group-data-[sticky=true]/table:sticky group-data-[sticky=true]/table:top-0 group-data-[sticky=true]/table:z-10', className)} {...rest}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={cn('[&>tr:last-child>td]:border-b-0', className)} {...rest}>
      {children}
    </tbody>
  );
}

export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
  /** Hàng đang chọn — nền accent nhạt */
  selected?: boolean;
  /** Hàng bấm được (mở chi tiết) — nền hover + con trỏ tay. Nhớ kèm 1 nút / link trong hàng cho người dùng phím */
  interactive?: boolean;
  dataId?: string;
};

export function TableRow({ children, selected, interactive, className, dataId, ...rest }: TableRowProps) {
  return (
    <tr
      aria-selected={selected || undefined}
      data-id={dataId}
      className={cn(
        'transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard group-data-[striped=true]/table:even:zen-bg-neutral_pale',
        interactive && 'cursor-pointer hover:zen-bg-neutral_flat_hover',
        selected && 'zen-bg-brand-primary_subtle group-data-[striped=true]/table:even:zen-bg-brand-primary_subtle hover:zen-bg-brand-primary_subtle_hover',
        className,
      )}
      {...rest}
    >
      {children}
    </tr>
  );
}

export type TableHeaderCellProps = Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  align?: TableAlign;
  /** Có giá trị = cột sắp xếp được: tiêu đề thành nút, icon theo chiều. aria-sort tự gắn */
  sortDirection?: SortDirection;
  onSort?: () => void;
  dataId?: string;
};

export function TableHeaderCell({ children, align = 'start', sortDirection, onSort, className, dataId, scope = 'col', ...rest }: TableHeaderCellProps) {
  const sortable = sortDirection !== undefined;
  const glyph = sortDirection === 'asc' ? IconArrowNarrowUpLine : sortDirection === 'desc' ? IconArrowNarrowDownLine : IconChevronSelectorVerticalLine;
  return (
    <th
      scope={scope}
      aria-sort={sortable ? (sortDirection === 'asc' ? 'ascending' : sortDirection === 'desc' ? 'descending' : 'none') : undefined}
      data-id={dataId}
      className={cn(
        CELL_PAD,
        'border-b zen-border-neutral_pale zen-bg-layer-2_alt text-zen-body_sm font-zen-semibold whitespace-nowrap zen-object-primary',
        ALIGN[align],
        className,
      )}
      {...rest}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'group/sort -mx-1 inline-flex items-center gap-1 rounded-zen-xs px-1 transition-colors duration-(--transition-duration-zen-fast) hover:zen-object-brand-primary',
            JUSTIFY[align],
          )}
        >
          {children}
          <span key={sortDirection} className={cn('inline-flex animate-zen-pop', sortDirection === 'none' ? 'zen-object-placeholder group-hover/sort:zen-object-tertiary' : 'zen-object-brand-primary')}>
            <Icon glyph={glyph} size={16} />
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export type TableCellProps = Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  align?: TableAlign;
  /** Cột số: căn phải + số thẳng cột */
  numeric?: boolean;
  /** Không xuống dòng (tên file, mã) — bảng hẹp sẽ cuộn ngang */
  nowrap?: boolean;
  dataId?: string;
};

export function TableCell({ children, align, numeric, nowrap, className, dataId, ...rest }: TableCellProps) {
  return (
    <td
      data-id={dataId}
      className={cn(CELL_PAD, 'border-b zen-border-neutral_pale align-middle', ALIGN[align ?? (numeric ? 'end' : 'start')], numeric && 'tabular-nums', nowrap && 'whitespace-nowrap', className)}
      {...rest}
    >
      {children}
    </td>
  );
}
