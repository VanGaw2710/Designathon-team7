'use client';

/**
 * DỰNG — rail trái 4 tab của workspace (ZEN FREE không có Sidebar/Navigation rail desktop).
 * D4 (PLAN §0): Tổng quan · Flow viewer · Design System · Research (ô thứ 4 chốt 2026-11-26). Ô thứ 5 UX Writing (/writing) — mọi repo, user chốt 2026-12-16.
 * Rail 64px (2026-11-22 user — wireframe gốc 80px thấy to), ô icon 48×48, ô đang chọn tô đậm. Nhãn tab: src/lib/tabs.ts.
 * QC 2026-11-29: rail TÁCH KHỎI canvas — cột sát mép trái cao hết màn, nền container + viền phải (không còn khối nổi ghép side panel).
 *   Đáy rail = nút thu / mở CHÍNH rail (mở rộng = hiện nhãn cạnh icon, nhớ ở prefs railExpanded, cờ `data-rail-expanded` trên <html>)
 *   + nút theme. Nút thu side panel dời vào đầu side panel (PanelToggle).
 *   Đợt sau: 2 nút đáy rail dựng y ô tab (hàng 48px, icon 24, nhãn hiện khi rail mở rộng — trước thiếu chữ) · nút thu / mở rail
 *   dùng lại icon layout-left (trước đổi sang chevron đôi — user thấy xấu).
 *   Đợt 7: bỏ viền phải · chừa ô logo đầu rail (hàng 48px) — logo mockup của template = ZEN Kaiz (ZenLogo), repo dự án thay logo của mình.
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactElement } from 'react';
import { Icon } from '@zen/foundation/icon/Icon';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import type { IconGlyph } from '@zen/foundation/icon/types';
import {
  IconBookOpenLine,
  IconBookOpenSolid,
  IconDataflow03Line,
  IconDataflow03Solid,
  IconHome02Line,
  IconHome02Solid,
  IconLayoutLeftLine,
  IconLayoutLeftSolid,
  IconPaletteLine,
  IconPaletteSolid,
  IconTypeSquareLine,
  IconTypeSquareSolid,
} from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { useThemeToggle } from '@zen/snowflake/workspace/theme-toggle/ThemeToggle';
import { TAB_LABEL, type TabId } from '@/lib/tabs';
import { applyRailExpanded, RAIL_EXPANDED_ATTR, writePrefs } from '@/lib/workspace-prefs';

/** `href` = gốc của tab (để tô ô đang chọn) — cũng là link khi layout không truyền `hrefs` */
type Tab = { id: TabId; href: string; label: string; icon: IconGlyph; iconActive: IconGlyph };

/** Hàng rail: ô 48px, icon 24, nhãn chỉ hiện khi rail mở rộng (biến thể rail-open:) — dùng cho ô tab lẫn 2 nút đáy */
const ROW = 'pressable flex h-12 w-full items-center gap-3 overflow-hidden rounded-zen-md px-3';
const ROW_IDLE = 'zen-object-secondary hover:zen-bg-neutral_flat_hover hover:zen-object-primary';
const LABEL = 'hidden truncate text-zen-body_md font-zen-medium rail-open:inline';

const TABS: Tab[] = [
  { id: 'overview', href: '/overview', label: TAB_LABEL['overview'], icon: IconHome02Line, iconActive: IconHome02Solid },
  { id: 'flow', href: '/flow', label: TAB_LABEL['flow'], icon: IconDataflow03Line, iconActive: IconDataflow03Solid },
  { id: 'design-system', href: '/design-system', label: TAB_LABEL['design-system'], icon: IconPaletteLine, iconActive: IconPaletteSolid },
  { id: 'research', href: '/research', label: TAB_LABEL['research'], icon: IconBookOpenLine, iconActive: IconBookOpenSolid },
  { id: 'writing', href: '/writing', label: TAB_LABEL['writing'], icon: IconTypeSquareLine, iconActive: IconTypeSquareSolid },
];

export type WorkspaceRailProps = {
  /** 2026-11-24 (user báo chuyển tab lag): link thẳng trang đích, vd /flow → /flow/01-kham-pha — bỏ bước redirect của trang gốc tab
   *  (mỗi bước = thêm 1 lượt hỏi server, ở dev 0,4–0,9s). Trang gốc tab vẫn redirect như cũ cho link gõ tay. */
  hrefs?: Partial<Record<TabId, string>>;
  /** Ô ẩn vì repo tắt module (package.json › workspace.modulesOff) — vd tắt research thì ẩn ô Research */
  hidden?: TabId[];
};

