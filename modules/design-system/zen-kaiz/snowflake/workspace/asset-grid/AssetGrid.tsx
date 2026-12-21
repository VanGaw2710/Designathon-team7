'use client';

/**
 * DỰNG — vùng giữa chế độ Asset (PLAN §5.11 B — mẫu Asset của thầy): đầu `Tất cả · N asset` + dropdown `Nhóm` → lưới ô vuông
 * (xem trước giữa ô + tên dưới, tối đa 2 dòng). Không có cột phải.
 * Bấm ô = chép (icon → `<Icon glyph={IconXxx} />` · ảnh → link /zen/… /assets/… · font → biến CSS) + báo "Đã chép" trên ô và ở đầu vùng.
 * Lọc đọc query `?nhom=&loai=&q=` (AssetNavPanel ghi; dropdown Nhóm ghi `nhom`, bỏ `loai`). Xếp theo cây, mỗi nhóm › loại 1 khối có tiêu đề.
 * Chưa chọn loại và không tìm (Tất cả / 1 nhóm) → mỗi loại xem trước PREVIEW ô + "Xem tất cả" (khỏi cuộn qua 1.585 icon mới tới ảnh).
 * Nạp dần: hiện STEP ô, chạm gần đáy (IntersectionObserver) hoặc bấm "Xem thêm" → thêm STEP ô.
 * Cả bộ icon (src/lib/asset-icons.ts) chỉ nằm ở chunk trang này — next.config.ts › luật `?all`.
 * Ảnh vector (svg) nằm trên nền trắng cố định (bg-white-solid), tên có "white" (logo trắng) trên nền đen cố định (bg-black-solid) — 2 token
 * không đảo theo Dark → logo đen / trắng đều thấy ở cả 2 theme.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine, IconChevronDownLine, IconChevronRight01Line, IconImageLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { PopoverMenu } from '@zen/foundation/popover-menu/PopoverMenu';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { ICON_GLYPHS, ICON_ITEMS } from '@/lib/asset-icons';
import { ASSET_GROUPS, fmtCount, matchAsset, readAssetFilter, writeAssetFilter } from '@/lib/ds-nav';
import type { AssetItem } from '@/lib/store/ds-assets';

const STEP = 160;
const PREVIEW = 40;
const COPIED_MS = 1500;

type Section = { key: string; group: string; kind: string; title: string[]; items: AssetItem[] };

export type AssetGridProps = { assets: AssetItem[]; dataId?: string };

export function AssetGrid({ assets, dataId = 'design-system-asset' }: AssetGridProps) {
  const f = readAssetFilter(useSearchParams());
  const all = useMemo(() => [...ICON_ITEMS, ...assets], [assets]);
  const groupLabel = (id: string) => ASSET_GROUPS.find((g) => g.id === id)?.label ?? id;
  const kindLabel = (g: string, k: string) => ASSET_GROUPS.find((x) => x.id === g)?.kinds.find((x) => x.id === k)?.label ?? k;

  const sections = useMemo(() => {
    const out: Section[] = [];
    for (const g of ASSET_GROUPS) {
      if (f.group && f.group !== g.id) continue;
      for (const k of g.kinds) {
        if (f.kind && f.kind !== k.id) continue;
        const items = all.filter((a) => a.group === g.id && a.kind === k.id && (!f.q.trim() || matchAsset(a, f.q)));
        if (items.length) out.push({ key: `${g.id}-${k.id}`, group: g.id, kind: k.id, title: [g.label, k.label], items });
      }
    }
    return out;
  }, [all, f.group, f.kind, f.q]);
  const count = sections.reduce((n, s) => n + s.items.length, 0);
  const overview = !f.kind && !f.q.trim();

  /* Nạp dần — đổi bộ lọc thì về STEP ô đầu + cuộn lên đầu */
  const filterKey = `${f.group}|${f.kind}|${f.q}`;
  const [limit, setLimit] = useState(STEP);
  const scrollRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setLimit(STEP);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [filterKey]);
  const visible = overview ? sections.reduce((n, s) => n + Math.min(s.items.length, PREVIEW), 0) : count;
  const hasMore = !overview && limit < count;
  useEffect(() => {
    const el = moreRef.current;
    if (!el || !hasMore) return;
    // Tạo lại observer mỗi lần thêm ô → nếu mốc vẫn trong vùng nhìn thì nạp tiếp ngay
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLimit((l) => l + STEP), { root: scrollRef.current, rootMargin: '0px 0px 50% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [limit, hasMore]);

  /* Chép + báo */
  const [copied, setCopied] = useState<AssetItem | null>(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), COPIED_MS);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = async (a: AssetItem) => {
    try {
      await navigator.clipboard.writeText(a.copy);
      setCopied(a);
    } catch {
      /* clipboard bị chặn */
    }
  };

  const crumb = f.group ? [groupLabel(f.group), ...(f.kind ? [kindLabel(f.group, f.kind)] : [])] : f.kind ? [kindLabel('zen-kaiz', f.kind)] : ['Tất cả'];
  const trail = (parts: string[]) =>
    parts.map((p, i) => (
      <span key={p + i} className="inline-flex min-w-0 items-center gap-1">
        {i > 0 && <Icon glyph={IconChevronRight01Line} size={16} className="zen-object-tertiary" />}
        <span className="truncate">{p}</span>
      </span>
    ));

  let budget = limit;
  return (
    <main data-id={dataId} className="ws-float flex min-w-0 flex-1 flex-col overflow-hidden">
      <header data-id={`${dataId}-head`} className="flex items-center gap-3 border-b px-6 py-3">
        <h2 data-id={`${dataId}-title`} className="flex min-w-0 items-center gap-1 text-zen-body_md font-zen-bold zen-object-primary">
          {trail(crumb)}
          <span className="shrink-0 font-zen-regular zen-object-tertiary">· {fmtCount(count)} asset</span>
        </h2>
        <span role="status" data-id={`${dataId}-copied`} className="min-w-0">
          {copied && (
            <Badge dataId={`${dataId}-copied-badge`} size="sm" tone="green" icon={IconCheckLine} className="max-w-full">
              <span className="truncate font-mono">Đã chép {copied.copy}</span>
            </Badge>
          )}
        </span>
        <div className="ml-auto shrink-0">
          <PopoverMenu
            dataId={`${dataId}-group`}
            label="Chọn nhóm asset"
            align="end"
            trigger={
              <Button dataId={`${dataId}-group-trigger`} size="sm" level="tertiary" trailingIcon={IconChevronDownLine}>
                Nhóm: {f.group ? groupLabel(f.group) : 'Tất cả'}
              </Button>
            }
            groups={[
              [{ id: '', label: 'Tất cả' }, ...ASSET_GROUPS].map((g) => ({
                id: g.id || 'all',
                label: g.label,
                icon: g.id === f.group ? IconCheckLine : undefined,
                onSelect: () => writeAssetFilter({ group: g.id, kind: '', q: f.q }),
              })),
            ]}
          />
        </div>
      </header>

      <div ref={scrollRef} data-id={`${dataId}-body`} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {!count && (
          <EmptyState
            dataId={`${dataId}-empty`}
            className="py-12"
            size="sm"
            icon={IconImageLine}
            title="Không có asset nào khớp"
            description="Thử từ khoá khác hoặc bỏ lọc nhóm / loại."
            actions={
              <Button dataId={`${dataId}-clear`} size="sm" level="secondary" onClick={() => writeAssetFilter({ group: '', kind: '', q: '' })}>
                Xoá lọc
              </Button>
            }
          />
        )}
        {sections.map((s) => {
          if (budget <= 0) return null;
          const cap = overview ? Math.min(s.items.length, PREVIEW) : Math.min(s.items.length, budget);
          budget -= cap;
          return (
            <section key={s.key} data-id={`${dataId}-section-${s.key}`} className="pt-5">
              <div className="flex items-center gap-2 pb-3">
                <h3 className="flex min-w-0 items-center gap-1 text-zen-body_sm font-zen-medium zen-object-secondary">
                  {trail(s.title)}
                  <span className="shrink-0 font-zen-regular tabular-nums zen-object-tertiary">{fmtCount(s.items.length)}</span>
                </h3>
                {overview && s.items.length > PREVIEW && (
                  <span className="ml-auto">
                    <Button dataId={`${dataId}-section-${s.key}-all`} size="sm" level="tertiary" onClick={() => writeAssetFilter({ group: s.group, kind: s.kind, q: '' })}>
                      Xem tất cả {fmtCount(s.items.length)}
                    </Button>
                  </span>
                )}
              </div>
              <ul data-id={`${dataId}-grid-${s.key}`} className="grid grid-cols-[repeat(auto-fill,minmax(var(--zen-dm-88),1fr))] gap-x-3 gap-y-4">
                {s.items.slice(0, cap).map((a) => (
                  <li key={a.id}>
                    <Tile a={a} copied={copied?.id === a.id} onCopy={() => copy(a)} dataId={`${dataId}-item-${a.id}`} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {hasMore && (
          <div ref={moreRef} data-id={`${dataId}-more`} className="flex justify-center pt-6">
            <Button dataId={`${dataId}-more-btn`} size="sm" level="tertiary" onClick={() => setLimit((l) => l + STEP)}>
              Xem thêm {fmtCount(Math.min(STEP, count - limit))} · còn {fmtCount(count - Math.min(limit, visible))}
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}

function Tile({ a, copied, onCopy, dataId }: { a: AssetItem; copied: boolean; onCopy: () => void; dataId: string }) {
  const glyph = a.kind === 'icon' ? ICON_GLYPHS[a.id] : undefined;
  const photo = a.kind === 'anh' && !/\.svg$/i.test(a.src ?? '');
  const onDark = a.kind === 'anh' && /(^|[-_./])white([-_.]|$)/i.test(a.name);
  return (
    <button
      type="button"
      data-id={dataId}
      title={`${a.name}${a.hint ? ` — ${a.hint}` : ''}\nBấm để chép: ${a.copy}`}
      onClick={onCopy}
      className="group/tile pressable flex w-full flex-col items-center gap-1.5 text-center"
    >
      <span
        className={cn(
          'relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard group-hover/tile:zen-border-neutral_subtle_hover',
          onDark ? 'zen-bg-black' : a.kind === 'anh' && !photo ? 'zen-bg-white' : 'zen-bg-layer-3',
        )}
      >
        {glyph && <Icon glyph={glyph} size={24} className="zen-object-primary" />}
        {a.kind === 'anh' && a.src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.src} alt="" loading="lazy" decoding="async" className={cn('size-full', photo ? 'object-cover' : 'object-contain p-3')} />
        )}
        {a.kind === 'font' && (
          <span className="text-zen-heading_3 zen-object-primary" style={{ fontFamily: a.font }}>
            Aa
          </span>
        )}
        {copied && (
          <span data-id={`${dataId}-copied`} className="absolute inset-x-1 bottom-1 flex justify-center">
            <Badge size="xs" tone="green" icon={IconCheckLine}>
              Đã chép
            </Badge>
          </span>
        )}
      </span>
      <span className="line-clamp-2 w-full text-zen-body_sm zen-object-secondary wrap-anywhere">{a.name}</span>
    </button>
  );
}
