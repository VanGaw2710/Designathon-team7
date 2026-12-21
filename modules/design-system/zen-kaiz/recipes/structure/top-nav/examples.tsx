'use client';

import { useState } from 'react';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { Header } from '@zen/recipes/structure/header/Header';
import { TopNav, type TopNavItem } from '@zen/recipes/structure/top-nav/TopNav';

const ITEMS: TopNavItem[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'flow', label: 'Flow viewer' },
  {
    id: 'ds',
    label: 'Design System',
    children: [
      { id: 'ds-dmx', label: 'DS ĐMX' },
      { id: 'ds-zen', label: 'ZEN Kaiz' },
    ],
  },
  { id: 'research', label: 'Research' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'settings', label: 'Cài đặt' },
];

const WIDTHS = { wide: 'w-[36rem]', mid: 'w-[26rem]', narrow: 'w-[18rem]' } as const;

/** Kéo hẹp khung → mục cuối dồn vào "Thêm" (đo chỗ thật, không theo breakpoint); chọn mục con DS ĐMX → mục cha sáng */
export function Demo() {
  const [v, setV] = useState('flow');
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  return (
    <div className="flex flex-col gap-3" data-id="top-nav-demo">
      <Segmented
        size="sm"
        value={w}
        onChange={(x) => setW(x as keyof typeof WIDTHS)}
        options={[
          { value: 'wide', label: '36rem' },
          { value: 'mid', label: '26rem' },
          { value: 'narrow', label: '18rem' },
        ]}
      />
      <div className={`${WIDTHS[w]} flex max-w-full items-center gap-3 rounded-zen-md border zen-border-neutral_pale zen-bg-layer-2 px-3 transition-[width] duration-(--transition-duration-zen-base) ease-zen-standard`}>
        <ZenLogo variant="mark" size={20} />
        <TopNav items={ITEMS} value={v} onValueChange={setV} dataId="top-nav-demo-nav" />
      </div>
    </div>
  );
}

/** Trong slot nav của Header (Header ẩn nav khi khung < 42rem — mở tab preview riêng để xem bản rộng) */
export function InHeader() {
  const [v, setV] = useState('overview');
  return (
    <div className="w-[56rem] max-w-full overflow-hidden rounded-zen-md border zen-border-neutral_pale" data-id="top-nav-in-header">
      <Header
        leading={<ZenLogo variant="mark" size={24} />}
        title="Workspace"
        nav={<TopNav items={ITEMS} value={v} onValueChange={setV} dataId="top-nav-in-header-nav" />}
        trailing={<Avatar src="/zen/avatars/4.webp" name="Mai Trần" size="sm" />}
        dataId="top-nav-in-header-bar"
      />
    </div>
  );
}

/** Đứng riêng (không Header) · mục có icon · mục disabled */
export function Standalone() {
  const [v, setV] = useState('a');
  return (
    <div className="w-[36rem] border-b zen-border-neutral_pale" data-id="top-nav-standalone">
      <TopNav
        items={[
          { id: 'a', label: 'Màn' },
          { id: 'b', label: 'Ghi chú' },
          { id: 'c', label: 'Lịch sử' },
          { id: 'd', label: 'Xuất bản', disabled: true },
        ]}
        value={v}
        onValueChange={setV}
        label="Mục của luồng"
        dataId="top-nav-standalone-nav"
      />
    </div>
  );
}
