import { cn } from '@zen/lib/cn';
import { toneClass, type Tone, type ToneVariant } from '@zen/lib/tones';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type DockIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/* Nguồn: Dock Icon — 24/32/40/56/80, icon 12/16/20/28/44, bo full (Element-Size/Popular/*) */
const SIZE: Record<DockIconSize, { box: string; icon: number }> = {
  // Figma Dock-Icon cố định, không đổi theo Density → thang Tailwind 4px (= zen-dm-*)
  xs: { box: 'size-6', icon: 12 },
  sm: { box: 'size-8', icon: 16 },
  md: { box: 'size-10', icon: 20 },
  lg: { box: 'size-14', icon: 28 },
  xl: { box: 'size-20', icon: 44 },
};

export type DockIconProps = {
  icon: IconGlyph;
  tone?: Tone;
  variant?: ToneVariant;
  size?: DockIconSize;
  /** Nhãn cho screen reader; không truyền = trang trí */
  label?: string;
  className?: string;
  dataId?: string;
};

/**
 * Dock Icon — icon trong khối tròn để phân loại nội dung (danh mục, loại giao dịch).
 * Animation: hover nâng lên (translateY -4px, ease-zen-smooth) + icon xoay 6°, nhấn co 0.95.
 */
export function DockIcon({ icon, tone = 'accent', variant = 'subtle', size = 'md', label, className, dataId }: DockIconProps) {
  const s = SIZE[size];
  return (
    <span data-ds="DockIcon"
      data-id={dataId}
      role={label ? 'img' : undefined}
      aria-label={label}
      className={cn(
        'group/dock inline-flex shrink-0 items-center justify-center rounded-zen-pill transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth hover:-translate-y-1 active:scale-95',
        s.box,
        toneClass(tone, variant),
        className,
      )}
    >
      <Icon glyph={icon} size={s.icon} className="transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/dock:rotate-6" />
    </span>
  );
}
