'use client';

import { useState } from 'react';
import { ColorSelector, ColorSwatch } from '@zen/foundation/color-selector/ColorSelector';

// DỰNG: màu sản phẩm thật không có trong token → truyền giá trị động; màu hệ thống → CSS var token
const IPHONE = [
  { value: 'natural', name: 'Titan tự nhiên', color: 'var(--zen-bg-color-support-golden_soft)', light: true },
  { value: 'black', name: 'Titan đen', color: 'var(--zen-bg-color-black)' },
  { value: 'white', name: 'Titan trắng', color: 'var(--zen-bg-color-white)', light: true },
  { value: 'desert', name: 'Titan sa mạc', color: 'var(--zen-bg-color-support-bronze_soft)', light: true },
];

export function Demo() {
  const [c, setC] = useState('natural');
  const cur = IPHONE.find((x) => x.value === c)!;
  return (
    <div className="flex flex-col items-center gap-3" data-id="pdp-color">
      <p className="text-zen-body_md">
        Màu: <span key={c} className="inline-block animate-zen-fade-in font-zen-semibold">{cur.name}</span>
      </p>
      <ColorSelector label="Chọn màu" colors={IPHONE} value={c} onChange={setC} dataId="pdp-color" />
    </div>
  );
}

export function States() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-2"><ColorSwatch name="Default" color="var(--zen-bg-color-support-blue)" /><span className="text-zen-body_sm zen-object-tertiary">Default</span></div>
      <div className="flex flex-col items-center gap-2"><ColorSwatch name="Selected" color="var(--zen-bg-color-support-pink)" selected /><span className="text-zen-body_sm zen-object-tertiary">Selected</span></div>
      <div className="flex flex-col items-center gap-2"><ColorSwatch name="Light" color="var(--zen-bg-color-support-yellow_soft)" light selected /><span className="text-zen-body_sm zen-object-tertiary">Light</span></div>
      <div className="flex flex-col items-center gap-2"><ColorSwatch name="Teal" color="var(--zen-bg-color-support-teal)" /><span className="text-zen-body_sm zen-object-tertiary">Hover / Tab</span></div>
    </div>
  );
}
