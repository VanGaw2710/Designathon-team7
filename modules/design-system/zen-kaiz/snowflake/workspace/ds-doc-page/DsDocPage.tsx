/**
 * DỰNG — khung 1 trang docs không phải component (Bắt đầu · Foundation · Token), dùng chung ZEN + ĐMX (plan-dmx-docs D6, tách từ DocsArticle).
 *   Breadcrumb + nút phải · tiêu đề · mô tả · phần thêm đầu trang · nội dung · Trước / Tiếp · mục lục "Trong trang này" bên phải (từ 2 mục).
 * KHÔNG tự đọc dữ liệu. Trang component → DsComponentArticle.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronLeftLineSmall, IconChevronRightLineSmall } from '@zen/foundation/icon/icons';
import { OutlineNav, type OutlineItem } from '@zen/recipes/structure/outline-nav/OutlineNav';

type PageRef = { slug: string; name: string };

export type DsDocPageProps = {
  lib: string;
  slug: string;
  /** Cấp cha trên breadcrumb, vd ['ZEN Kaiz', 'Foundation'] */
  crumbs: string[];
  title: string;
  lead?: ReactNode;
  /** Góc phải hàng breadcrumb */
  actions?: ReactNode;
  /** Dưới mô tả: chip, thông báo… */
  headerExtra?: ReactNode;
  toc: OutlineItem[];
  prev?: PageRef;
  next?: PageRef;
  children: ReactNode;
  dataId?: string;
};

export function DsDocPage({ lib, slug, crumbs, title, lead, actions, headerExtra, toc, prev, next, children, dataId = 'design-system-doc' }: DsDocPageProps) {
  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl gap-10 px-8 pt-6 pb-16">
        <article className="min-w-0 flex-1" data-id={`${dataId}-${slug}`}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" data-id={`${dataId}-breadcrumb`} className="flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
              {crumbs.flatMap((c) => [<span key={c}>{c}</span>, <Icon key={`${c}-sep`} glyph={IconChevronRightLineSmall} size={16} />])}
              <span className="zen-object-primary">{title}</span>
            </nav>
            {actions && <div data-id={`${dataId}-settings`}>{actions}</div>}
          </div>

          <header data-id={`${dataId}-header`} className="mb-8">
            <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-semibold zen-object-primary">{title}</h2>
            {lead}
            {headerExtra}
          </header>

          {children}

          <div data-id={`${dataId}-pager`} className="mt-16 flex items-center justify-between gap-4 border-t zen-border-neutral_pale pt-6">
            {prev ? (
              <Link data-id={`${dataId}-prev`} href={`/design-system/${lib}/${prev.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
                <Icon glyph={IconChevronLeftLineSmall} />
                <span><span className="block text-zen-body_sm zen-object-tertiary">Trước</span><span className="font-zen-medium">{prev.name}</span></span>
              </Link>
            ) : <span />}
            {next && (
              <Link data-id={`${dataId}-next`} href={`/design-system/${lib}/${next.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 text-right transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
                <span><span className="block text-zen-body_sm zen-object-tertiary">Tiếp</span><span className="font-zen-medium">{next.name}</span></span>
                <Icon glyph={IconChevronRightLineSmall} />
              </Link>
            )}
          </div>
        </article>
        {toc.length > 1 && (
          <aside data-id={`${dataId}-toc`} className="sticky top-6 hidden h-fit w-52 shrink-0 xl:block">
            <OutlineNav items={toc} offsetTop={96} dataId={`${dataId}-outline`} />
          </aside>
        )}
      </div>
    </main>
  );
}
