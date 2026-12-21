'use client';

import Link from 'next/link';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconArrowRightLine, IconCommandLine, IconPaletteLine, IconZapLine, IconLayersThree01Line } from '@zen/foundation/icon/icons';

const STATS = [
  { icon: IconPaletteLine, value: '399', label: 'Semantic color · Light/Dark' },
  { icon: IconLayersThree01Line, value: '30', label: 'Component có animation' },
  { icon: IconZapLine, value: '1.585', label: 'Icon gốc từ .fig' },
  { icon: IconCommandLine, value: '5', label: 'Mode token chuyển tức thì' },
];

export function Overview() {
  return (
    <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {STATS.map((s, i) => (
        <div
          key={s.label}
          className="group/st animate-zen-slide-up rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-2 p-4 transition-all duration-(--transition-duration-zen-slow) ease-zen-smooth hover:-translate-y-1 hover:shadow-zen-bottom_02"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <span className="mb-6 inline-flex size-10 items-center justify-center rounded-zen-pill zen-bg-brand-primary_subtle zen-object-brand-primary transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/st:scale-110 group-hover/st:rotate-6">
            <Icon glyph={s.icon} />
          </span>
          <p className="text-zen-heading_2 font-zen-semibold">{s.value}</p>
          <p className="text-zen-body_sm zen-object-tertiary">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export function Workflow() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link href="/design-system/zen-kaiz">
        <Button size="lg" trailingIcon={IconArrowRightLine}>Xem tất cả component</Button>
      </Link>
      <Link href="/design-system/zen-kaiz/color">
        <Button size="lg" level="tertiary">Foundation · Color</Button>
      </Link>
    </div>
  );
}
