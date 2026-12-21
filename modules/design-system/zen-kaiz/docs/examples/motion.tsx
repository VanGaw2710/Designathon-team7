'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { TokenChip } from '@zen/docs/TokenChip';
import { IconPlayLine } from '@zen/foundation/icon/icons';

const DURATIONS = [
  { v: '--transition-duration-zen-instant', ms: 120, use: 'Ấn xuống (press), tooltip ẩn' },
  { v: '--transition-duration-zen-fast', ms: 200, use: 'Hover, đổi màu, biến mất' },
  { v: '--transition-duration-zen-base', ms: 300, use: 'Fade, hover nâng, knob, pop, nhả nút' },
  { v: '--transition-duration-zen-slow', ms: 450, use: 'Scale-in, slide' },
  { v: '--transition-duration-zen-slower', ms: 600, use: 'Sheet, drawer, layout lớn' },
];
const EASINGS = [
  { cls: 'ease-zen-standard', v: 'cubic-bezier(0.2, 0, 0, 1)', use: 'Đổi màu, fade — không nảy', squash: '' },
  { cls: 'ease-zen-smooth', v: 'cubic-bezier(0.22, 1, 0.36, 1)', use: 'MẶC ĐỊNH — xuất hiện, trượt, hover, knob, sheet', squash: '' },
  { cls: 'ease-zen-emphasized', v: 'spring ζ 0.72 · vượt 4%', use: 'Chỉ cảnh báo', squash: 'animate-zen-squash-soft' },
  { cls: 'ease-zen-spring', v: 'spring ζ 0.5 · vượt 16%', use: 'Chỉ cảnh báo', squash: 'animate-zen-squash' },
  { cls: 'ease-zen-bounce', v: 'spring ζ 0.36 · vượt 30%', use: 'Chỉ cảnh báo (warning / negative)', squash: 'animate-zen-squash-strong' },
  { cls: 'ease-zen-exit', v: 'cubic-bezier(0.4, 0, 1, 1)', use: 'Thoát / đóng', squash: '' },
];

export function Easing() {
  const [k, setK] = useState(0);
  const run = k % 2 === 1;
  return (
    <div className="flex w-full flex-col gap-4">
      <Button level="tertiary" leadingIcon={IconPlayLine} onClick={() => setK((x) => x + 1)} className="self-start">
        {run ? 'Quay lại' : 'Chạy thử'}
      </Button>
      {EASINGS.map((e) => (
        <div key={e.cls} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[200px_1fr]">
          <div className="flex flex-col gap-1">
            <TokenChip value={e.cls} className="self-start" />
            <span className="text-zen-caption zen-object-tertiary">{e.use}</span>
          </div>
          <div className="relative h-10 rounded-zen-pill zen-bg-neutral_pale">
            {/* Vạch xuất phát 20% · đích 75% — chừa 2 đầu cho bóng vượt rồi dội lại mà không lọt khỏi khung */}
            <span className="absolute inset-y-1 left-[20%] w-0.5 rounded-zen-pill bg-(color:--zen-border-color-neutral_subtle)" />
            <span className="absolute inset-y-1 left-[75%] w-0.5 rounded-zen-pill bg-(color:--zen-border-color-neutral_subtle)" />
            <span
              className={`${e.cls} absolute top-1 size-8 transition-[left] duration-(--transition-duration-zen-slower)`}
              style={{ left: run ? 'calc(75% - 32px)' : '20%' }}
            >
              {/* Biến dạng (squash & stretch) chạy cùng nhịp nảy — key đổi theo run để phát lại mỗi lần bấm */}
              <span key={k} className={`block size-full rounded-zen-pill zen-bg-brand-primary shadow-zen-bottom_01 ${k ? e.squash : ''}`} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Duration() {
  const [k, setK] = useState(0);
  return (
    <div className="flex w-full flex-col gap-3">
      <Button level="tertiary" leadingIcon={IconPlayLine} onClick={() => setK((x) => x + 1)} className="self-start">Phát lại</Button>
      {DURATIONS.map((d) => (
        <div key={d.v} className="grid grid-cols-[140px_1fr] items-center gap-3 sm:grid-cols-[160px_220px_1fr]">
          <TokenChip value={d.v} />
          <span className="hidden text-zen-body_sm zen-object-tertiary sm:block">{d.ms}ms · {d.use}</span>
          <div className="h-3 overflow-hidden rounded-zen-pill zen-bg-neutral_subtle">
            <span key={k} className="block h-full origin-left rounded-zen-pill zen-bg-neutral" style={{ animation: `zen-grow ${d.ms * 3}ms var(--ease-zen-standard) both` }} />
          </div>
        </div>
      ))}
      <p className="text-zen-caption zen-object-tertiary">Thanh minh hoạ chạy chậm ×3 để dễ so sánh.</p>
    </div>
  );
}

const KEYFRAMES = ['animate-zen-fade-in', 'animate-zen-scale-in', 'animate-zen-slide-up', 'animate-zen-slide-down', 'animate-zen-slide-in-right', 'animate-zen-pop', 'animate-zen-pop-bounce', 'animate-zen-squash', 'animate-zen-squash-strong', 'animate-zen-shake', 'animate-zen-spin', 'animate-zen-float', 'animate-zen-ping', 'animate-zen-shimmer', 'animate-zen-indeterminate'];

export function Keyframes() {
  const [k, setK] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <Button level="tertiary" leadingIcon={IconPlayLine} onClick={() => setK((x) => x + 1)} className="self-start">Phát lại tất cả</Button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {KEYFRAMES.map((a) => (
          <div key={a} className="flex flex-col items-center gap-3 rounded-zen-2xl border zen-border-neutral_pale p-4">
            <div className="relative flex h-16 w-full items-center justify-center overflow-hidden">
              {a === 'animate-zen-shimmer' ? (
                <span key={k} className="h-4 w-full animate-zen-shimmer rounded-zen-pill bg-[linear-gradient(90deg,var(--zen-bg-color-neutral_subtle)_25%,var(--zen-bg-color-neutral_subtle_pressed)_50%,var(--zen-bg-color-neutral_subtle)_75%)] bg-[length:200%_100%]" />
              ) : a === 'animate-zen-indeterminate' ? (
                <span className="h-2 w-full overflow-hidden rounded-zen-pill zen-bg-neutral_subtle"><span key={k} className="block h-full w-2/5 animate-zen-indeterminate rounded-zen-pill zen-bg-neutral" /></span>
              ) : a === 'animate-zen-ping' ? (
                <span className="relative size-4"><span key={k} className="absolute inset-0 animate-zen-ping rounded-zen-pill zen-bg-success" /><span className="absolute inset-0 rounded-zen-pill zen-bg-success" /></span>
              ) : a === 'animate-zen-spin' ? (
                <span key={k} className="size-8 animate-zen-spin rounded-zen-pill border-3 border-(color:--zen-object-color-primary) border-r-transparent" />
              ) : (
                <span key={k} className={`${a} size-10 rounded-zen-xl zen-bg-brand-primary`} />
              )}
            </div>
            <TokenChip value={a} />
          </div>
        ))}
      </div>
    </div>
  );
}
