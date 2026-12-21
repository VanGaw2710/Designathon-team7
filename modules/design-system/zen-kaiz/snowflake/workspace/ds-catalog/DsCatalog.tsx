'use client';

/**
 * DỰNG — trang tổng quan component, dùng chung ZEN + ĐMX (plan-zen Z8 lô 1 · plan-dmx-docs D3, mẫu Astryx `/components`: nhóm theo loại + lưới thẻ có demo inline).
 *   Đầu: tiêu đề · mô tả · số component · link chỉ mục cho AI (`llms.txt`)
 *   Thanh lọc: ô tìm (bỏ dấu, khớp tên · mô tả · từ khoá) + Segmented tầng (Tất cả + từng tầng trong `tiers`)
 *   Nhóm theo tầng (`tiers`) → lưới thẻ: demo nhỏ · tên · mô tả 2 dòng. Bấm thẻ → trang chi tiết. Mục có `context` (Snowflake ĐMX) → tầng chia thêm nhóm con.
 *   Demo nhỏ: ZEN chạy ngay trong trang (DocThumb) · mục có `thumbSrc` (ĐMX — token riêng) = iframe thu nhỏ (FrameThumb).
 * Ô tìm + tầng ghi vào URL (`?q=` · `?tier=`) để quay lại trang vẫn giữ bộ lọc.
 */
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Component, Fragment, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { TextField } from '@zen/foundation/input/Input';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import { IconSearchMdLine } from '@zen/foundation/icon/icons';
import type { NavEntry } from '@zen/docs/data/types';
import { createLiveSlots } from '@zen/snowflake/workspace/dmx-preview-frame/live-slots';
import { DocExample } from '@zen/snowflake/workspace/doc-example/DocExample';
import { ZEN_DOC_TIERS } from '@/lib/ds-nav';
import { PREVIEW_MSG, type PreviewMsg } from '@/lib/ds-preview';
import { matchQuery } from '@/lib/format';

export type CatalogEntry = NavEntry & {
  /** Nhóm con trong tầng (Snowflake ĐMX: buybox · cart…) */
  context?: string;
  /** URL demo chạy trong iframe. Không có = demo ZEN chạy thẳng trong trang */
  thumbSrc?: string;
};

export type DsCatalogProps = {
  lib: string;
  libLabel: string;
  /** Mục lục docs — chỉ lấy `kind: component` */
  entries: CatalogEntry[];
  /** Tầng để nhóm + lọc, theo thứ tự hiện. Mặc định = tầng ZEN */
  tiers?: typeof ZEN_DOC_TIERS;
  /** Link chỉ mục cho AI (llms.txt) — rỗng = ẩn */
  llmsHref?: string;
  dataId?: string;
};

const ALL = 'all';

