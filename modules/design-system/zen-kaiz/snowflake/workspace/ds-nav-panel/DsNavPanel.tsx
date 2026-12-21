'use client';

/**
 * DỰNG — thân side panel tab Design System, DÙNG CHUNG mọi thư viện. v2 (2026-11-29, PLAN §5.11 A — mẫu DS của thầy):
 *   Ô tìm (PanelSearch, phím `/`) → tab tầng có số (ZEN Tabs: `Bắt đầu 4 · Foundation 12 · Components 37`; mặc định = tầng chứa trang đang xem,
 *   đổi tab không rời trang) → cây kẻ dọc nối cấp như FlowPanel v3 (NavTree): TẦNG (chữ hoa + số) → nhóm (chevron + số — `sections` của DS,
 *   vd ZEN Components theo cấp Atom · Molecule · Organism) → trang. Tầng không chia nhóm (Bắt đầu · Foundation) = danh sách phẳng.
 *   Trang đang xem: nền brand nhạt (như màn đang xem ở Flow v3). Mở sẵn: tầng + nhóm chứa trang đang xem.
 *   Đang tìm: tìm MỌI tầng (tên · keywords · nhóm · tầng, bỏ dấu), ẩn tab, kết quả nhóm theo tầng, mở hết nhánh.
 *   Ô tìm đặt TRÊN tab (thầy: tab trên ô tìm) — tab ẩn lúc tìm thì ô tìm không nhảy chỗ.
 * Dữ liệu DsNavTier[] (src/lib/ds-nav.ts — adapter từng DS gom về 3 tầng). Công tắc `Thư viện | Asset` (DsModeSwitch) ở slot `toolbar`
 * của SidePanel, thống kê (PanelStats) ở `footer` — trang truyền vào.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tabs } from '@zen/foundation/tabs/Tabs';
import { cn } from '@zen/lib/cn';
import { LinkPending } from '@zen/snowflake/workspace/link-pending/LinkPending';
import { NavBranch, NavToggle, NAV_ROW } from '@zen/snowflake/workspace/nav-tree/NavTree';
import { PanelSearch } from '@zen/snowflake/workspace/panel-search/PanelSearch';
import type { DsNavItem, DsNavSection, DsNavTier } from '@/lib/ds-nav';
import { matchQuery } from '@/lib/format';

const total = (t: DsNavTier) => t.sections.reduce((n, s) => n + s.items.length, 0);

export type DsNavPanelProps = {
  tiers: DsNavTier[];
  placeholder?: string;
  /** aria-label của mục lục */
  label?: string;
  /** Tab tầng ở đầu panel (ZEN 3 tầng). false = cây đủ mọi tầng, không tab — ĐMX 8 nhánh không vừa 1 hàng tab (P7) */
  tabs?: boolean;
  dataId?: string;
};

