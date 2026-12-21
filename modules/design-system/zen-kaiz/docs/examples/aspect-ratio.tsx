'use client';

import { useState } from 'react';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { TokenChip } from '@zen/docs/TokenChip';

const RATIOS = ['1:1', '5:4', '4:3', '7:5', '3:2', '5:3', '16:9', '2:1'];
const CLS: Record<string, string> = { '1:1': 'aspect-[1/1]', '5:4': 'aspect-[5/4]', '4:3': 'aspect-[4/3]', '7:5': 'aspect-[7/5]', '3:2': 'aspect-[3/2]', '5:3': 'aspect-[5/3]', '16:9': 'aspect-[16/9]', '2:1': 'aspect-[2/1]' };
const CLS_P: Record<string, string> = { '1:1': 'aspect-[1/1]', '5:4': 'aspect-[4/5]', '4:3': 'aspect-[3/4]', '7:5': 'aspect-[5/7]', '3:2': 'aspect-[2/3]', '5:3': 'aspect-[3/5]', '16:9': 'aspect-[9/16]', '2:1': 'aspect-[1/2]' };

export function Ratios() {
  const [portrait, setPortrait] = useState('false');
  return (
    <div className="flex w-full flex-col gap-4">
      <Segmented size="sm" value={portrait} onChange={setPortrait} options={[{ value: 'false', label: 'Landscape' }, { value: 'true', label: 'Portrait' }]} />
      <div key={portrait} className="grid grid-cols-2 items-end gap-4 sm:grid-cols-4">
        {RATIOS.map((r, i) => {
          const cls = portrait === 'true' ? CLS_P[r] : CLS[r];
          return (
            <figure key={r} className="flex animate-zen-slide-up flex-col gap-2" style={{ animationDelay: `${i * 40}ms` }}>
              <div className={`${cls} group/ar overflow-hidden rounded-zen-2xl zen-bg-neutral_subtle`}>
                <img src={`/zen/images/${(i % 11) + 1}.webp`} alt="" className="size-full object-cover transition-transform duration-(--transition-duration-zen-slower) ease-zen-smooth group-hover/ar:scale-110" />
              </div>
              <figcaption className="flex items-center justify-between text-zen-body_sm font-zen-medium">
                {portrait === 'true' ? r.split(':').reverse().join(':') : r}
                <TokenChip value={cls} />
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
