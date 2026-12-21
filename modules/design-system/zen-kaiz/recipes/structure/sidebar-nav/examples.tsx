'use client';

import { useState } from 'react';
import { SidebarNav, type SidebarNavSection } from '@zen/recipes/structure/sidebar-nav/SidebarNav';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Badge } from '@zen/foundation/badge/Badge';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import {
  IconBell01Line,
  IconBell01Solid,
  IconBookOpenLine,
  IconBookOpenSolid,
  IconDataflow01Line,
  IconDataflow01Solid,
  IconHome02Line,
  IconHome02Solid,
  IconLightbulbLine,
  IconLightbulbSolid,
  IconPaletteLine,
  IconPaletteSolid,
  IconSettings01Line,
  IconSettings01Solid,
} from '@zen/foundation/icon/icons';

/* DỰNG — 4 tab của khung workspace */
const TABS: SidebarNavSection[] = [
  {
    id: 'main',
    items: [
      { id: 'overview', label: 'Tổng quan dự án', icon: IconHome02Line, iconActive: IconHome02Solid },
      { id: 'flow', label: 'Flow viewer', icon: IconDataflow01Line, iconActive: IconDataflow01Solid, badge: <Badge size="xs" tone="accent" variant="subtle">3</Badge> },
      { id: 'ds', label: 'Design System', icon: IconPaletteLine, iconActive: IconPaletteSolid },
      { id: 'research', label: 'Research', icon: IconLightbulbLine, iconActive: IconLightbulbSolid },
    ],
  },
];

const MORE: SidebarNavSection[] = [
  ...TABS,
  {
    id: 'other',
    label: 'Khác',
    items: [
      { id: 'docs', label: 'Tài liệu', icon: IconBookOpenLine, iconActive: IconBookOpenSolid },
      { id: 'noti', label: 'Thông báo', icon: IconBell01Line, iconActive: IconBell01Solid },
      { id: 'settings', label: 'Cài đặt', icon: IconSettings01Line, iconActive: IconSettings01Solid, disabled: true },
    ],
  },
];

/** Sidebar thu gọn được — bấm "Thu gọn" ở chân, rê vào icon để xem nhãn */
export function Demo() {
  const [value, setValue] = useState('flow');
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex h-120 w-[40rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-1" data-id="sidebar-nav-demo">
      <SidebarNav
        sections={MORE}
        value={value}
        onValueChange={setValue}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        header={(c) => <ZenLogo variant={c ? 'mark' : 'full'} size={28} />}
        footer={(c) => (
          <div className={c ? 'flex justify-center py-1' : 'flex items-center gap-3 px-3 py-1'}>
            <Avatar src="/zen/avatars/4.webp" name="Mai Trần" size="sm" />
            {!c && <span className="truncate text-zen-body_sm font-zen-medium">Mai Trần</span>}
          </div>
        )}
        dataId="sidebar-nav-demo-nav"
      />
      <div className="flex flex-1 items-center justify-center text-zen-body_md zen-object-tertiary" data-id="sidebar-nav-demo-main">
        Đang mở: {MORE.flatMap((s) => s.items).find((i) => i.id === value)?.label}
      </div>
    </div>
  );
}

/** 3 trạng thái cạnh nhau: mở rộng · thu gọn · rail */
export function Layouts() {
  const [value, setValue] = useState('overview');
  return (
    <div className="flex h-96 w-full max-w-3xl gap-4 overflow-x-auto" data-id="sidebar-nav-layouts">
      {(['expanded', 'collapsed', 'rail'] as const).map((k) => (
        <div key={k} className="flex flex-col gap-1">
          <span className="text-zen-body_sm zen-object-tertiary">{k === 'rail' ? 'layout="rail"' : k === 'collapsed' ? 'collapsed' : 'mặc định'}</span>
          <div className="min-h-0 flex-1 overflow-hidden rounded-zen-3xl border zen-border-neutral_pale">
            <SidebarNav
              sections={TABS}
              value={value}
              onValueChange={setValue}
              layout={k === 'rail' ? 'rail' : 'sidebar'}
              collapsed={k === 'collapsed'}
              header={(c) => <ZenLogo variant={c || k === 'rail' ? 'mark' : 'full'} size={28} />}
              dataId={`sidebar-nav-${k}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
