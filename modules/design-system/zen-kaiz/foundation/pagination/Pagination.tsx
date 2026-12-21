'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronDownLine, IconChevronLeftLineSmall, IconChevronRightLineSmall, IconDotsHorizontalLine } from '@zen/foundation/icon/icons';

/** Tính dãy trang có dấu … — luôn giữ trang đầu, cuối và ±siblings quanh trang hiện tại */
export function pageRange(page: number, total: number, siblings = 1): Array<number | 'dots'> {
  const max = siblings * 2 + 5;
  if (total <= max) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const out: Array<number | 'dots'> = [1];
  if (left > 2) out.push('dots');
  else for (let i = 2; i < left; i++) out.push(i);
  for (let i = left; i <= right; i++) out.push(i);
  if (right < total - 1) out.push('dots');
  else for (let i = right + 1; i < total; i++) out.push(i);
  out.push(total);
  return out;
}

export type PaginationProps = {
  page: number;
  total: number;
  onChange: (page: number) => void;
  /**
   * primary: số trang, trang chọn nền đặc (Active/Neutral/Solid) · secondary: trang chọn nền nhạt (Active/Neutral/Subtle)
   * inline: "1 - 50 of 100" + chọn số dòng + mũi tên · manually: ô nhập số trang + mũi tên
   */
  variant?: 'primary' | 'secondary' | 'inline' | 'manually';
  /** @deprecated Dùng `variant` — sẽ gỡ ở bản sau */
  theme?: 'primary' | 'secondary' | 'inline' | 'manually';
  size?: 'sm' | 'xs';
  /** inline/manually: số dòng mỗi trang + tổng bản ghi để hiện "1 - 50 / 100" */
  pageSize?: number;
  totalItems?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (n: number) => void;
  className?: string;
  dataId?: string;
};

/**
 * Pagination — ZEN Kaiz Pagination (Primary · Secondary · Inline · Manually). Item tròn 32 (sm) / 24 (xs), chữ Inter Medium 14.
 * Animation: nền trang đang chọn TRƯỢT sang trang mới (450ms ease-zen-smooth) · số mới pop · hover nền Flat 200ms · mũi tên nhấn co.
 */
