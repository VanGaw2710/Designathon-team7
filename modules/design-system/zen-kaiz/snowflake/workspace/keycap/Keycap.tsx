/**
 * DỰNG — phím tắt dạng keycap (ZEN FREE không có Kbd): ô tìm `/` · chân side panel Flow viewer `←` `→` (v3, 2026-11-29).
 * Mũi tên dùng glyph ZEN (không dùng ký tự Unicode làm icon — ui.md › Icon rule).
 */
import type { ReactNode } from 'react';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type KeycapProps = { children?: ReactNode; icon?: IconGlyph; label?: string; dataId?: string };

export function Keycap({ children, icon, label, dataId }: KeycapProps) {
  return (
    <kbd
      data-id={dataId}
      aria-label={label}
      className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-zen-xs border border-b-2 zen-bg-layer-3 px-1 font-mono text-zen-body_sm zen-object-secondary"
    >
      {icon ? <Icon glyph={icon} size={12} /> : children}
    </kbd>
  );
}
