'use client';

import { useState } from 'react';
import { Card, type CardTheme } from '@zen/recipes/structure/card/Card';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconHeartLine, IconHeartSolid, IconStar01Solid, IconArrowUpRightLine, IconCheckCircleSolid } from '@zen/foundation/icon/icons';

export function Demo() {
  const [liked, setLiked] = useState(false);
  return (
    <Card appearance="shadow" spacing="sm" interactive className="w-64" dataId="card-product">
      <div className="relative overflow-hidden rounded-zen-md">
        <img src="/zen/images/3.webp" alt="Giày sneaker" className="aspect-square w-full object-cover transition-transform duration-(--transition-duration-zen-slower) ease-zen-standard hover:scale-105" />
        <span className="absolute top-2 right-2">
          <IconButton size="sm" level="tertiary" icon={liked ? IconHeartSolid : IconHeartLine} label="Yêu thích" onClick={() => setLiked((l) => !l)} className={liked ? 'animate-zen-pop zen-object-error_subtle' : ''} />
        </span>
      </div>
      <p className="mt-1 line-clamp-2 text-zen-body_md font-zen-medium">Giày Sneaker ZEN Runner bản giới hạn</p>
      <div className="flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
        <Icon glyph={IconStar01Solid} size={16} className="zen-object-warning_subtle" /> 4,8 · Đã bán 1,2k
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-zen-subheading font-zen-semibold zen-object-error_subtle">1.990.000đ</span>
        <span className="text-zen-body_sm zen-object-tertiary line-through">2.490.000đ</span>
      </div>
      <Button block size="sm">Mua ngay</Button>
    </Card>
  );
}

export function Themes() {
  const themes: CardTheme[] = ['default', 'pale', 'border', 'shadow', 'semi-pale'];
  return (
    <div className="grid w-full grid-cols-2 gap-4 rounded-zen-2xl zen-bg-layer-1 p-4 md:grid-cols-5">
      {themes.map((t) => (
        <Card key={t} appearance={t} spacing="sm" interactive>
          <p className="text-zen-body_md font-zen-semibold">{t}</p>
          <p className="text-zen-body_sm zen-object-tertiary">appearance={t}</p>
        </Card>
      ))}
    </div>
  );
}

const LEAVES = [
  { id: 'annual', title: 'Phép năm', value: 15 },
  { id: 'sick', title: 'Nghỉ ốm', value: 12 },
  { id: 'unpaid', title: 'Không lương', value: 5 },
];

export function Metric() {
  const [active, setActive] = useState('annual');
  return (
    <div className="grid w-full gap-4 rounded-zen-2xl zen-bg-layer-1 p-4 sm:grid-cols-3">
      {LEAVES.map((l) => (
        <Card key={l.id} selected={active === l.id} onClick={() => setActive(l.id)} dataId={`card-leave-${l.id}`}>
          <div className="flex items-center justify-between">
            <span className="text-zen-subheading font-zen-semibold">{l.title}</span>
            <Icon glyph={active === l.id ? IconCheckCircleSolid : IconArrowUpRightLine} className="zen-object-tertiary" />
          </div>
          <span className="mt-4 text-zen-heading_1 font-zen-semibold">{l.value}</span>
          <span className="text-zen-body_sm zen-object-tertiary">ngày còn lại</span>
        </Card>
      ))}
    </div>
  );
}

export function Spacing() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-4 rounded-zen-2xl zen-bg-layer-1 p-4">
      <Card spacing="md" className="w-56"><p className="font-zen-semibold">Medium</p><p className="text-zen-body_sm zen-object-tertiary">pad 24 · bo 24</p></Card>
      <Card spacing="sm" className="w-56"><p className="font-zen-semibold">Small</p><p className="text-zen-body_sm zen-object-tertiary">pad 16 · bo 16</p></Card>
      <Card spacing="md" selected className="w-56"><p className="font-zen-semibold">Active</p><p className="text-zen-body_sm zen-object-tertiary">viền 2px Active/Neutral</p></Card>
    </div>
  );
}
