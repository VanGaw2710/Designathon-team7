'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Button } from '@zen/foundation/button/Button';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { TextField } from '@zen/foundation/input/Input';
import { Pagination } from '@zen/foundation/pagination/Pagination';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  type SortDirection,
  type TableAlign,
  type TableDensity,
} from '@zen/foundation/table/Table';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { IconAlertCircleLine, IconRefreshCw01Line, IconSearchMdLine } from '@zen/foundation/icon/icons';

type Primitive = string | number | Date | null | undefined;

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  /** Nội dung ô. Mặc định = value(row) dạng chữ */
  cell?: (row: T) => ReactNode;
  /** Giá trị để sắp xếp + lọc. Mặc định row[key] */
  value?: (row: T) => Primitive;
  sortable?: boolean;
  /** Ô tìm có lọc theo cột này không. Mặc định true */
  searchable?: boolean;
  align?: TableAlign;
  numeric?: boolean;
  nowrap?: boolean;
  /** Bề rộng cột — class token, vd "w-32" */
  className?: string;
};

export type DataTableSort = { key: string; direction: Exclude<SortDirection, 'none'> };

export type DataTableProps<T> = {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  /** Tên bảng cho trình đọc màn hình (và tiêu đề nếu showCaption) */
  caption: string;
  showCaption?: boolean;
  density?: TableDensity;
  striped?: boolean;
  stickyHeader?: boolean;
  /** Class cho khung cuộn của bảng — đặt chiều cao khi stickyHeader, vd "max-h-96" */
  tableClassName?: string;

  /** Ô tìm lọc nhanh trên các cột searchable (bỏ dấu). Chuỗi = placeholder */
  search?: boolean | string;
  /** Bộ lọc thêm bên phải ô tìm (Select, Chip…) — cha tự lọc rows */
  toolbar?: ReactNode;

  /** Cột ô chọn đầu hàng */
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Nút thao tác hàng loạt — hiện trên thanh chọn khi có hàng được chọn */
  bulkActions?: (ids: string[]) => ReactNode;

  defaultSort?: DataTableSort;
  /** Có = phân trang (Pagination inline). Không = hiện hết */
  pageSize?: number;
  pageSizeOptions?: number[];

  /** Bấm hàng (mở chi tiết). Hàng có nền hover */
  onRowClick?: (row: T) => void;
  /** Hàng đang mở chi tiết — nền chọn */
  activeRowId?: string;

  loading?: boolean;
  /** Lỗi tải — thay thân bảng bằng thông báo + nút thử lại */
  error?: ReactNode;
  onRetry?: () => void;
  /** Không có dữ liệu (khác với lọc không ra kết quả — cái đó component tự lo) */
  empty?: ReactNode;
  className?: string;
  dataId?: string;
};

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function cmp(a: Primitive, b: Primitive) {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1; /* rỗng luôn xuống cuối */
  if (b == null || b === '') return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'vi', { numeric: true, sensitivity: 'base' });
}

