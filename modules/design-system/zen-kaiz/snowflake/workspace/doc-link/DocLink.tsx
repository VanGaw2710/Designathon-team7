/**
 * DỰNG — 1 link tài liệu / màn: URL ngoài → mở tab mới (icon mũi tên) · "/…" → link trong app ·
 * đường dẫn trong repo (plan/…) → chỉ hiện chữ + đường dẫn ở tooltip, chưa có trang xem (PLAN §5 Phase 1).
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowUpRightLine } from '@zen/foundation/icon/icons';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { isExternal } from '@/lib/format';

export type DocLinkProps = {
  href: string;
  children: ReactNode;
  icon?: IconGlyph;
  dataId?: string;
};

const BASE = 'inline-flex min-w-0 items-center gap-1 text-zen-body_sm';
const LINK = `${BASE} rounded-zen-xs zen-object-link underline-offset-2 hover:underline`;

export function DocLink({ href, children, icon, dataId }: DocLinkProps) {
  const lead = icon && <Icon glyph={icon} size={16} className="shrink-0" />;
  const label = <span className="truncate">{children}</span>;

  if (isExternal(href))
    return (
      <a data-id={dataId} href={href} target="_blank" rel="noreferrer" className={LINK}>
        {lead}
        {label}
        <Icon glyph={IconArrowUpRightLine} size={16} className="shrink-0" />
      </a>
    );
  if (href.startsWith('/'))
    return (
      <Link data-id={dataId} href={href} className={LINK}>
        {lead}
        {label}
      </Link>
    );
  return (
    <span data-id={dataId} title={href || undefined} className={`${BASE} zen-object-secondary`}>
      {lead}
      {label}
    </span>
  );
}
