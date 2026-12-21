'use client';

/**
 * DỰNG — thân side panel tab Research (2026-11-26, port cột trái kho aid-ideation-workflow): ô tìm (bỏ dấu — khớp tên, tag, tên app)
 * → Chủ đề (chip tag kèm số, chọn 1) → mục lục theo Loại (Accordion kèm số). Mục đang xem tô đậm theo URL.
 * Dòng đầu "Tổng quan kho" về /research (lưới mọi mục).
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Chip } from '@zen/foundation/chip/Chip';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconGrid01Line } from '@zen/foundation/icon/icons';
import { Accordion } from '@zen/foundation/accordion/Accordion';
import { cn } from '@zen/lib/cn';
import { PanelSearch } from '@zen/snowflake/workspace/panel-search/PanelSearch';
import { formatDate, matchQuery } from '@/lib/format';
import { CATEGORY_LABEL, RESEARCH_CATEGORIES, shortTitle, type ResearchSummary } from '@/lib/research-view';

/** Số chip chủ đề hiện sẵn — còn lại ẩn sau "+N" */
const TAG_MAX = 10;

export type ResearchNavPanelProps = { entries: ResearchSummary[]; dataId?: string };

export function ResearchNavPanel({ entries, dataId = 'research-panel' }: ResearchNavPanelProps) {
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [allTags, setAllTags] = useState(false);

  const tags = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of entries) for (const t of e.tags) n.set(t, (n.get(t) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'));
  }, [entries]);

  const shown = useMemo(
    () => entries.filter((e) => (!tag || e.tags.includes(tag)) && (!q.trim() || matchQuery(`${e.title} ${e.tags.join(' ')} ${e.apps.join(' ')}`, q))),
    [entries, q, tag],
  );
  const groups = RESEARCH_CATEGORIES.map((c) => ({ id: c, items: shown.filter((e) => e.category === c) })).filter((g) => g.items.length);
  const filtering = !!q.trim() || !!tag;
  const activeCat = entries.find((e) => pathname === `/research/${e.slug}`)?.category;
  const open = filtering ? groups.map((g) => g.id) : groups.filter((g) => g.items.length <= 8 || g.id === activeCat).map((g) => g.id);
  const overviewActive = pathname === '/research';

  return (
    <>
      <PanelSearch dataId={`${dataId}-search`} value={q} onChange={setQ} placeholder="Tìm mục, tag, tên app…" count={shown.length} />

      <div data-id={`${dataId}-body`} className="flex flex-col gap-3 px-4 pb-4">
        <Link
          data-id={`${dataId}-overview`}
          href="/research"
          aria-current={overviewActive ? 'page' : undefined}
          className={cn(
            'flex items-center gap-2 rounded-zen-sm px-2 py-2 text-zen-body_md transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
            overviewActive
              ? 'zen-bg-neutral_subtle font-zen-medium zen-object-primary'
              : 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary',
          )}
        >
          <Icon glyph={IconGrid01Line} size={16} />
          <span className="min-w-0 flex-1 truncate">Tổng quan kho</span>
          <span className="shrink-0 text-zen-body_sm font-zen-regular zen-object-tertiary">{entries.length}</span>
        </Link>

        {tags.length > 0 && (
          <section data-id={`${dataId}-tags`} aria-label="Lọc theo chủ đề">
            <p className="pb-2 text-zen-body_sm font-zen-medium zen-object-tertiary">Chủ đề</p>
            <div className="flex flex-wrap gap-1.5">
              {(allTags ? tags : tags.slice(0, TAG_MAX)).map(([t, n]) => (
                <Chip
                  key={t}
                  dataId={`${dataId}-tag-${t}`}
                  size="xs"
                  level="secondary"
                  selected={tag === t}
                  aria-pressed={tag === t}
                  onClick={() => setTag(tag === t ? null : t)}
                >
                  {t} · {n}
                </Chip>
              ))}
              {tags.length > TAG_MAX && (
                <Chip dataId={`${dataId}-tags-more`} size="xs" level="secondary" onClick={() => setAllTags(!allTags)}>
                  {allTags ? 'Thu gọn' : `+${tags.length - TAG_MAX}`}
                </Chip>
              )}
            </div>
          </section>
        )}

        {groups.length ? (
          <nav data-id={`${dataId}-nav`} aria-label="Mục lục kho research">
            <Accordion
              key={filtering ? `q:${groups.map((g) => g.id).join(',')}` : `a:${open.join(',')}`}
              dataId={`${dataId}-groups`}
              className="[&_button>span:first-child]:min-w-0"
              size="sm"
              type="multiple"
              defaultOpen={open}
              items={groups.map((g) => ({
                id: g.id,
                title: (
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="min-w-0 truncate">{CATEGORY_LABEL[g.id]}</span>
                    <span className="shrink-0 text-zen-body_sm font-zen-regular zen-object-tertiary">{g.items.length}</span>
                  </span>
                ),
                content: (
                  <ul data-id={`${dataId}-list-${g.id}`} className="flex flex-col">
                    {g.items.map((e) => {
                      const href = `/research/${e.slug}`;
                      const active = pathname === href;
                      return (
                        <li key={e.slug}>
                          <Link
                            data-id={`${dataId}-item-${e.slug}`}
                            href={href}
                            title={e.title}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex flex-col gap-0.5 rounded-zen-sm px-2 py-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
                              active
                                ? 'zen-bg-neutral_subtle zen-object-primary'
                                : 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary',
                            )}
                          >
                            <span className={cn('truncate text-zen-body_md', active && 'font-zen-medium')}>{shortTitle(e)}</span>
                            <span className="truncate text-zen-body_sm zen-object-tertiary">
                              {formatDate(e.date)} · {e.category === 'report' ? 'báo cáo chữ' : `${e.itemCount} ảnh`}{e.reviewed ? ' · có đánh giá' : ''}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ),
              }))}
            />
          </nav>
        ) : (
          <p data-id={`${dataId}-empty`} className="px-2 py-4 text-zen-body_md zen-object-tertiary">
            {entries.length ? 'Không có mục khớp bộ lọc.' : 'Kho chưa có mục nào — chạy skill flow-research / component-research / ux-eval.'}
          </p>
        )}
      </div>
    </>
  );
}
