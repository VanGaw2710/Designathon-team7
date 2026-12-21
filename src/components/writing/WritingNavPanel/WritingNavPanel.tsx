'use client';

/**
 * DỰNG — thân side panel tab UX Writing: 3 việc (Tổng quan · Sửa chữ · Tạo mới) → cây bộ luật: Nền → từng Module = domain kèm sub-domain lồng bên dưới.
 * Mỗi dòng kèm số luật / số chưa duyệt. Mục đang xem tô đậm theo URL (như ResearchNavPanel).
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconGrid01Line, IconMagicWand01Line, IconPlusLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import type { PackItem, WritingTree } from '@/writing/view';

export type WritingNavPanelProps = { tree: WritingTree; dataId?: string };

const ROW = 'flex items-center gap-2 rounded-zen-sm px-2 py-2 text-zen-body_md transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard';
const rowState = (active: boolean) =>
  active
    ? 'zen-bg-neutral_subtle font-zen-medium zen-object-primary'
    : 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary';

export function WritingNavPanel({ tree, dataId = 'writing-panel' }: WritingNavPanelProps) {
  const pathname = usePathname();

  const top = (id: string, href: string, label: string, glyph: IconGlyph) => {
    const active = href === '/writing' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link data-id={`${dataId}-${id}`} href={href} aria-current={active ? 'page' : undefined} className={cn(ROW, rowState(active))}>
        <Icon glyph={glyph} size={16} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
      </Link>
    );
  };

  const count = (p: PackItem) => `${p.rules} luật${p.proposed ? ` · ${p.proposed} chưa duyệt` : ''}`;
  const item = (p: PackItem, meta = '') => {
    const active = pathname === p.href;
    const sub = p.tier === 'sub';
    return (
      <Link
        data-id={`${dataId}-item-${p.scope.replace(/\//g, '-')}`}
        href={p.href}
        title={p.about || undefined}
        aria-current={active ? 'page' : undefined}
        className={cn(ROW, rowState(active), sub ? 'ml-4 py-1.5' : 'flex-col items-start gap-0.5')}
      >
        <span className="w-full min-w-0 flex-1 truncate">{p.tier === 'base' ? 'Luật nền' : p.name}</span>
        <span className={cn('truncate text-zen-body_sm font-zen-regular zen-object-tertiary', sub ? 'shrink-0' : 'w-full')}>
          {count(p)}
          {meta}
        </span>
      </Link>
    );
  };

  return (
    <div data-id={`${dataId}-body`} className="flex flex-col gap-4 px-4 pt-2 pb-4">
      <div className="flex flex-col gap-1">
        {top('overview', '/writing', 'Tổng quan', IconGrid01Line)}
        {top('lint', '/writing/lint', 'Sửa chữ', IconMagicWand01Line)}
        {top('add', '/writing/create', 'Tạo mới', IconPlusLine)}
      </div>

      <section data-id={`${dataId}-shared`} aria-label="Nền">
        <p className="px-2 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary">Nền · mọi domain nhận</p>
        {item(tree.base)}
      </section>

      <section data-id={`${dataId}-products`} aria-label="Module">
        <p className="px-2 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary">Module · {tree.domains.length} domain</p>
        {tree.domains.length ? (
          <ul className="flex flex-col gap-2">
            {tree.domains.map((d) => (
              <li key={d.scope}>
                {item(d, d.subs.length ? ` · ${d.subs.length} sub-domain` : ' · chưa có sub-domain')}
                {d.subs.length > 0 && (
                  <ul data-id={`${dataId}-item-${d.scope}-contexts`} className="flex flex-col">
                    {d.subs.map((s) => (
                      <li key={s.scope}>{item(s)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p data-id={`${dataId}-products-empty`} className="px-2 py-2 text-zen-body_sm zen-object-tertiary">
            Chưa có domain nào. Bấm Tạo mới ở trên để dựng domain đầu tiên.
          </p>
        )}
      </section>
    </div>
  );
}
