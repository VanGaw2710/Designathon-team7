'use client';

import { useState } from 'react';
import { tokens } from '@zen/docs/data/tokens.generated';
import { Segmented } from '@zen/foundation/segmented/Segmented';

type BP = 'mobile' | 'tablet' | 'desktop';
const COLS: Record<BP, number> = { mobile: 4, tablet: 8, desktop: 12 };

export function Breakpoints() {
  const [bp, setBp] = useState<BP>('mobile');
  const g = (n: string) => tokens.grid.find((x) => x.name === n)?.[bp] as number;
  const vw = g('Viewport-Width');
  const margin = g('Margin-Comfortable');
  const gutter = g('Gutter');
  const scale = Math.min(1, 640 / vw);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Segmented size="sm" value={bp} onChange={(x) => setBp(x as BP)} options={[{ value: 'mobile', label: 'Mobile 390' }, { value: 'tablet', label: 'Tablet 744' }, { value: 'desktop', label: 'Desktop 1512' }]} />
      <div className="w-full overflow-hidden">
        <div
          className="mx-auto h-56 rounded-zen-2xl border zen-border-neutral_subtle zen-bg-layer-2 transition-[width] duration-(--transition-duration-zen-slower) ease-zen-smooth"
          style={{ width: vw * scale, paddingInline: margin * scale }}
        >
          <div className="grid h-full transition-all duration-(--transition-duration-zen-slower) ease-zen-smooth" style={{ gridTemplateColumns: `repeat(${COLS[bp]}, 1fr)`, columnGap: gutter * scale }}>
            {Array.from({ length: COLS[bp] }, (_, i) => (
              <div key={`${bp}-${i}`} className="animate-zen-fade-in zen-bg-support-red_pale" style={{ animationDelay: `${i * 25}ms` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 text-zen-body_sm sm:grid-cols-4">
        {tokens.grid.map((t) => (
          <div key={t.name} className="rounded-zen-xl zen-bg-neutral_pale p-3">
            <p className="zen-object-tertiary">{t.name}</p>
            <p className="text-zen-body_lg font-zen-semibold">{t[bp] as number}px</p>
            <p className="font-mono text-[11px] tracking-normal zen-object-tertiary">{t.cssVar}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
