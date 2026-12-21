'use client';

import { useState } from 'react';
import { AppShell } from '@zen/recipes/structure/app-shell/AppShell';
import { SidebarNav, type SidebarNavSection } from '@zen/recipes/structure/sidebar-nav/SidebarNav';
import { Header } from '@zen/recipes/structure/header/Header';
import { List } from '@zen/recipes/structure/list/List';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Badge } from '@zen/foundation/badge/Badge';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import {
  IconDataflow01Line,
  IconDataflow01Solid,
  IconHome02Line,
  IconHome02Solid,
  IconLayoutRightLine,
  IconLightbulbLine,
  IconLightbulbSolid,
  IconMenu01Line,
  IconPaletteLine,
  IconPaletteSolid,
  IconShare01Line,
} from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const TABS: SidebarNavSection[] = [
  {
    id: 'main',
    items: [
      { id: 'overview', label: 'Tổng quan dự án', icon: IconHome02Line, iconActive: IconHome02Solid },
      { id: 'flow', label: 'Flow viewer', icon: IconDataflow01Line, iconActive: IconDataflow01Solid },
      { id: 'ds', label: 'Design System', icon: IconPaletteLine, iconActive: IconPaletteSolid },
      { id: 'research', label: 'Research', icon: IconLightbulbLine, iconActive: IconLightbulbSolid },
    ],
  },
];
const SCREENS = [
  { id: 'home', title: 'Trang chủ', subtitle: '390 × 844 · 3 ghi chú', status: 'Xong' },
  { id: 'plp', title: 'Danh mục', subtitle: '390 × 844', status: 'Đang dựng' },
  { id: 'pdp', title: 'Chi tiết sản phẩm', subtitle: '390 × 844 · 1 ghi chú', status: 'Đang dựng' },
  { id: 'cart', title: 'Giỏ hàng', subtitle: '390 × 844', status: 'Chưa làm' },
];
/* Bề rộng cố định — khung xem trước docs co theo nội dung nên w-full không có tác dụng */
const WIDTHS = { wide: 'w-[64rem]', mid: 'w-[36rem]', narrow: 'w-[22rem]' } as const;

/** Khung workspace thu nhỏ — đổi bề rộng để thấy rail thành Drawer trái, inspector thành Drawer phủ / BottomSheet */
export function Demo() {
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  const [tab, setTab] = useState('flow');
  const [picked, setPicked] = useState('plp');
  const [inspector, setInspector] = useState(true);
  const screen = SCREENS.find((s) => s.id === picked)!;
  return (
    <div className="flex max-w-full flex-col items-start gap-3" data-id="app-shell-demo">
      <Segmented
        value={w}
        onChange={(v) => setW(v as keyof typeof WIDTHS)}
        options={[
          { value: 'wide', label: '64rem' },
          { value: 'mid', label: '36rem' },
          { value: 'narrow', label: '22rem' },
        ]}
      />
      <div className={`${WIDTHS[w]} max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale transition-[width] duration-(--transition-duration-zen-base) ease-zen-standard`}>
        <AppShell
          className="h-140"
          compactBelow={720}
          sidebar={<SidebarNav layout="rail" sections={TABS} value={tab} onValueChange={setTab} header={<ZenLogo variant="mark" size={28} />} dataId="app-shell-demo-rail" />}
          header={({ compact, openNav }) => (
            <Header
              leading={compact ? <IconButton icon={IconMenu01Line} label="Mở điều hướng" level="flat" size="sm" onClick={openNav} dataId="app-shell-demo-menu" /> : undefined}
              title="Luồng mua hàng"
              actions={[{ id: 'share', label: 'Chia sẻ', icon: IconShare01Line, onSelect: () => {}, primary: true }]}
              trailing={<IconButton icon={IconLayoutRightLine} label={inspector ? 'Ẩn inspector' : 'Hiện inspector'} level={inspector ? 'secondary' : 'flat'} size="sm" onClick={() => setInspector((o) => !o)} dataId="app-shell-demo-inspector-toggle" />}
              dataId="app-shell-demo-header"
            />
          )}
          inspector={
            <dl className="flex flex-col gap-3 text-zen-body_sm">
              <div className="flex justify-between"><dt className="zen-object-tertiary">Trạng thái</dt><dd>{screen.status}</dd></div>
              <div className="flex justify-between"><dt className="zen-object-tertiary">Khổ</dt><dd>390 × 844</dd></div>
            </dl>
          }
          inspectorOpen={inspector}
          onInspectorOpenChange={setInspector}
          inspectorTitle={screen.title}
          dataId="app-shell-demo-shell"
        >
          <div className="p-4">
            <List
              selection="single"
              value={picked}
              onValueChange={(id) => { setPicked(id); setInspector(true); }}
              items={SCREENS.map((s) => ({ id: s.id, title: s.title, subtitle: s.subtitle, trailing: <Badge size="sm" tone={s.status === 'Xong' ? 'green' : s.status === 'Đang dựng' ? 'orange' : 'neutral'} variant="subtle">{s.status}</Badge> }))}
              label="Màn của luồng"
              dataId="app-shell-demo-list"
            />
          </div>
        </AppShell>
      </div>
      <p className="text-zen-body_sm zen-object-tertiary">Bấm Tab ngay đầu khung để thấy link &quot;Bỏ qua tới nội dung chính&quot;.</p>
    </div>
  );
}
