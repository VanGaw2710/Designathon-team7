'use client';

import { createElement, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine, IconLink01Line } from '@zen/foundation/icon/icons';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';

/** Cỡ mặc định theo cấp — đổi `size` khi cấp tài liệu khác cỡ cần hiện */
const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' };
const SIZE: Record<HeadingSize, string> = {
  display: 'text-zen-display_3 font-zen-bold',
  xl: 'text-zen-heading_1 font-zen-semibold',
  lg: 'text-zen-heading_2 font-zen-semibold',
  md: 'text-zen-heading_3 font-zen-semibold',
  sm: 'text-zen-heading_4 font-zen-semibold',
  xs: 'text-zen-body_lg font-zen-semibold',
};

export type HeadingProps = {
  children: ReactNode;
  /** Cấp tài liệu h1–h6 — giữ đúng thứ tự trong trang (a11y, mục lục) */
  level: HeadingLevel;
  /** Cỡ hiển thị — mặc định theo level (1 = xl … 5, 6 = xs) */
  size?: HeadingSize;
  /** Dòng mô tả ngay dưới tiêu đề */
  description?: ReactNode;
  /** id cho neo (#id) — có id thì OutlineNav đọc được */
  id?: string;
  /** Hiện nút "#" khi hover để chép link tới tiêu đề này (cần id) */
  anchor?: boolean;
  /** Cắt 1 dòng kèm "…" */
  truncate?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * Heading — tiêu đề h1–h6: cấp HTML (`level`) tách khỏi cỡ chữ (`size`).
 * `anchor` = nút chép link hiện khi hover / focus, đổi sang dấu check 1,5 giây sau khi chép.
 * Chỉ cần đổi cỡ chữ không đổi cấp → dùng Text.
 */
export function Heading({ children, level, size, description, id, anchor, truncate, className, dataId }: HeadingProps) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (!id) return;
    const url = `${location.origin}${location.pathname}${location.search}#${id}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
    history.replaceState(null, '', `#${id}`);
  };
  const title = createElement(
    `h${level}`,
    {
      id,
      'data-ds': description ? undefined : 'Heading',
      'data-id': description ? undefined : dataId,
      className: cn(
        'group/heading scroll-mt-20 zen-object-primary',
        SIZE[size ?? DEFAULT_SIZE[level]],
        anchor && id && 'flex items-center gap-2',
        truncate && 'truncate',
        !description && className,
      ),
    },
    anchor && id ? <span className={cn('min-w-0', truncate && 'truncate')}>{children}</span> : children,
    anchor && id && (
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Đã chép link' : 'Chép link tới mục này'}
        className="pressable inline-flex size-6 shrink-0 items-center justify-center rounded-zen-sm zen-object-tertiary opacity-0 transition-opacity duration-(--transition-duration-zen-fast) group-hover/heading:opacity-100 hover:zen-bg-neutral_flat_hover hover:zen-object-primary focus-visible:opacity-100"
      >
        <span key={String(copied)} className="inline-flex animate-zen-pop">
          <Icon glyph={copied ? IconCheckLine : IconLink01Line} size={16} />
        </span>
      </button>
    ),
  );
  if (!description) return title;
  return (
    <div data-ds="Heading" data-id={dataId} className={cn('flex min-w-0 flex-col gap-1', className)}>
      {title}
      <p className="text-zen-body_md zen-object-tertiary">{description}</p>
    </div>
  );
}
