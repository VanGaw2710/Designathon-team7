'use client';

import { useEffect, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconArrowDownLine, IconArrowLeftLine, IconArrowRightLine, IconArrowUpLine, IconCommandLine } from '@zen/foundation/icon/icons';

export type KbdSize = 'sm' | 'md';
export type KbdTone = 'neutral' | 'on-dark';
export type KbdOs = 'auto' | 'mac' | 'other';

export type KbdProps = {
  /** 1 phím ("K") hoặc tổ hợp (["mod", "K"]). Tên đặc biệt: mod · shift · alt · ctrl · enter · esc · tab · space · backspace · up · down · left · right */
  keys: string | string[];
  size?: KbdSize;
  /** on-dark = đặt trên nền tối (Tooltip đen, Code block) */
  tone?: KbdTone;
  /** auto = đoán theo trình duyệt sau khi mount (server luôn dựng bản "other" để không lệch hydration) */
  os?: KbdOs;
  className?: string;
  dataId?: string;
};

type Cap = { text?: string; glyph?: IconGlyph; name: string };

/** Nhãn từng phím theo hệ điều hành — KHÔNG dùng ký tự ⌘ ⇧ (luật icon): Cmd là glyph Command của ZEN, còn lại là chữ */
function cap(k: string, mac: boolean): Cap {
  const key = k.toLowerCase();
  switch (key) {
    case 'mod':
      return mac ? { glyph: IconCommandLine, name: 'Command' } : { text: 'Ctrl', name: 'Control' };
    case 'cmd':
    case 'meta':
      return { glyph: IconCommandLine, name: 'Command' };
    case 'ctrl':
      return { text: 'Ctrl', name: 'Control' };
    case 'alt':
    case 'option':
      return mac ? { text: 'Option', name: 'Option' } : { text: 'Alt', name: 'Alt' };
    case 'shift':
      return { text: 'Shift', name: 'Shift' };
    case 'enter':
    case 'return':
      return { text: 'Enter', name: 'Enter' };
    case 'esc':
    case 'escape':
      return { text: 'Esc', name: 'Escape' };
    case 'tab':
      return { text: 'Tab', name: 'Tab' };
    case 'space':
      return { text: 'Space', name: 'Space' };
    case 'backspace':
      return { text: 'Backspace', name: 'Backspace' };
    case 'up':
      return { glyph: IconArrowUpLine, name: 'Mũi tên lên' };
    case 'down':
      return { glyph: IconArrowDownLine, name: 'Mũi tên xuống' };
    case 'left':
      return { glyph: IconArrowLeftLine, name: 'Mũi tên trái' };
    case 'right':
      return { glyph: IconArrowRightLine, name: 'Mũi tên phải' };
    default:
      return { text: k.length === 1 ? k.toUpperCase() : k, name: k.length === 1 ? k.toUpperCase() : k };
  }
}

const SIZE: Record<KbdSize, { box: string; icon: number }> = {
  sm: { box: 'h-5 min-w-5 px-1 text-zen-caption rounded-zen-xs', icon: 12 },
  md: { box: 'h-6 min-w-6 px-1.5 text-zen-body_sm rounded-zen-sm', icon: 16 },
};
const TONE: Record<KbdTone, string> = {
  neutral: 'zen-border-neutral_subtle zen-bg-layer-2 zen-object-secondary',
  'on-dark': 'zen-border-overlay_subtle zen-bg-overlay-white zen-object-onoverlay-dark',
};

/** Đoán Mac sau khi mount — tránh lệch hydration (server không biết hệ điều hành) */
function useIsMac(os: KbdOs) {
  const [mac, setMac] = useState(os === 'mac');
  useEffect(() => {
    if (os !== 'auto') return setMac(os === 'mac');
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    setMac(/mac|iphone|ipad/i.test(nav.userAgentData?.platform ?? nav.platform ?? ''));
  }, [os]);
  return mac;
}

/**
 * Kbd — phím tắt: 1 phím hoặc tổ hợp, nhãn theo hệ điều hành (mod = Cmd trên Mac, Ctrl nơi khác).
 * Mỗi phím 1 keycap viền mảnh, đáy dày hơn (border-b-2); trình đọc màn hình đọc cả tổ hợp "Command cộng K".
 */
export function Kbd({ keys, size = 'md', tone = 'neutral', os = 'auto', className, dataId }: KbdProps) {
  const mac = useIsMac(os);
  const caps = (Array.isArray(keys) ? keys : [keys]).map((k) => cap(k, mac));
  const s = SIZE[size];
  return (
    <kbd
      aria-label={caps.map((c) => c.name).join(' cộng ')}
      data-ds="Kbd"
      data-id={dataId}
      className={cn('inline-flex items-center gap-1 align-middle font-sans not-italic', className)}
    >
      {caps.map((c, i) => (
        <span key={i} aria-hidden className={cn('inline-flex shrink-0 items-center justify-center border border-b-2 font-zen-medium tabular-nums', s.box, TONE[tone])}>
          {c.glyph ? <Icon glyph={c.glyph} size={s.icon} /> : c.text}
        </span>
      ))}
    </kbd>
  );
}
