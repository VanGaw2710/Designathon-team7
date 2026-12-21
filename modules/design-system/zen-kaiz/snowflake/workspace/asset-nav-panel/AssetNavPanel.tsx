'use client';

/**
 * DỰNG — thân side panel chế độ Asset (PLAN §5.11 B — mẫu Asset của thầy): ô tìm "Tìm tên file…" (phím `/`) → cây `Tất cả N` → nhóm
 * (ZEN Kaiz · Dự án — chevron thu / mở + số) → loại (Icon · Ảnh demo · Font · Ảnh). Kẻ dọc nối cấp như FlowPanel v3 (NavTree).
 * Mục đang lọc nền brand nhạt. Đang tìm → số trên cây = số khớp.
 * Lọc ghi vào query `?nhom=&loai=&q=` (writeAssetFilter — history.replaceState, Next đồng bộ useSearchParams, không hỏi lại server);
 * AssetGrid đọc cùng query. Ô tìm ghi URL sau DEBOUNCE ms (Safari chặn > 100 lần replaceState / 30 giây).
 */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@zen/lib/cn';
import { NavBranch, NavChevron, NAV_ROW } from '@zen/snowflake/workspace/nav-tree/NavTree';
import { PanelSearch } from '@zen/snowflake/workspace/panel-search/PanelSearch';
import { ICON_ITEMS } from '@/lib/asset-icons';
import { assetTree, fmtCount, matchAsset, readAssetFilter, writeAssetFilter } from '@/lib/ds-nav';
import type { AssetItem } from '@/lib/store/ds-assets';

const DEBOUNCE = 200;

export type AssetNavPanelProps = { assets: AssetItem[]; dataId?: string };

export function AssetNavPanel({ assets, dataId = 'design-system-panel' }: AssetNavPanelProps) {
  const f = readAssetFilter(useSearchParams());
  const all = useMemo(() => [...ICON_ITEMS, ...assets], [assets]);
  const full = useMemo(() => assetTree(all), [all]);

  /* Ô tìm: gõ → state ngay, URL sau DEBOUNCE · URL đổi từ nơi khác (Xoá lọc, reload) → cập nhật ô */
  const [q, setQ] = useState(f.q);
  useEffect(() => setQ((cur) => (cur.trim() === f.q.trim() ? cur : f.q)), [f.q]);
  useEffect(() => {
    if (q === f.q) return;
    const t = setTimeout(() => writeAssetFilter({ ...f, q }), DEBOUNCE);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const searching = !!q.trim();
  const matched = useMemo(() => (searching ? assetTree(all.filter((a) => matchAsset(a, q))) : full), [all, full, q, searching]);
  const n = (group?: string, kind?: string) => {
    const g = group ? matched.groups.find((x) => x.id === group) : undefined;
    if (!group) return matched.total;
    if (!kind) return g?.count ?? 0;
    return g?.kinds.find((k) => k.id === kind)?.count ?? 0;
  };

  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) =>
    setClosed((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const select = (group = '', kind = '') => writeAssetFilter({ group, kind, q });

  const row = (id: string, active: boolean, label: string, count: number, onClick: () => void, strong?: boolean) => (
    <button
      type="button"
      data-id={`${dataId}-filter-${id}`}
      aria-current={active ? 'true' : undefined}
      onClick={onClick}
      className={cn(NAV_ROW.base, 'text-zen-body_md', active ? NAV_ROW.active : NAV_ROW.idle, !count && !active && 'opacity-60')}
    >
      <span className={cn('min-w-0 truncate', strong && 'font-zen-medium zen-object-primary')}>{label}</span>
      <span className={NAV_ROW.count}>{fmtCount(count)}</span>
    </button>
  );

  return (
    <>
      <PanelSearch dataId={`${dataId}-search`} value={q} onChange={setQ} placeholder="Tìm tên file…" count={matched.total} />
      <nav data-id={`${dataId}-nav`} aria-label="Lọc asset" className="px-3 pb-3 pt-1">
        <ul data-id={`${dataId}-groups`} className="flex flex-col gap-0.5">
          <li>{row('all', !f.group && !f.kind, 'Tất cả', n(), () => select(), true)}</li>
          {full.groups.map((g) => {
            const open = searching || !closed.has(g.id);
            return (
              <li key={g.id} data-id={`${dataId}-group-${g.id}`}>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    data-id={`${dataId}-group-${g.id}-toggle`}
                    aria-expanded={open}
                    aria-label={`${open ? 'Thu' : 'Mở'} nhóm ${g.label}`}
                    onClick={() => toggle(g.id)}
                    className="flex shrink-0 items-center rounded-zen-sm p-1.5 zen-object-secondary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover"
                  >
                    <NavChevron open={open} />
                  </button>
                  {row(g.id, f.group === g.id && !f.kind, g.label, n(g.id), () => select(g.id), true)}
                </div>
                <NavBranch open={open} dataId={`${dataId}-group-${g.id}-kinds`}>
                  {g.kinds.map((k) => (
                    <li key={k.id}>{row(`${g.id}-${k.id}`, f.group === g.id && f.kind === k.id, k.label, n(g.id, k.id), () => select(g.id, k.id))}</li>
                  ))}
                </NavBranch>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
