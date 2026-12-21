/**
 * DỰNG — 1 mục kho trong vùng nội dung tab Research (port trang chi tiết kho aid-ideation-workflow, phân cấp D-013 kho cũ — lùi 1 cấp
 * vì H1 là tên dự án ở side panel): H2 tên mục › H3 nhóm (Phân tích · Ảnh tham chiếu · Nguồn & phương pháp) › H4 khối nền riêng › H5 khối con.
 * Khoảng cách: giữa nhóm 64 › giữa khối 16 › trong khối 24. Phải: mục lục "Trong trang này" (OutlineNav ZEN — plan-zen Z8 thay Toc lớp docs).
 * Bấm ảnh / chip dẫn chứng → ResearchLightbox. Tìm chữ trong trang: Cmd/Ctrl + F của trình duyệt.
 */
import { Fragment } from 'react';
import Link from 'next/link';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowUpRightLine, IconChevronRightLineSmall } from '@zen/foundation/icon/icons';
import { Tag } from '@zen/foundation/tag/Tag';
import { OutlineNav } from '@zen/recipes/structure/outline-nav/OutlineNav';
import { ResearchCard } from '@zen/snowflake/workspace/research-card/ResearchCard';
import { ResearchBlock } from '@zen/snowflake/workspace/research-block/ResearchBlock';
import { analysisBlocks } from '@zen/snowflake/workspace/research-analysis/ResearchAnalysis';
import { ResearchLightbox } from '@zen/snowflake/workspace/research-lightbox/ResearchLightbox';
import { formatDate } from '@/lib/format';
import { CATEGORY_LABEL, indexItems, shortTitle, type ResearchEntry } from '@/lib/research-view';

export type ResearchArticleProps = {
  entry: ResearchEntry;
  /** slug → tiêu đề mọi mục trong kho (link "Hiện trạng" của case) */
  titles: Record<string, string>;
  /** Loại `report`: thân markdown đã dựng HTML (server) + mục lục H2 */
  doc?: { html: string; toc: { id: string; title: string }[] };
  dataId?: string;
};

function Group({ id, title, meta, children }: { id: string; title: string; meta?: string; children: React.ReactNode }) {
  return (
    <section data-id={`research-doc-${id}`} className="flex flex-col gap-4">
      <header data-id={`research-doc-${id}-head`} className="flex items-baseline justify-between gap-3">
        <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">{title}</h3>
        {meta && <span className="shrink-0 font-mono text-zen-body_sm zen-object-tertiary">{meta}</span>}
      </header>
      {children}
    </section>
  );
}