export function Pagination({ page, total, onChange, variant = 'primary', theme: legacyTheme, size = 'sm', pageSize = 10, totalItems, pageSizeOptions = [10, 20, 50], onPageSizeChange, className, dataId }: PaginationProps) {
  const theme = legacyTheme ?? variant;
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number } | null>(null);
  const [draft, setDraft] = useState(String(page));
  const go = (p: number) => onChange(Math.min(Math.max(1, p), total));
  const box = size === 'sm' ? 'size-8' : 'size-6';
  const items = pageRange(page, total);

  useLayoutEffect(() => {
    setDraft(String(page));
    const el = listRef.current?.querySelector<HTMLElement>(`[data-page="${page}"]`);
    if (el) setPill({ x: el.offsetLeft });
  }, [page, total, theme]);

  const arrows = (
    <div className="flex items-center gap-2">
      <IconButton icon={IconChevronLeftLineSmall} label="Trang trước" level="tertiary" size={size === 'sm' ? 'sm' : 'xs'} disabled={page <= 1} onClick={() => go(page - 1)} dataId={dataId ? `${dataId}-prev` : undefined} />
      <IconButton icon={IconChevronRightLineSmall} label="Trang sau" level="tertiary" size={size === 'sm' ? 'sm' : 'xs'} disabled={page >= total} onClick={() => go(page + 1)} dataId={dataId ? `${dataId}-next` : undefined} />
    </div>
  );

  if (theme === 'inline' || theme === 'manually') {
    const from = (page - 1) * pageSize + 1;
    const to = Math.min(page * pageSize, totalItems ?? page * pageSize);
    return (
      <nav data-ds="Pagination" aria-label="Phân trang" data-id={dataId} className={cn('flex flex-wrap items-center gap-4', className)}>
        {theme === 'inline' ? (
          <label className="pressable group/ps relative inline-flex h-8 items-center gap-1 rounded-zen-control_sm border border-(--zen-border-color-chip-secondary) bg-(--zen-bg-color-chip-secondary) pr-2 pl-3 text-zen-body_sm font-zen-medium hover:bg-(--zen-bg-color-chip-secondary_hover)">
            <span>{pageSize} / trang</span>
            <Icon glyph={IconChevronDownLine} size={16} className="transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/ps:translate-y-0.5" />
            <select aria-label="Số dòng mỗi trang" value={pageSize} onChange={(e) => onPageSizeChange?.(Number(e.target.value))} className="absolute inset-0 cursor-pointer opacity-0">
              {pageSizeOptions.map((n) => <option key={n} value={n}>{n} / trang</option>)}
            </select>
          </label>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); go(Number(draft) || 1); }} className="flex items-center gap-2 text-zen-body_sm">
            <span className="zen-object-tertiary">Trang</span>
            <input
              aria-label="Nhập số trang"
              inputMode="numeric"
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
              onBlur={() => go(Number(draft) || 1)}
              className="h-(--size-zen-input_sm) w-14 rounded-zen-input_sm border border-(--zen-border-color-input) bg-(--zen-bg-color-input) px-(--spacing-zen-input-x_sm) text-center text-zen-body_sm shadow-zen-input outline-none transition-[background-color,border-color,box-shadow] duration-(--transition-duration-zen-fast) hover:bg-(--zen-bg-color-input_hover) focus:zen-border-focus-neutral focus:shadow-[0_0_0_3px_var(--zen-border-color-selected-neutral_subtle)]"
            />
            <span className="zen-object-tertiary">/ {total}</span>
          </form>
        )}
        <span key={page} className="flex-1 animate-zen-fade-in text-zen-body_sm font-zen-medium zen-object-primary tabular-nums">
          {from} - {to}{totalItems ? ` / ${totalItems} kết quả` : ''}
        </span>
        {arrows}
      </nav>
    );
  }

  return (
    <nav data-ds="Pagination" aria-label="Phân trang" data-id={dataId} className={cn('flex items-center gap-4', className)}>
      <IconButton icon={IconChevronLeftLineSmall} label="Trang trước" level="tertiary" size="xs" disabled={page <= 1} onClick={() => go(page - 1)} dataId={dataId ? `${dataId}-prev` : undefined} />
      <div ref={listRef} className="relative flex items-center gap-1">
        {pill && (
          <span
            aria-hidden
            className={cn('absolute top-0 left-0 rounded-zen-pill transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth', box, theme === 'primary' ? 'zen-bg-selected-neutral_strong' : 'zen-bg-selected-neutral')}
            style={{ transform: `translateX(${pill.x}px)` }}
          />
        )}
        {items.map((it, i) =>
          it === 'dots' ? (
            <span key={`d${i}`} className={cn('inline-flex items-center justify-center zen-object-tertiary', box)} aria-hidden>
              <Icon glyph={IconDotsHorizontalLine} size={16} />
            </span>
          ) : (
            <button
              key={it}
              type="button"
              data-page={it}
              aria-current={it === page ? 'page' : undefined}
              aria-label={`Trang ${it}`}
              onClick={() => go(it)}
              className={cn(
                'pressable relative z-10 inline-flex items-center justify-center rounded-zen-pill text-zen-body_md font-zen-medium tabular-nums',
                box,
                it === page
                  ? theme === 'primary'
                    ? 'zen-object-inverse_strong'
                    : 'zen-object-primary'
                  : 'zen-object-primary hover:zen-bg-neutral_flat_hover',
              )}
            >
              <span key={String(it === page)} className={it === page ? 'animate-zen-pop' : undefined}>{it}</span>
            </button>
          ),
        )}
      </div>
      <IconButton icon={IconChevronRightLineSmall} label="Trang sau" level="tertiary" size="xs" disabled={page >= total} onClick={() => go(page + 1)} dataId={dataId ? `${dataId}-next` : undefined} />
    </nav>
  );
}
