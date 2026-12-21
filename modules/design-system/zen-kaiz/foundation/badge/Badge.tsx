'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { toneClass, type Tone, type ToneVariant } from '@zen/lib/tones';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCircleSmallSolid, IconXCircleSolid } from '@zen/foundation/icon/icons';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type BadgeSize = 'xs' | 'sm' | 'md';

/* Nguồn: Badge — XSmall 16 (pad 2) · Small 20 (pad 2/6) · Medium 28 (pad 4/8, gap 4); bo full */
const SIZE: Record<BadgeSize, { box: string; text: string; icon: number }> = {
  xs: { box: 'h-(--size-zen-badge_xs) px-(--spacing-zen-badge-x_xs) gap-(--spacing-zen-badge-gap_xs)', text: 'text-zen-body_sm px-(--spacing-zen-badge-text-x_xs)', icon: 12 },
  sm: { box: 'h-(--size-zen-badge_sm) px-(--spacing-zen-badge-x_sm) gap-(--spacing-zen-badge-gap_sm)', text: 'text-zen-badge_sm px-(--spacing-zen-badge-text-x_sm)', icon: 12 },
  md: { box: 'h-(--size-zen-badge_md) px-(--spacing-zen-badge-x_md) gap-(--spacing-zen-badge-gap_md)', text: 'text-zen-badge_md px-(--spacing-zen-badge-text-x_md)', icon: 16 },
};

export type BadgeProps = {
  children?: ReactNode;
  tone?: Tone;
  variant?: ToneVariant;
  size?: BadgeSize;
  /** Chấm tròn đầu (Leading = icon-circle-small-solid) */
  dot?: boolean;
  /** Icon đầu thay cho chấm */
  icon?: IconGlyph;
  /** Có nút xoá (Remove = icon-x-circle-solid). Badge thu nhỏ rồi mới gọi callback */
  onRemove?: () => void;
  className?: string;
  dataId?: string;
};

/**
 * Badge — nhãn trạng thái / số đếm. Animation: pop khi xuất hiện và khi nội dung đổi (key theo children),
 * nút xoá phóng to khi hover, badge scale-out trước khi gỡ.
 */
export function Badge({ children, tone = 'neutral', variant = 'subtle', size = 'sm', dot, icon, onRemove, className, dataId }: BadgeProps) {
  const [leaving, setLeaving] = useState(false);
  const s = SIZE[size];
  const lead = icon ?? (dot ? IconCircleSmallSolid : null);
  return (
    <span data-ds="Badge"
      data-id={dataId}
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-zen-pill font-zen-medium transition-colors duration-(--transition-duration-zen-fast)',
        leaving ? 'animate-zen-scale-out' : 'animate-zen-pop',
        s.box,
        toneClass(tone, variant),
        className,
      )}
      onAnimationEnd={() => leaving && onRemove?.()}
    >
      {lead && <Icon glyph={lead} size={s.icon} />}
      {children != null && (
        <span key={String(children)} className={cn('inline-block animate-zen-fade-in', s.text)}>
          {children}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label="Xoá nhãn"
          data-id={dataId ? `${dataId}-remove` : undefined}
          onClick={() => setLeaving(true)}
          className="inline-flex opacity-70 transition-[opacity,transform] duration-(--transition-duration-zen-base) ease-zen-smooth hover:scale-125 hover:opacity-100"
        >
          <Icon glyph={IconXCircleSolid} size={s.icon} />
        </button>
      )}
    </span>
  );
}
