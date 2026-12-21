'use client';

import { DockIcon } from '@zen/recipes/ui/dock-icon/DockIcon';
import {
  IconShoppingBag02Solid,
  IconTruckSolid,
  IconGift01Solid,
  IconWallet02Solid,
  IconStar01Solid,
  IconHeartSolid,
  IconHome03Solid,
} from '@zen/foundation/icon/icons';
import type { Tone } from '@zen/lib/tones';

const MENU = [
  { icon: IconShoppingBag02Solid, label: 'Đơn hàng', tone: 'blue' as Tone },
  { icon: IconTruckSolid, label: 'Vận chuyển', tone: 'teal' as Tone },
  { icon: IconGift01Solid, label: 'Ưu đãi', tone: 'pink' as Tone },
  { icon: IconWallet02Solid, label: 'Trả góp', tone: 'orange' as Tone },
  { icon: IconStar01Solid, label: 'Đánh giá', tone: 'yellow' as Tone },
  { icon: IconHeartSolid, label: 'Yêu thích', tone: 'crimson' as Tone },
];

export function Demo() {
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-4 sm:grid-cols-6">
      {MENU.map((m) => (
        <button key={m.label} type="button" className="flex flex-col items-center gap-2 rounded-zen-xl p-2 transition-colors duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_pale">
          <DockIcon icon={m.icon} tone={m.tone} size="lg" />
          <span className="text-zen-body_sm font-zen-medium">{m.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <DockIcon key={s} icon={IconHome03Solid} size={s} tone="accent" variant="solid" />)}
    </div>
  );
}

const TONES: Tone[] = ['accent', 'neutral', 'pale', 'red', 'orange', 'yellow', 'golden', 'brown', 'green', 'teal', 'cyan', 'blue', 'indigo', 'violet', 'purple', 'plum', 'pink', 'crimson'];

export function Themes() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        {TONES.map((t) => <DockIcon key={t} icon={IconHome03Solid} tone={t} variant="solid" label={t} />)}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {TONES.map((t) => <DockIcon key={t} icon={IconHome03Solid} tone={t} variant="subtle" label={t} />)}
      </div>
    </div>
  );
}
