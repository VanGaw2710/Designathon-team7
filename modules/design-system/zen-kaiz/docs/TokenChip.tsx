'use client';

import { useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine, IconCopyLine } from '@zen/foundation/icon/icons';

/** Chip hiển thị tên token/class — bấm để copy. Animation: icon pop khi copy, nền hover. */
export function TokenChip({ value, className }: { value: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      title={`Copy ${value}`}
      onClick={() => {
        navigator.clipboard.writeText(value);
        setOk(true);
        setTimeout(() => setOk(false), 1200);
      }}
      className={cn(
        'pressable group/tc inline-flex max-w-full items-center gap-1 rounded-zen-xs zen-bg-neutral_subtle px-1.5 py-0.5 text-left font-mono text-zen-caption leading-4 tracking-normal zen-object-primary hover:zen-bg-neutral_subtle_hover',
        className,
      )}
    >
      <span className="truncate">{value}</span>
      <span key={String(ok)} className={cn('inline-flex shrink-0 animate-zen-pop', !ok && 'opacity-0 transition-opacity group-hover/tc:opacity-60')}>
        <Icon glyph={ok ? IconCheckLine : IconCopyLine} size={12} />
      </span>
    </button>
  );
}
