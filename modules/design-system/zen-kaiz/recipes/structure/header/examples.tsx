'use client';

import { useState } from 'react';
import { Header, type HeaderAction } from '@zen/recipes/structure/header/Header';
import { Breadcrumbs } from '@zen/foundation/breadcrumbs/Breadcrumbs';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Tabs } from '@zen/foundation/tabs/Tabs';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { IconBell01Line, IconDownload01Line, IconEdit01Line, IconEyeLine, IconShare01Line } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const ACTIONS: HeaderAction[] = [
  { id: 'preview', label: 'Xem trước', icon: IconEyeLine, onSelect: () => {} },
  { id: 'export', label: 'Xuất', icon: IconDownload01Line, onSelect: () => {} },
  { id: 'share', label: 'Chia sẻ', icon: IconShare01Line, onSelect: () => {}, primary: true },
];

/* Bề rộng cố định — khung xem trước docs co theo nội dung nên w-full không có tác dụng */
const WIDTHS = { wide: 'w-[56rem]', mid: 'w-[45rem]', narrow: 'w-[24rem]' } as const;

/** Đổi bề rộng khung — < 48rem nút phụ gom vào "…", < 42rem ẩn nav */
export function Demo() {
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  const [tab, setTab] = useState('screens');
  return (
    <div className="flex max-w-full flex-col items-start gap-3" data-id="header-demo">
      <Segmented
        value={w}
        onChange={(v) => setW(v as keyof typeof WIDTHS)}
        options={[
          { value: 'wide', label: '56rem' },
          { value: 'mid', label: '45rem' },
          { value: 'narrow', label: '24rem' },
        ]}
      />
      <div className={`${WIDTHS[w]} max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale transition-[width] duration-(--transition-duration-zen-base) ease-zen-standard`}>
        <Header
          breadcrumb={<Breadcrumbs items={[{ label: 'Flow viewer', onClick: () => {} }, { label: 'Mua hàng' }]} homeIcon={false} />}
          title="Luồng mua hàng"
          nav={
            <Tabs
              size="sm"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'screens', label: 'Màn' },
                { value: 'notes', label: 'Ghi chú' },
              ]}
            />
          }
          actions={ACTIONS}
          trailing={<Avatar src="/zen/avatars/4.webp" name="Mai Trần" size="sm" />}
          dataId="header-demo-bar"
        />
        <div className="h-24 zen-bg-layer-1" />
      </div>
    </div>
  );
}

/** Slot: logo + tiêu đề · chỉ tiêu đề + 1 nút · glass trên nền ảnh */
export function Variants() {
  return (
    <div className="flex w-[48rem] max-w-full flex-col gap-4" data-id="header-variants">
      <div className="overflow-hidden rounded-zen-3xl border zen-border-neutral_pale">
        <Header leading={<ZenLogo size={28} />} title="ZEN Workspace" trailing={<IconButton icon={IconBell01Line} label="Thông báo" level="flat" size="sm" />} dataId="header-logo" />
      </div>
      <div className="overflow-hidden rounded-zen-3xl border zen-border-neutral_pale">
        <Header title="Cài đặt dự án" actions={[{ id: 'edit', label: 'Sửa', icon: IconEdit01Line, onSelect: () => {}, primary: true }]} dataId="header-single" />
      </div>
      <div className="overflow-hidden rounded-zen-3xl bg-[url('/zen/images/7.webp')] bg-cover bg-center pb-16">
        <Header variant="glass" title="Glass trên nền ảnh" actions={ACTIONS.slice(0, 2)} dataId="header-glass" />
      </div>
    </div>
  );
}