export function DsCatalog({ lib, libLabel, entries, tiers = ZEN_DOC_TIERS, llmsHref, dataId = 'design-system-catalog' }: DsCatalogProps) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [tier, setTier] = useState(sp.get('tier') ?? ALL);
  const mainRef = useRef<HTMLElement>(null);

  /* Ghi bộ lọc vào URL (replaceState: không thêm lịch sử, không hỏi lại server mỗi phím gõ — như Asset) */
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (tier !== ALL) p.set('tier', tier);
    const next = p.toString();
    if (next === sp.toString()) return;
    window.history.replaceState(null, '', next ? `${pathname}?${next}` : pathname);
    mainRef.current?.scrollTo({ top: 0 }); // đổi bộ lọc → về đầu danh sách (đang cuộn giữa trang thì kết quả nằm trên khung nhìn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, tier]);

  const comps = useMemo(() => entries.filter((e) => e.kind === 'component'), [entries]);
  const hits = useMemo(
    () => comps.filter((e) => (tier === ALL || e.tier === tier) && (!q.trim() || matchQuery(`${e.name} ${e.slug} ${e.description} ${e.keywords}`, q))),
    [comps, q, tier],
  );
  const groups = tiers.map((t) => ({ ...t, items: hits.filter((e) => e.tier === t.id) })).filter((g) => g.items.length);

  const cards = (items: CatalogEntry[]) => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
      {items.map((e) => {
        const id = e.slug.replace(/\//g, '-');
        return (
          <li key={e.slug} data-id={`${dataId}-card-${id}`} className="group/card relative flex h-full flex-col gap-3 rounded-zen-2xl p-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-(--focus-ring)">
            {/* Demo nằm NGOÀI <a> (demo có link / nút riêng → lồng <a> lỗi hydrate); link phủ cả thẻ bằng after:inset-0 */}
            {e.thumbSrc ? (
              <FrameThumb src={e.thumbSrc} dataId={`${dataId}-thumb-${id}`} />
            ) : (
              <DocThumb slug={e.slug} demo={e.hasExamples && e.sections.some((s) => s.id === 'Demo') ? 'Demo' : ''} dataId={`${dataId}-thumb-${id}`} />
            )}
            <span className="flex flex-col gap-0.5 px-1">
              <Link data-id={`${dataId}-link-${id}`} href={`/design-system/${lib}/${e.slug}`} className="font-zen-medium zen-object-primary outline-none after:absolute after:inset-0 after:rounded-zen-2xl">
                {e.name}
              </Link>
              <span className="line-clamp-2 text-zen-body_sm zen-object-tertiary">{e.description}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <main ref={mainRef} data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-8 pt-8 pb-16">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <p className="text-zen-body_sm zen-object-tertiary">{libLabel}</p>
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-semibold zen-object-primary">
            Thư viện component
          </h2>
          <p className="text-zen-body_lg zen-object-secondary">
            {comps.length} component xếp theo tầng — mỗi thẻ có demo thật, bấm để xem cách dùng, props, a11y và ví dụ kèm code.
            {llmsHref && (
              <>
                {' '}AI đọc nhanh cả thư viện ở{' '}
                <a data-id={`${dataId}-llms`} href={llmsHref} target="_blank" rel="noopener noreferrer" className="font-zen-medium zen-object-brand-primary hover:underline">
                  llms.txt
                </a>
                .
              </>
            )}
          </p>
        </header>

        <div data-id={`${dataId}-filters`} className="sticky top-0 z-10 -mx-2 flex flex-wrap items-center gap-3 zen-bg-layer-2 px-2 py-2">
          <TextField
            dataId={`${dataId}-search`}
            className="min-w-60 flex-1"
            size="md"
            leadingIcon={IconSearchMdLine}
            placeholder="Tìm component — tên, công dụng, từ khoá…"
            aria-label="Tìm component"
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
            clearable
            onClear={() => setQ('')}
          />
          <Segmented
            dataId={`${dataId}-tier`}
            size="sm"
            aria-label="Lọc theo tầng"
            value={tier}
            onChange={setTier}
            options={[{ value: ALL, label: 'Tất cả' }, ...tiers.map((t) => ({ value: t.id, label: t.title }))]}
          />
        </div>

        {groups.length === 0 && (
          <p data-id={`${dataId}-empty`} className="py-16 text-center text-zen-body_md zen-object-tertiary">
            Không có component khớp “{q}”.
          </p>
        )}

        {groups.map((g) => (
          <section key={g.id} data-id={`${dataId}-group-${g.id}`} aria-labelledby={`${dataId}-group-${g.id}-title`} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 id={`${dataId}-group-${g.id}-title`} className="text-zen-heading_4 font-zen-semibold zen-object-primary">
                {g.title}
              </h3>
              <span className="text-zen-body_sm zen-object-tertiary">
                {g.no} · {g.items.length} · {g.hint}
              </span>
            </div>
            {[...new Set(g.items.map((e) => e.context ?? ''))].map((ctx) => {
              const items = g.items.filter((e) => (e.context ?? '') === ctx);
              if (!ctx) return <Fragment key="">{cards(items)}</Fragment>;
              return (
                <section key={ctx} data-id={`${dataId}-context-${ctx}`} aria-labelledby={`${dataId}-context-${ctx}-title`} className="flex flex-col gap-2 pt-2">
                  <h4 id={`${dataId}-context-${ctx}-title`} className="flex items-baseline gap-2 text-zen-body_lg font-zen-medium zen-object-primary">
                    {ctx}
                    <span className="text-zen-body_sm font-zen-regular zen-object-tertiary">{items.length}</span>
                  </h4>
                  {cards(items)}
                </section>
              );
            })}
          </section>
        ))}
      </div>
    </main>
  );
}

const THUMB_BOX = 'relative isolate h-40 overflow-hidden rounded-zen-xl border zen-border-neutral_pale zen-bg-neutral_pale';

/** Demo lỗi khi thu nhỏ → giữ khung trống, không làm vỡ cả trang tổng quan */
class ThumbBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[DsCatalog] demo nhỏ lỗi:', err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Demo nhỏ trên thẻ: chỉ nạp example khi thẻ cách khung nhìn ≤ 1 màn (chunk riêng từng comp — DocExample).
 *  `Thumb` (nếu examples.tsx có) ưu tiên hơn `Demo`. Thu 50%: dựng ở bề rộng 200% rồi scale — `transform` giữ phần tử `fixed` trong khung. */
function DocThumb({ slug, demo, dataId }: { slug: string; demo: string; dataId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const io = new IntersectionObserver((list) => list.some((x) => x.isIntersecting) && setShow(true), { rootMargin: '100% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [show]);

  return (
    <div ref={ref} data-id={dataId} aria-hidden className={THUMB_BOX}>
      {demo && show && (
        <ThumbBoundary>
          <Suspense fallback={<Skeleton block className="absolute inset-0 rounded-none!" />}>
            <div inert className="pointer-events-none absolute top-1/2 left-1/2 flex w-[200%] origin-center -translate-x-1/2 -translate-y-1/2 scale-50 flex-wrap items-center justify-center gap-4 p-6 select-none">
              <ThumbExample slug={slug} fallback={demo} />
            </div>
          </Suspense>
        </ThumbBoundary>
      )}
    </div>
  );
}

function ThumbExample({ slug, fallback }: { slug: string; fallback: string }) {
  return <DocExample slug={slug} id="Thumb" fallbackId={fallback} />;
}

/** Thẻ nhiều hơn trang component → trần riêng; chờ ngừng cuộn mới nạp để lướt nhanh không mở hàng loạt iframe */
const addThumb = createLiveSlots({ max: 24, preload: 300, settle: 120 });

/** Demo nhỏ trong iframe (ĐMX): khung rộng + cao 200% thu 50%, thẻ xa vùng nhìn gỡ iframe (Q3). Nền thẻ, không chấm (Q7) · không bắc cầu UI Annotate */
function FrameThumb({ src, dataId }: { src: string; dataId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    return addThumb(ref.current, (on) => {
      setLive(on);
      if (!on) setReady(false);
    });
  }, []);
  useEffect(() => {
    if (!live) return;
    const onMsg = (e: MessageEvent<PreviewMsg>) => {
      if (e.source === frameRef.current?.contentWindow && e.data?.source === PREVIEW_MSG && e.data.type === 'ready') setReady(true);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [live]);

  return (
    <div ref={ref} data-id={dataId} aria-hidden inert className={THUMB_BOX}>
      {live && (
        <iframe
          ref={frameRef}
          data-id={`${dataId}-frame`}
          title=""
          tabIndex={-1}
          src={src}
          className="pointer-events-none absolute top-0 left-0 size-[200%] origin-top-left scale-50 border-0 bg-transparent"
        />
      )}
      {!ready && <Skeleton block className="absolute inset-0 rounded-none!" />}
    </div>
  );
}
