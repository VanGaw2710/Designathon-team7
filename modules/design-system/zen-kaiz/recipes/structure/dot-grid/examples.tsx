'use client';

import { useState } from 'react';
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
import { RangeSlider } from '@zen/foundation/range-slider/RangeSlider';

/** Nền chấm co giãn theo zoom — kéo tỉ lệ để thấy dưới 50% lưới thưa gấp đôi */
export function Demo() {
  const [pct, setPct] = useState(100);
  return (
    <div className="flex w-[32rem] max-w-full flex-col gap-3" data-id="dot-grid-demo">
      <div className="relative h-60 overflow-hidden rounded-zen-xl border zen-border-neutral_pale zen-bg-layer-1">
        <DotGrid scale={pct / 100} dataId="dot-grid-demo-dots" />
        <span className="absolute left-3 top-3 rounded-zen-md zen-bg-layer-3 px-2 py-1 text-zen-body_sm tabular-nums shadow-zen-bottom_01">{pct}%</span>
      </div>
      <RangeSlider label="Tỉ lệ zoom" min={10} max={200} step={5} value={pct} onChange={setPct} dataId="dot-grid-demo-scale" />
    </div>
  );
}

/** gap 16 · 24 (mặc định) · 32 — cùng tỉ lệ 100% */
export function Gaps() {
  return (
    <div className="flex flex-wrap gap-3" data-id="dot-grid-gaps">
      {[16, 24, 32].map((g) => (
        <div key={g} className="relative h-32 w-40 overflow-hidden rounded-zen-xl border zen-border-neutral_pale zen-bg-layer-1">
          <DotGrid gap={g} dataId={`dot-grid-gap-${g}`} />
          <span className="absolute bottom-2 left-2 text-zen-body_sm zen-object-tertiary">gap {g}</span>
        </div>
      ))}
    </div>
  );
}