export function DsNavPanel({ tiers, placeholder = 'Tìm component, token…', label = 'Mục lục design system', tabs = true, dataId = 'design-system-panel' }: DsNavPanelProps) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  const hasActive = (s: DsNavSection) => s.items.some((i) => i.href === pathname);
  const activeTier = tiers.find((t) => t.sections.some(hasActive))?.id ?? tiers[0]?.id ?? '';
  const activeSection = tiers.flatMap((t) => t.sections).find(hasActive)?.id;

  const [tier, setTier] = useState(activeTier);
  // Sang trang ở tầng khác (Trước / Tiếp, link trong bài) → tab theo trang đang xem
  useEffect(() => setTier(activeTier), [activeTier]);

  const [q, setQ] = useState('');
  const searching = !!q.trim();
  const shown = useMemo(
    () =>
      searching
        ? tiers
            .map((t) => ({
              ...t,
              sections: t.sections
                .map((s) => ({ ...s, items: s.items.filter((i) => matchQuery(`${i.name} ${i.keywords ?? ''} ${s.title ?? ''} ${t.title}`, q)) }))
                .filter((s) => s.items.length),
            }))
            .filter((t) => t.sections.length)
        : tabs
          ? tiers.filter((t) => t.id === tier)
          : tiers,
    [tiers, q, searching, tier],
  );

  /* Mở / đóng: mặc định mở mọi tầng + nhóm chứa trang đang xem; `flip` = nhánh người dùng đã bấm đổi. Đang tìm → mở hết */
  const [flip, setFlip] = useState<Set<string>>(() => new Set());
  const isOpen = (key: string) => searching || (key.startsWith('t:') || key === `s:${activeSection}`) !== flip.has(key);
  const toggle = (key: string) =>
    setFlip((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  /* Đổi tab / sang trang: trang đang xem trong tầm nhìn, tầng khác → về đầu danh sách */
  useEffect(() => {
    if (searching) return;
    const cur = navRef.current?.querySelector('[aria-current="page"]');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
    else navRef.current?.parentElement?.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, pathname]);

  const itemNode = (i: DsNavItem) => {
    const active = i.href === pathname;
    return (
      <li key={i.href}>
        <Link
          data-id={`${dataId}-item-${i.id}`}
          href={i.href}
          title={i.name}
          aria-current={active ? 'page' : undefined}
          className={cn(NAV_ROW.base, 'scroll-mt-24 text-zen-body_md', active ? NAV_ROW.active : NAV_ROW.idle)}
        >
          <span className="min-w-0 truncate">{i.name}</span>
          <LinkPending dataId={`${dataId}-item-${i.id}-pending`} />
        </Link>
      </li>
    );
  };

  const sectionNode = (s: DsNavSection) => {
    const key = `s:${s.id}`;
    const open = isOpen(key);
    return (
      <li key={s.id} data-id={`${dataId}-section-${s.id}`}>
        <NavToggle open={open} onToggle={() => toggle(key)} dataId={`${dataId}-section-${s.id}-toggle`} title={s.title ?? ''}>
          <span className="min-w-0 truncate text-zen-body_md font-zen-medium zen-object-primary">{s.title}</span>
          <span className={NAV_ROW.count}>{s.items.length}</span>
        </NavToggle>
        <NavBranch open={open} dataId={`${dataId}-list-${s.id}`}>
          {s.items.map(itemNode)}
        </NavBranch>
      </li>
    );
  };

  const count = shown.reduce((n, t) => n + total(t), 0);

  return (
    <>
      <div data-id={`${dataId}-head`} className="sticky top-0 z-10 zen-bg-layer-3">
        <PanelSearch dataId={`${dataId}-search`} value={q} onChange={setQ} placeholder={placeholder} count={count} />
        {!searching && tabs && tiers.length > 1 && (
          // px-3 (không px-4): 3 tab vừa panel mặc định 307 — Tabs ZEN cố định gap-6
          <div className="px-3">
            <Tabs
              dataId={`${dataId}-tiers`}
              aria-label="Tầng"
              size="sm"
              value={tier}
              onChange={setTier}
              items={tiers.map((t) => ({
                value: t.id,
                label: (
                  <>
                    {t.title}
                    <span className="pl-0.5 font-zen-regular tabular-nums zen-object-tertiary">{total(t)}</span>
                  </>
                ),
              }))}
            />
          </div>
        )}
      </div>
      <nav ref={navRef} data-id={`${dataId}-nav`} aria-label={label} className="px-3 pb-3 pt-2">
        <ul data-id={`${dataId}-groups`} className="flex flex-col gap-0.5">
          {shown.map((t) => {
            const key = `t:${t.id}`;
            const open = isOpen(key);
            const flat = t.sections.length === 1 && !t.sections[0].title;
            return (
              <li key={t.id} data-id={`${dataId}-tier-${t.id}`}>
                <NavToggle open={open} onToggle={() => toggle(key)} dataId={`${dataId}-tier-${t.id}-toggle`} title={t.title}>
                  <span className={NAV_ROW.caps}>{t.title}</span>
                  <span className={NAV_ROW.count}>{total(t)}</span>
                </NavToggle>
                {/* data-id giữ như v1: tầng phẳng = `-list-{section}` · tầng có nhóm = `-{tầng}-groups` */}
                <NavBranch open={open} dataId={flat ? `${dataId}-list-${t.sections[0].id}` : `${dataId}-${t.id}-groups`}>
                  {flat ? t.sections[0].items.map(itemNode) : t.sections.map(sectionNode)}
                  {!t.sections.length && (
                    <li data-id={`${dataId}-tier-${t.id}-empty`} className="px-2 py-1 text-zen-body_sm zen-object-tertiary">
                      Chưa có component
                    </li>
                  )}
                </NavBranch>
              </li>
            );
          })}
        </ul>
        {searching && !count && (
          <p data-id={`${dataId}-empty`} className="px-2 py-3 text-zen-body_sm zen-object-tertiary">
            Không có trang nào khớp.
          </p>
        )}
      </nav>
    </>
  );
}
