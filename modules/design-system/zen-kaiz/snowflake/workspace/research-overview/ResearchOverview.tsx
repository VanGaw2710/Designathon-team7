/**
 * DỰNG — trang đích tab Research (/research): lưới mọi mục kho, nhóm theo loại (port index.html của kho aid-ideation-workflow).
 * Thẻ: ảnh đầu (cắt từ trên) · tên · ngày · số ảnh · tag · nhãn "có đánh giá". Kho trống → hướng dẫn chạy skill.
 */
import Link from 'next/link';
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconBookOpenLine } from '@zen/foundation/icon/icons';
import { Tag } from '@zen/foundation/tag/Tag';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { formatDate } from '@/lib/format';
import { assetSrcSet, CATEGORY_LABEL, RESEARCH_CATEGORIES, shortTitle, type ResearchSummary } from '@/lib/research-view';

export type ResearchOverviewProps = { entries: ResearchSummary[]; dataId?: string };

export function ResearchOverview({ entries, dataId = 'research-overview' }: ResearchOverviewProps) {
  if (!entries.length)
    return (
      <main data-id={`${dataId}-empty`} className="ws-float flex min-w-0 flex-1 items-center justify-center overflow-auto p-6">
        <EmptyState
          dataId={`${dataId}-empty-state`}
          icon={IconBookOpenLine}
          title="Kho research chưa có mục nào"
          description="Mỗi mục là 1 file modules/research/items/<slug>.json. Bảo Claude tìm 1 component, 1 flow / màn trên Mobbin, kéo hiện trạng MWG hoặc mở 1 case đánh giá theo NN/g — skill component-research · flow-research · mwg-baseline · ux-eval sẽ ghi vào đây."
        />
      </main>
    );

  const groups = RESEARCH_CATEGORIES.map((c) => ({ id: c, items: entries.filter((e) => e.category === c) })).filter((g) => g.items.length);
  const images = entries.reduce((n, e) => n + e.itemCount, 0);

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-8 pt-6 pb-16">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
            Kho research
          </h2>
          <p className="max-w-3xl text-zen-body_lg zen-object-secondary">
            Screen / flow thật kéo từ Mobbin, hiện trạng MWG và đối thủ, case đánh giá theo NN/g — nguồn cho mọi quyết định thiết kế của dự án.
          </p>
          <p data-id={`${dataId}-stats`} className="font-mono text-zen-body_sm zen-object-tertiary">
            {entries.length} mục · {images} ảnh · cập nhật {formatDate(entries[0].date)}
          </p>
        </header>

        {groups.map((g) => (
          <section key={g.id} data-id={`${dataId}-group-${g.id}`} className="flex flex-col gap-4">
            <header className="flex items-baseline justify-between gap-3">
              <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">{CATEGORY_LABEL[g.id]}</h3>
              <span className="font-mono text-zen-body_sm zen-object-tertiary">{g.items.length} mục</span>
            </header>
            <ul className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
              {g.items.map((e) => (
                <li key={e.slug}>
                  <Link
                    data-id={`${dataId}-card-${e.slug}`}
                    href={`/research/${e.slug}`}
                    className="group/card flex h-full flex-col overflow-hidden rounded-zen-2xl zen-bg-layer-2 shadow-zen-action ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset transition-[translate,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-spring hover:-translate-y-1 hover:shadow-zen-bottom_02"
                  >
                    <div className="grid aspect-4/3 place-items-center overflow-hidden border-b zen-border-neutral_pale zen-bg-neutral_pale">
                      {/* Loại report (2026-12-20) không có ảnh → icon tài liệu thay ô trống */}
                      {!e.thumbnail && e.category === 'report' && <Icon glyph={IconBookOpenLine} size={40} className="zen-object-tertiary" />}
                      {e.thumbnail && (
                        <img
                          src={e.thumbnail}
                          srcSet={assetSrcSet(e.thumbnail)}
                          sizes="(min-width: 1440px) 320px, 260px"
                          alt=""
                          loading="lazy"
                          className="size-full object-cover object-top"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <h4 className="line-clamp-2 text-zen-body_md font-zen-bold zen-object-primary">{shortTitle(e)}</h4>
                      <p className="text-zen-body_sm zen-object-tertiary">
                        {formatDate(e.date)} · {e.category === 'report' ? 'Báo cáo chữ' : `${e.itemCount} ảnh`}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                        {e.reviewed && (
                          <Badge tone="green" size="xs">
                            Có đánh giá
                          </Badge>
                        )}
                        {e.tags.slice(0, 3).map((t) => (
                          <Tag key={t} size="sm">{`#${t}`}</Tag>
                        ))}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
