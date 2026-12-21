'use client';

import { Fragment, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import { ListItem } from '@zen/recipes/structure/list-item/ListItem';
import { IconCheckCircleSolid } from '@zen/foundation/icon/icons';

export type ListRow = {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Slot đầu — Avatar, DockIcon, Icon */
  leading?: ReactNode;
  /** Slot cuối — giá, Badge, chevron. Khi chọn, dấu check thêm vào cuối */
  trailing?: ReactNode;
  disabled?: boolean;
  /** Tên nhóm — các hàng cùng nhóm đứng liền nhau dưới 1 tiêu đề nhóm (theo thứ tự xuất hiện) */
  group?: string;
};

type Base = {
  items: ListRow[];
  /** Kẻ đường mảnh giữa các hàng */
  divided?: boolean;
  /** Đang tải: hiện số hàng skeleton này thay cho items */
  loading?: number | false;
  /** Nội dung khi không có hàng nào (thường là EmptyState size="sm"). Mặc định 1 dòng chữ */
  empty?: ReactNode;
  /** Tên danh sách cho trình đọc màn hình */
  label: string;
  className?: string;
  dataId?: string;
};

export type ListProps = Base &
  (
    | { selection?: 'none'; value?: never; onValueChange?: never; onItemClick?: (id: string) => void }
    | { selection: 'single'; value?: string; onValueChange?: (id: string) => void; onItemClick?: never }
    | { selection: 'multiple'; value?: string[]; onValueChange?: (ids: string[]) => void; onItemClick?: never }
  );

/** Gom hàng theo group, giữ thứ tự nhóm xuất hiện lần đầu */
function grouped(items: ListRow[]) {
  const out: { group?: string; rows: ListRow[] }[] = [];
  for (const row of items) {
    const g = out.find((x) => x.group === row.group);
    if (g) g.rows.push(row);
    else out.push({ group: row.group, rows: [row] });
  }
  return out;
}

/**
 * List — khung nhóm các ListItem: tiêu đề nhóm, chọn 1 / nhiều hàng, đang tải, rỗng, phím ↑ ↓ giữa các hàng.
 * Hàng là ListItem (không dựng lại): nền hover / selected, nhấn co 0.98. Dấu check pop khi chọn.
 */
export function List(props: ListProps) {
  const { items, divided, loading, empty, label, className, dataId = 'list' } = props;
  const ref = useRef<HTMLDivElement>(null);
  const selection = props.selection ?? 'none';
  const picked = selection === 'multiple' ? (props.value as string[] | undefined) ?? [] : props.value ? [props.value as string] : [];
  const clickable = selection !== 'none' || !!props.onItemClick;

  const onPick = (id: string) => {
    if (props.selection === 'single') props.onValueChange?.(id);
    else if (props.selection === 'multiple') props.onValueChange?.(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
    else props.onItemClick?.(id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const btns = [...(ref.current?.querySelectorAll<HTMLButtonElement>('.data-list-row:not(:disabled)') ?? [])];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : Math.min(Math.max(i + (e.key === 'ArrowDown' ? 1 : -1), 0), btns.length - 1);
    btns[j]?.focus();
  };

  const body = (() => {
    if (loading)
      return Array.from({ length: loading }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-3 py-3" data-id={`${dataId}-skeleton-${i + 1}`}>
          <Skeleton shape="round" size="md" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton size="sm" className="w-1/2" />
            <Skeleton size="xs" className="w-3/4" />
          </div>
        </div>
      ));
    if (!items.length)
      return (
        <div className="px-3 py-6" data-id={`${dataId}-empty`}>
          {empty ?? <p className="text-center text-zen-body_sm zen-object-tertiary">Chưa có mục nào</p>}
        </div>
      );
    return grouped(items).map(({ group, rows }, gi) => (
      <Fragment key={group ?? `_${gi}`}>
        {group && (
          <p className={cn('px-3 pt-3 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary sm:px-(--zen-space-inset_xl)', gi > 0 && 'mt-2')} data-id={`${dataId}-group-${gi + 1}`}>
            {group}
          </p>
        )}
        <ul aria-label={group} className={cn('flex flex-col', divided && 'divide-y divide-(color:--zen-border-color-neutral_pale)')}>
          {rows.map((row) => {
            const sel = picked.includes(row.id);
            const check = selection !== 'none' && sel ? <Icon glyph={IconCheckCircleSolid} className="animate-zen-pop zen-object-brand-primary" /> : null;
            return (
              <li key={row.id} className="flex">
                <ListItem
                  leading={row.leading}
                  title={row.title}
                  subtitle={row.subtitle}
                  trailing={row.trailing || check ? <>{row.trailing}{check}</> : undefined}
                  selected={sel}
                  disabled={row.disabled}
                  onClick={clickable ? () => onPick(row.id) : undefined}
                  dataId={`${dataId}-${row.id}`}
                  className={clickable ? 'data-list-row' : undefined}
                />
              </li>
            );
          })}
        </ul>
      </Fragment>
    ));
  })();

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      aria-busy={!!loading || undefined}
      data-ds="List"
      data-id={dataId}
      onKeyDown={onKeyDown}
      className={cn('flex w-full flex-col', className)}
    >
      {body}
    </div>
  );
}
