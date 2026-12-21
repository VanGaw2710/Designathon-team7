'use client';

import { useState } from 'react';
import { tokens } from '@zen/docs/data/tokens.generated';
import { TokenChip } from '@zen/docs/TokenChip';

const CLS: Record<string, string> = {
  '--shadow-zen-bottom_01': 'shadow-zen-bottom_01', '--shadow-zen-bottom_02': 'shadow-zen-bottom_02', '--shadow-zen-bottom_03': 'shadow-zen-bottom_03', '--shadow-zen-bottom_04': 'shadow-zen-bottom_04',
  '--shadow-zen-top_01': 'shadow-zen-top_01', '--shadow-zen-top_02': 'shadow-zen-top_02', '--shadow-zen-top_03': 'shadow-zen-top_03', '--shadow-zen-top_04': 'shadow-zen-top_04',
  '--shadow-zen-action': 'shadow-zen-action', '--shadow-zen-action-tertiary': 'shadow-zen-action-tertiary', '--shadow-zen-container': 'shadow-zen-container',
  '--shadow-zen-popover': 'shadow-zen-popover', '--shadow-zen-input': 'shadow-zen-input', '--shadow-zen-card-overlay': 'shadow-zen-card-overlay', '--shadow-zen-neo': 'shadow-zen-neo',
};

export function Elevation() {
  const levels = ['--shadow-zen-bottom_01', '--shadow-zen-bottom_02', '--shadow-zen-bottom_03', '--shadow-zen-bottom_04'];
  const [lift, setLift] = useState<string | null>(null);
  return (
    <div className="grid w-full grid-cols-2 gap-6 zen-bg-layer-1 p-2 sm:grid-cols-4">
      {levels.map((k, i) => (
        <div
          key={k}
          onMouseEnter={() => setLift(k)}
          onMouseLeave={() => setLift(null)}
          onFocus={() => setLift(k)}
          onBlur={() => setLift(null)}
          className={`${CLS[k]} flex h-32 flex-col items-start justify-between rounded-zen-2xl zen-bg-layer-2 p-4 text-left transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth ${lift === k ? '-translate-y-2' : ''}`}
        >
          <span className="text-zen-heading_4 font-zen-semibold">Level {i + 1}</span>
          <TokenChip value={CLS[k]} />
        </div>
      ))}
    </div>
  );
}

export function Top() {
  return (
    <div className="grid w-full grid-cols-2 gap-6 p-2 pt-8 sm:grid-cols-4">
      {['--shadow-zen-top_01', '--shadow-zen-top_02', '--shadow-zen-top_03', '--shadow-zen-top_04'].map((k, i) => (
        <div key={k} className={`${CLS[k]} flex h-24 animate-zen-slide-up items-end rounded-zen-2xl zen-bg-layer-2 p-4`} style={{ animationDelay: `${i * 60}ms` }}>
          <TokenChip value={CLS[k]} />
        </div>
      ))}
    </div>
  );
}

export function Effects() {
  const list = tokens.effects.filter((e) => !e.cssVar.includes('bottom') && !e.cssVar.includes('top'));
  return (
    <div className="relative w-full overflow-hidden rounded-zen-2xl p-6" style={{ background: 'url(/zen/images/3.webp) center/cover' }}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => (
          <div
            key={e.name}
            className={`${CLS[e.cssVar]} ${e.blur ? 'glass zen-bg-layer-4' : 'zen-bg-layer-2'} rounded-zen-2xl p-4 transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth hover:scale-[1.03]`}
          >
            <p className="text-zen-body_md font-zen-semibold">{e.name}</p>
            <TokenChip value={CLS[e.cssVar]} />
            {e.blur && <p className="mt-1 text-zen-caption zen-object-secondary">+ backdrop blur {e.blur}px</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
