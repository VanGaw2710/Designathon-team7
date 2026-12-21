'use client';

import { useState } from 'react';
import { Tabs } from '@zen/foundation/tabs/Tabs';
import { IconHome03Line, IconPackageLine, IconTruckLine, IconHeartLine } from '@zen/foundation/icon/icons';

const PANELS: Record<string, string> = {
  all: '12 đơn hàng trong 3 tháng gần nhất.',
  shipping: '2 đơn đang trên đường giao tới bạn.',
  done: '9 đơn đã giao thành công.',
  cancel: '1 đơn đã huỷ.',
};

export function Demo() {
  const [tab, setTab] = useState('all');
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Tabs
        aria-label="Đơn hàng"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'all', label: 'Tất cả', badge: 12 },
          { value: 'shipping', label: 'Đang giao', badge: 2 },
          { value: 'done', label: 'Đã giao' },
          { value: 'cancel', label: 'Đã huỷ' },
        ]}
      />
      <div key={tab} className="animate-zen-fade-in rounded-zen-lg zen-bg-neutral_pale p-4 text-zen-body_md">{PANELS[tab]}</div>
    </div>
  );
}

export function Styles() {
  const [a, setA] = useState('spec');
  const [b, setB] = useState('spec');
  const items = [
    { value: 'spec', label: 'Thông số' },
    { value: 'review', label: 'Đánh giá' },
    { value: 'qa', label: 'Hỏi đáp' },
  ];
  return (
    <div className="flex w-full max-w-lg flex-col gap-8">
      <Tabs variant="indicator" value={a} onChange={setA} items={items} />
      <Tabs variant="subtle" value={b} onChange={setB} items={items} />
    </div>
  );
}

export function Sizes() {
  const [a, setA] = useState('home');
  const [b, setB] = useState('home');
  const items = [
    { value: 'home', label: 'Trang chủ', icon: IconHome03Line },
    { value: 'order', label: 'Đơn hàng', icon: IconPackageLine },
    { value: 'ship', label: 'Vận chuyển', icon: IconTruckLine },
    { value: 'fav', label: 'Yêu thích', icon: IconHeartLine, disabled: true },
  ];
  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <Tabs size="md" value={a} onChange={setA} items={items} />
      <Tabs size="sm" variant="subtle" value={b} onChange={setB} items={items} />
    </div>
  );
}