/**
 * Data Table — bảng có thao tác (Recipe UI trên Table Foundation): tìm lọc, sắp xếp, chọn hàng + thao tác hàng loạt,
 * phân trang, đang tải (skeleton), lỗi + thử lại, rỗng, lọc không ra kết quả. Sắp xếp / lọc / trang tự giữ state.
 * Đổi tìm hoặc sắp xếp → về trang 1. Chọn tất cả = mọi hàng đang khớp bộ lọc (mọi trang).
 */
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  caption,
  showCaption,
  density = 'default',
  striped,
  stickyHeader,
  tableClassName,
  search,
  toolbar,
  selectable,
  selected,
  onSelectedChange,
  bulkActions,
  defaultSort,
  pageSize: pageSizeProp,
  pageSizeOptions = [10, 20, 50],
  onRowClick,
  activeRowId,
  loading,
  error,
  onRetry,
  empty,
  className,
  dataId = 'data-table',
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<DataTableSort | undefined>(defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeProp);
  const [innerSel, setInnerSel] = useState<string[]>([]);
  const sel = selected ?? innerSel;
  const setSel = (ids: string[]) => (onSelectedChange ? onSelectedChange(ids) : setInnerSel(ids));

  const valueOf = (col: DataTableColumn<T>, row: T): Primitive => (col.value ? col.value(row) : ((row as Record<string, unknown>)[col.key] as Primitive));

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    let out = q
      ? rows.filter((r) => columns.some((c) => c.searchable !== false && fold(String(valueOf(c, r) ?? '')).includes(q)))
      : rows;
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col) out = [...out].sort((a, b) => cmp(valueOf(col, a), valueOf(col, b)) * (sort.direction === 'asc' ? 1 : -1));
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, query, sort]);

  const pages = pageSize ? Math.max(1, Math.ceil(filtered.length / pageSize)) : 1;
  useEffect(() => setPage(1), [query, sort, pageSize]);
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  const visible = pageSize ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;

  const filteredIds = filtered.map(getRowId);
  const selCount = filteredIds.filter((id) => sel.includes(id)).length;
  const allChecked = filteredIds.length > 0 && selCount === filteredIds.length;
  const toggleAll = () => setSel(allChecked ? sel.filter((id) => !filteredIds.includes(id)) : [...new Set([...sel, ...filteredIds])]);
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);

  const cycleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, direction: 'asc' } : s.direction === 'asc' ? { key, direction: 'desc' } : undefined));

  const colCount = columns.length + (selectable ? 1 : 0);
  const fullRow = (node: ReactNode, id: string) => (
    <TableRow dataId={`${dataId}-${id}`}>
      <TableCell colSpan={colCount} className="py-6">
        {node}
      </TableCell>
    </TableRow>
  );

  let body: ReactNode;
  if (error) {
    body = fullRow(
      <EmptyState
        size="sm"
        icon={IconAlertCircleLine}
        title="Không tải được dữ liệu"
        description={error}
        actions={onRetry && <Button size="sm" level="tertiary" leadingIcon={IconRefreshCw01Line} onClick={onRetry} dataId={`${dataId}-retry`}>Thử lại</Button>}
      />,
      'error',
    );
  } else if (loading) {
    body = Array.from({ length: Math.min(pageSize ?? 5, 8) }, (_, i) => (
      <TableRow key={i}>
        {selectable && (
          <TableCell className="w-10">
            <Skeleton shape="square" size="2xs" />
          </TableCell>
        )}
        {columns.map((c) => (
          <TableCell key={c.key}>
            <Skeleton size="sm" className={cn(c.numeric ? 'ml-auto w-16' : 'w-3/4')} />
          </TableCell>
        ))}
      </TableRow>
    ));
  } else if (rows.length === 0) {
    body = fullRow(empty ?? <EmptyState size="sm" title="Chưa có dữ liệu" />, 'empty');
  } else if (filtered.length === 0) {
    body = fullRow(
      <EmptyState
        size="sm"
        icon={IconSearchMdLine}
        title={`Không có kết quả cho "${query}"`}
        description="Thử từ khoá khác hoặc bỏ bớt bộ lọc."
        actions={<Button size="sm" level="tertiary" onClick={() => setQuery('')} dataId={`${dataId}-clear-search`}>Xoá từ khoá</Button>}
      />,
      'no-result',
    );
  } else {
    body = visible.map((row) => {
      const id = getRowId(row);
      const isSel = sel.includes(id);
      return (
        <TableRow
          key={id}
          selected={isSel || id === activeRowId}
          interactive={!!onRowClick}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          dataId={`${dataId}-row-${id}`}
        >
          {selectable && (
            <TableCell className="w-10" onClick={(e) => e.stopPropagation()}>
              <Checkbox checked={isSel} onChange={() => toggle(id)} aria-label={`Chọn hàng ${id}`} dataId={`${dataId}-check-${id}`} />
            </TableCell>
          )}
          {columns.map((c) => (
            <TableCell key={c.key} align={c.align} numeric={c.numeric} nowrap={c.nowrap} className={c.className}>
              {c.cell ? c.cell(row) : String(valueOf(c, row) ?? '')}
            </TableCell>
          ))}
        </TableRow>
      );
    });
  }

  const hasBar = search || toolbar || (selectable && sel.length > 0);

  return (
    <div data-ds="DataTable" data-id={dataId} className={cn('flex w-full min-w-0 flex-col gap-3', className)}>
      {hasBar && (
        <div className="flex min-h-10 flex-wrap items-center gap-2" data-id={`${dataId}-toolbar`}>
          {selectable && sel.length > 0 ? (
            <div className="flex flex-1 animate-zen-fade-in flex-wrap items-center gap-2 rounded-zen-md zen-bg-brand-primary_subtle py-1 pr-1 pl-4" role="status" data-id={`${dataId}-bulk`}>
              <span className="flex-1 text-zen-body_sm font-zen-medium zen-object-brand-primary_strong tabular-nums">{sel.length} hàng đã chọn</span>
              {bulkActions?.(sel)}
              <Button size="sm" level="flat" onClick={() => setSel([])} dataId={`${dataId}-unselect`}>
                Bỏ chọn
              </Button>
            </div>
          ) : (
            <>
              {search && (
                <TextField
                  size="sm"
                  type="search"
                  leadingIcon={IconSearchMdLine}
                  placeholder={typeof search === 'string' ? search : 'Tìm trong bảng'}
                  aria-label={`Tìm trong ${caption}`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  clearable
                  onClear={() => setQuery('')}
                  className="w-full max-w-xs"
                  dataId={`${dataId}-search`}
                />
              )}
              {toolbar && <div className="ml-auto flex flex-wrap items-center gap-2">{toolbar}</div>}
            </>
          )}
        </div>
      )}

      <Table caption={caption} captionSide={showCaption ? 'top' : 'hidden'} density={density} striped={striped} stickyHeader={stickyHeader} dataId={`${dataId}-table`} className={tableClassName}>
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHeaderCell className="w-10">
                <Checkbox
                  checked={allChecked}
                  indeterminate={selCount > 0 && !allChecked}
                  disabled={loading || !!error || filtered.length === 0}
                  onChange={toggleAll}
                  aria-label="Chọn tất cả hàng đang hiện"
                  dataId={`${dataId}-check-all`}
                />
              </TableHeaderCell>
            )}
            {columns.map((c) => (
              <TableHeaderCell
                key={c.key}
                align={c.align ?? (c.numeric ? 'end' : 'start')}
                sortDirection={c.sortable ? (sort?.key === c.key ? sort.direction : 'none') : undefined}
                onSort={() => cycleSort(c.key)}
                className={c.className}
                dataId={`${dataId}-col-${c.key}`}
              >
                {c.header}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody aria-busy={loading || undefined}>{body}</TableBody>
      </Table>

      {pageSize && !loading && !error && filtered.length > 0 && (
        <Pagination
          variant="inline"
          page={page}
          total={pages}
          onChange={setPage}
          pageSize={pageSize}
          totalItems={filtered.length}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={setPageSize}
          className="self-end"
          dataId={`${dataId}-pagination`}
        />
      )}
    </div>
  );
}