export function ResearchArticle({ entry: d, titles, doc, dataId = 'research-doc' }: ResearchArticleProps) {
  const lk = indexItems(d.sections);
  const blocks = analysisBlocks(d, lk, titles).map((b) => ({ ...b, id: `phan-tich-${b.key}` }));
  let counter = 0;
  const sections = d.sections.map((s, n) => {
    const start = counter;
    counter += s.items.length;
    return { ...s, id: `anh-${String(n + 1).padStart(2, '0')}`, num: String(n + 1).padStart(2, '0'), start };
  });
  const toc = [
    ...(doc?.toc ?? []),
    ...blocks.map((b) => ({ id: b.id, title: b.num ? `${b.num} · ${b.title}` : b.title })),
    ...sections.map((s) => ({ id: s.id, title: `${s.num} · ${s.name}` })),
    ...(d.sources?.length ? [{ id: 'nguon', title: 'Nguồn & phương pháp' }] : []),
  ];

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <ResearchLightbox items={lk.items} dataId={`${dataId}-lightbox`}>
        <div className="mx-auto flex max-w-6xl gap-10 px-8 pt-6 pb-16">
          <article data-id={`${dataId}-${d.slug}`} className="flex min-w-0 flex-1 flex-col gap-16">
            <header data-id={`${dataId}-header`} className="flex flex-col gap-3">
              <nav aria-label="Breadcrumb" data-id={`${dataId}-breadcrumb`} className="flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
                <Link href="/research" className="hover:zen-object-primary">
                  Research
                </Link>
                <Icon glyph={IconChevronRightLineSmall} size={16} />
                <span>{CATEGORY_LABEL[d.category]}</span>
                <Icon glyph={IconChevronRightLineSmall} size={16} />
                <span className="truncate zen-object-primary">{shortTitle(d)}</span>
              </nav>
              <div data-id={`${dataId}-eyebrow`} className="flex flex-wrap items-center gap-1.5">
                <Badge tone="neutral" variant="solid" size="sm">
                  {CATEGORY_LABEL[d.category]}
                </Badge>
                <Badge size="sm">{formatDate(d.date)}</Badge>
                {d.tags.map((t) => (
                  <Tag key={t} size="sm" dataId={`${dataId}-tag-${t}`}>{`#${t}`}</Tag>
                ))}
              </div>
              <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
                {d.title}
              </h2>
              {d.subtitle && (
                <p data-id={`${dataId}-subtitle`} className="max-w-3xl text-zen-body_lg zen-object-secondary">
                  {d.subtitle}
                </p>
              )}
            </header>

            {doc && (
              <div
                data-id={`${dataId}-body`}
                className="zen-prose text-zen-body_md [&_h2]:scroll-mt-6 [&_h3]:scroll-mt-6 [&_table]:table [&_table]:w-full"
                dangerouslySetInnerHTML={{ __html: doc.html }}
              />
            )}

            {blocks.length > 0 && (
              <Group id="analysis" title="Phân tích">
                {blocks.map((b) => (
                  <ResearchBlock key={b.id} id={b.id} num={b.num} title={b.title} meta={b.meta} summary={b.summary} dataId={`${dataId}-analysis-${b.key}`}>
                    {b.body}
                  </ResearchBlock>
                ))}
              </Group>
            )}

            {sections.length > 0 && (
              <Group id="gallery" title="Ảnh tham chiếu" meta={`${sections.length} nhóm · ${lk.items.length} ảnh`}>
                {sections.map((s) => {
                  const flow = s.layout === 'flow';
                  return (
                    <ResearchBlock key={s.id} id={s.id} num={s.num} title={s.name} meta={`${s.items.length} ảnh`} dataId={`${dataId}-section-${s.num}`}>
                      <div
                        data-id={`${dataId}-section-${s.num}-grid`}
                        className={
                          flow
                            ? 'flex gap-4 overflow-x-auto pb-2'
                            : 'grid grid-cols-2 gap-x-4 gap-y-6 xl:grid-cols-3 2xl:grid-cols-4'
                        }
                      >
                        {s.items.map((it, i) => (
                          <Fragment key={i}>
                            <ResearchCard item={it} index={s.start + i} flow={flow} dataId={`${dataId}-card-${it.id ?? `${s.num}-${String(i + 1).padStart(2, '0')}`}`} />
                          </Fragment>
                        ))}
                      </div>
                    </ResearchBlock>
                  );
                })}
              </Group>
            )}

            {d.sources?.length ? (
              <Group id="sources" title="Nguồn & phương pháp">
                <ul id="nguon" data-id={`${dataId}-sources-list`} className="flex scroll-mt-6 list-disc flex-col gap-2 pl-5 text-zen-body_md zen-object-secondary marker:zen-object-tertiary">
                  {d.sources.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 zen-object-link hover:underline">
                        {s.label}
                        <Icon glyph={IconArrowUpRightLine} size={12} />
                      </a>
                      {s.note && <span> — {s.note}</span>}
                    </li>
                  ))}
                </ul>
              </Group>
            ) : null}
          </article>

          {toc.length > 1 && (
            <aside data-id={`${dataId}-toc`} className="no-scrollbar sticky top-6 hidden max-h-[calc(100dvh-6rem)] w-56 shrink-0 self-start overflow-y-auto xl:block">
              <OutlineNav items={toc} offsetTop={96} dataId="research-outline" />
            </aside>
          )}
        </div>
      </ResearchLightbox>
    </main>
  );
}
