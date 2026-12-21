'use client';

import { useState } from 'react';
import { BottomNavigation } from '@zen/recipes/structure/bottom-navigation/BottomNavigation';
import {
  IconBell01Line,
  IconBell01Solid,
  IconHomeSmileLine,
  IconHomeSmileSolid,
  IconPlusLine,
  IconShoppingCartLine,
  IconShoppingCartSolid,
  IconUserLine,
  IconUserSolid,
} from '@zen/foundation/icon/icons';

const ITEMS = [
  { value: 'home', label: 'Trang chủ', icon: IconHomeSmileLine, activeIcon: IconHomeSmileSolid },
  { value: 'cart', label: 'Giỏ hàng', icon: IconShoppingCartLine, activeIcon: IconShoppingCartSolid },
  { value: 'noti', label: 'Thông báo', icon: IconBell01Line, activeIcon: IconBell01Solid, dot: true },
  { value: 'me', label: 'Tài khoản', icon: IconUserLine, activeIcon: IconUserSolid },
];

export function Demo() {
  const [tab, setTab] = useState('home');
  return (
    <div className="relative flex h-140 w-full max-w-sm flex-col overflow-hidden rounded-zen-3xl border zen-border-neutral_pale bg-[url('/zen/images/3.webp')] bg-cover bg-center">
      <div className="flex-1" />
      <BottomNavigation variant="floating-glass" items={ITEMS} value={tab} onChange={setTab} cta={{ icon: IconPlusLine, label: 'Tạo mới' }} />
    </div>
  );
}

export function Default() {
  const [a, setA] = useState('home');
  const [b, setB] = useState('cart');
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="overflow-hidden rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-1 pt-10">
        <BottomNavigation items={ITEMS} value={a} onChange={setA} theme="neutral" />
      </div>
      <div className="overflow-hidden rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-1 pt-10">
        <BottomNavigation items={ITEMS} value={b} onChange={setB} theme="accent" />
      </div>
    </div>
  );
}

export function Floating() {
  const [a, setA] = useState('home');
  const [b, setB] = useState('cart');
  const [c, setC] = useState('me');
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-zen-3xl zen-bg-layer-1 pt-6">
      <BottomNavigation variant="floating" items={ITEMS} value={a} onChange={setA} selectedStyle="surface" />
      <BottomNavigation variant="floating" items={ITEMS} value={b} onChange={setB} selectedStyle="solid" />
      <BottomNavigation variant="floating" items={ITEMS} value={c} onChange={setC} selectedStyle="solid" theme="accent" cta={{ icon: IconPlusLine, label: 'Tạo mới' }} />
    </div>
  );
}
