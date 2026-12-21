/**
 * DỰNG — 1 ảnh tham chiếu trong tab Research (port `.card` của kho aid-ideation-workflow).
 * Ảnh là nút `data-lb` = chỉ số ảnh trong trang → ResearchLightbox bắt click mở toàn màn hình. Dưới ảnh: id R… + tên app · badge bước / nguồn · link bản gốc.
 * Server component (không state) — dùng được trong trang server.
 */
import { Badge } from '@zen/foundation/badge/Badge';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowUpRightLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import type { Tone } from '@zen/lib/tones';
import { assetSrcSet, PLATFORM_LABEL, viewLinkLabel, type ResearchItem } from '@/lib/research-view';

/** Màu badge theo nguồn (giữ như kho cũ) */
export const PLATFORM_TONE: Record<string, Tone> = { ios: 'blue', web: 'green', cg: 'teal', tgdd: 'yellow', dmx: 'yellow', tz: 'yellow', cps: 'violet', fpt: 'violet', ir: 'indigo' };

export type ResearchCardProps = {
  item: ResearchItem;
  /** Chỉ số ảnh trong trang (thứ tự section → ảnh) — khoá mở lightbox */
  index: number;
  /** Section `layout: flow` — thẻ rộng cố định trong dải cuộn ngang */
  flow?: boolean;
  dataId?: string;
};

export function ResearchCard({ item, index, flow, dataId = 'research-card' }: ResearchCardProps) {
  return (
    <article data-id={dataId} className={cn('flex flex-col gap-2', flow && 'w-52 shrink-0')}>
      <button
        type="button"
        data-lb={index}
        data-id={`${dataId}-image`}
        title="Bấm để xem toàn màn hình"
        className="pressable relative block overflow-hidden rounded-zen-lg zen-bg-layer-2 shadow-zen-action transition-[translate,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-spring after:pointer-events-none after:absolute after:inset-0 after:rounded-zen-lg after:ring-1 after:ring-(color:--zen-border-color-neutral_pale) after:ring-inset after:content-[''] hover:-translate-y-1 hover:shadow-zen-bottom_02"
      >
        <img
          src={item.image}
          srcSet={assetSrcSet(item.image)}
          sizes={flow ? '208px' : '(min-width: 1440px) 320px, 260px'}
          alt={item.alt || item.app}
          loading="lazy"
          className="block h-auto w-full"
        />
      </button>
      <div className="flex flex-col gap-1 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <h5 data-id={`${dataId}-app`} className="min-w-0 truncate text-zen-body_md font-zen-bold zen-object-primary">
            {item.id && <span className="font-mono text-zen-body_sm font-zen-medium zen-object-tertiary">{item.id} </span>}
            {item.app}
          </h5>
          <span className="shrink-0">
            {item.step != null ? (
              <Badge dataId={`${dataId}-step`} tone="orange" size="xs">{`Bước ${item.step}`}</Badge>
            ) : (
              <Badge dataId={`${dataId}-platform`} tone={PLATFORM_TONE[item.platform] ?? 'neutral'} size="xs">
                {PLATFORM_LABEL[item.platform] ?? item.platform}
              </Badge>
            )}
          </span>
        </div>
        <a
          data-id={`${dataId}-link`}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 self-start text-zen-body_sm zen-object-link hover:underline"
        >
          {viewLinkLabel(item.platform)}
          <Icon glyph={IconArrowUpRightLine} size={12} />
        </a>
      </div>
    </article>
  );
}
