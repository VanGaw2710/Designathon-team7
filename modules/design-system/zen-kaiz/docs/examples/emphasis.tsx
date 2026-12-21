'use client';

import { useState } from 'react';
import { TokenChip } from '@zen/docs/TokenChip';

export function Levels() {
  const [on, setOn] = useState(1);
  const items = [
    { w: 'font-zen-regular', label: 'Regular · 400', desc: 'Nội dung, mô tả' },
    { w: 'font-zen-medium', label: 'Medium · 500', desc: 'Nhãn, item danh sách, badge' },
    { w: 'font-zen-bold', label: 'Bold · 600', desc: 'Tiêu đề, nút, số nhấn' },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      {items.map((it, i) => (
        <button
          key={it.w}
          type="button"
          onClick={() => setOn(i)}
          className={`pressable flex items-center justify-between gap-4 rounded-zen-2xl px-4 py-3 text-left ${on === i ? 'zen-bg-neutral_subtle' : 'hover:zen-bg-neutral_pale'}`}
        >
          <span className={`text-zen-heading_4 ${it.w}`}>{it.label}</span>
          <span className="hidden text-zen-body_sm zen-object-tertiary sm:block">{it.desc}</span>
          <TokenChip value={it.w} />
        </button>
      ))}
      <div className="mt-2 flex items-center gap-4 rounded-zen-2xl border-(length:--zen-size-border-active) zen-border-selected-neutral p-4">
        <span className="text-zen-body_md font-zen-medium">Emphasis/Border-Weight/Active = 2px</span>
        <TokenChip value="border-(length:--zen-size-border-active)" />
      </div>
    </div>
  );
}