export function WorkspaceRail({ hrefs, hidden = [] }: WorkspaceRailProps) {
  const pathname = usePathname();
  // Cờ đã đặt trước hydrate (prefsInitScript) — state chỉ để đổi icon / nhãn nút + bỏ tooltip khi đã hiện nhãn
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setExpanded(document.documentElement.hasAttribute(RAIL_EXPANDED_ATTR)), []);
  const toggle = () => {
    const next = !expanded;
    applyRailExpanded(next);
    writePrefs({ railExpanded: next });
    setExpanded(next);
  };
  /** Rail đã hiện nhãn → bỏ tooltip (lặp chữ) */
  const tip = (label: string, id: string, child: ReactElement) =>
    expanded ? child : (
      <Tooltip content={label} side="right" dataId={id}>
        {child}
      </Tooltip>
    );
  const toggleLabel = expanded ? 'Thu gọn rail' : 'Mở rộng rail';
  const theme = useThemeToggle();

  return (
    <nav
      data-id="rail"
      data-chrome=""
      aria-label="Điều hướng workspace"
      className="relative z-10 flex w-16 shrink-0 flex-col gap-2 zen-bg-layer-3 p-2 transition-[width] duration-(--transition-duration-zen-fast) ease-zen-standard rail-open:w-52"
    >
      {/* QC 2026-11-29 (đợt 7): ô logo đầu rail — thu gọn chỉ biểu tượng, mở rộng thêm chữ
          Đợt 10: trả lại logo ZEN gốc màu đen (mark khi thu gọn, full khi mở rộng) — bỏ biểu tượng hồng + chữ "ZEN Kaiz" của đợt 8 */}
      <div data-id="rail-logo" className="mb-2 flex h-12 items-center overflow-hidden px-3">
        <ZenLogo dataId="rail-logo-mark" variant={expanded ? 'full' : 'mark'} size={24} />
      </div>
      <ul data-id="rail-tabs" className="flex flex-col gap-2">
        {TABS.filter((t) => !hidden.includes(t.id)).map((t) => {
          const active = pathname === t.href || pathname.startsWith(`${t.href}/`);
          return (
            <li key={t.id}>
              {tip(
                t.label,
                `rail-tab-${t.id}-tooltip`,
                <Link
                  data-id={`rail-tab-${t.id}`}
                  href={hrefs?.[t.id] ?? t.href}
                  aria-label={t.label}
                  aria-current={active ? 'page' : undefined}
                  className={cn(ROW, active ? 'zen-bg-neutral_subtle zen-object-primary' : ROW_IDLE)}
                >
                  <Icon glyph={active ? t.iconActive : t.icon} size={24} />
                  <span data-id={`rail-tab-${t.id}-label`} className={LABEL}>
                    {t.label}
                  </span>
                </Link>,
              )}
            </li>
          );
        })}
      </ul>
      <div data-id="rail-footer" className="mt-auto flex flex-col gap-2">
        {tip(
          theme.label,
          'rail-theme-toggle-tooltip',
          <button type="button" data-id="rail-theme-toggle" aria-label={theme.label} onClick={theme.toggle} className={cn(ROW, ROW_IDLE)}>
            <Icon glyph={theme.icon} size={24} />
            <span data-id="rail-theme-toggle-label" className={LABEL}>
              {theme.short}
            </span>
          </button>,
        )}
        {/* QC 2026-11-29: thu / mở chính rail (trước: thu side panel). Giữ data-id cũ */}
        {tip(
          toggleLabel,
          'rail-panel-toggle-tooltip',
          <button type="button" data-id="rail-panel-toggle" aria-label={toggleLabel} aria-expanded={expanded} onClick={toggle} className={cn(ROW, ROW_IDLE)}>
            <Icon glyph={expanded ? IconLayoutLeftSolid : IconLayoutLeftLine} size={24} />
            <span data-id="rail-panel-toggle-label" className={LABEL}>
              {toggleLabel}
            </span>
          </button>,
        )}
      </div>
    </nav>
  );
}
