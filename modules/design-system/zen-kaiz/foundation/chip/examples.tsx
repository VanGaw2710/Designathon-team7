'use client';

import { useState } from 'react';
import { Chip } from '@zen/foundation/chip/Chip';
import { IconMarkerPin01Line, IconStar01Solid, IconTruckLine, IconFilterLinesLine } from '@zen/foundation/icon/icons';

const BRANDS = ['Apple', 'Samsung', 'OPPO', 'Xiaomi', 'vivo', 'realme'];
const PRICES = ['Dưới 5 triệu', '5 - 10 triệu', '10 - 20 triệu', 'Trên 20 triệu'];

export function Demo() {
  const [brands, setBrands] = useState<string[]>(['Apple']);
  const [price, setPrice] = useState('10 - 20 triệu');
  const toggle = (b: string) => setBrands((p) => (p.includes(b) ? p.filter((x) => x !== b) : [...p, b]));
  return (
    <div className="flex w-full max-w-xl flex-col gap-4" data-id="listing-filter">
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        <Chip level="secondary" icon={IconFilterLinesLine} trailing="dropdown">Lọc</Chip>
        {BRANDS.map((b) => (
          <Chip key={b} level="secondary" selected={brands.includes(b)} showCheck onClick={() => toggle(b)} dataId={`listing-filter-brand-${b.toLowerCase()}`}>{b}</Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {PRICES.map((p) => (
          <Chip key={p} size="sm" selected={price === p} onClick={() => setPrice(p)}>{p}</Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-zen-body_sm zen-object-tertiary">
        Đang lọc:
        {brands.map((b) => (
          <Chip key={b} size="xs" level="secondary" trailing="remove" onRemove={() => toggle(b)}>{b}</Chip>
        ))}
      </div>
    </div>
  );
}

export function Levels() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Chip>Primary</Chip>
      <Chip selected>Primary</Chip>
      <Chip level="secondary">Secondary</Chip>
      <Chip level="secondary" selected>Secondary</Chip>
    </div>
  );
}

export function Themes() {
  const [n, setN] = useState('2');
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Chip level="secondary">Text-Only</Chip>
      <Chip level="secondary" icon={IconMarkerPin01Line} selected>Gần tôi</Chip>
      <Chip level="secondary" photo="/zen/avatars/3.webp">Minh Anh</Chip>
      <Chip icon={IconTruckLine}>Giao 2h</Chip>
      <Chip level="secondary" icon={IconStar01Solid} trailing="dropdown">Từ 4 sao</Chip>
      {['1', '2', '3', '4'].map((x) => (
        <Chip key={x} numberOnly level="secondary" selected={n === x} onClick={() => setN(x)} aria-label={`Số lượng ${x}`}>{x}</Chip>
      ))}
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Chip size="md" selected>Medium 40</Chip>
      <Chip size="sm" selected>Small 32</Chip>
      <Chip size="xs" selected>XSmall 28</Chip>
      <Chip size="md" level="secondary">Medium</Chip>
      <Chip size="sm" level="secondary">Small</Chip>
      <Chip size="xs" level="secondary">XSmall</Chip>
    </div>
  );
}
