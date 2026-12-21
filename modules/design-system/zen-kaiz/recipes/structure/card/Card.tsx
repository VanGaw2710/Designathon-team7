import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type CardTheme = 'default' | 'pale' | 'border' | 'shadow' | 'semi-pale';
export type CardSpacing = 'md' | 'sm';

/* Nguồn: Card — Default: Surface · Pale: Support/Neutral/Pale · Border: Surface + viền Border/Neutral/Pale 1px ·
   Shadow: Surface + Shadow/Bottom/Level-1 · Semi-Pale: gradient Neutral-Alpha 2 → 3 (Fill style "Semi-Pale") */
const THEME: Record<CardTheme, string> = {
  default: 'zen-bg-layer-2',
  pale: 'zen-bg-support-neutral_pale',
  border: 'zen-bg-layer-2 ring-1 ring-inset ring-(color:--zen-border-color-neutral_pale)',
  shadow: 'zen-bg-layer-2 shadow-zen-bottom_01',
  'semi-pale': 'bg-linear-to-b from-(color:--zen-bg-color-neutral_pale) to-(color:--zen-bg-color-neutral_subtle)',
};
/* Spacing Medium: pad 24 · bo 24 (Corner-Radius/2XLarge) — Small: pad 16 · bo 16 (Corner-Radius/Large) */
const SPACING: Record<CardSpacing, string> = {
  md: 'p-(--zen-space-inset_xl) rounded-zen-2xl',
  sm: 'p-(--zen-space-inset_md) rounded-zen-lg',
};

export type CardProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Kiểu khung: nền, viền, bóng */
  appearance?: CardTheme;
  /** @deprecated Dùng `appearance` — sẽ gỡ ở bản sau */
  theme?: CardTheme;
  spacing?: CardSpacing;
  /** Card đang được chọn trong nhóm (gói, phương thức) — viền 2px Border/Active/Neutral/Solid */
  selected?: boolean;
  /** @deprecated Dùng `selected` (`active` dành cho vị trí điều hướng) — sẽ gỡ ở bản sau */
  active?: boolean;
  /** Card bấm được: hover nâng + shadow, nhấn co. Render <button> nếu có onClick */
  interactive?: boolean;
  children?: ReactNode;
  dataId?: string;
};

/**
 * Card — khung nhóm nội dung. Animation: (interactive) hover nâng -4px + shadow Level-2 (450ms ease-zen-smooth),
 * nhấn co 0.98; đổi selected → viền 2px chuyển mượt.
 */
export function Card({ appearance = 'default', theme: legacyTheme, spacing = 'md', selected, active: legacyActive, interactive, className, children, dataId, onClick, ...rest }: CardProps) {
  const theme = legacyTheme ?? appearance;
  const active = selected ?? legacyActive;
  const cls = cn(
    'relative flex flex-col gap-2.5 text-left transition-[transform,box-shadow] duration-(--transition-duration-zen-slow) ease-zen-smooth',
    THEME[theme],
    SPACING[spacing],
    active && 'ring-(length:--zen-size-border-active) ring-inset ring-(color:--zen-border-color-selected-neutral)',
    (interactive || onClick) && 'cursor-pointer hover:-translate-y-1 hover:shadow-zen-bottom_02 active:scale-[0.98]',
    className,
  );
  if (onClick)
    return (
      <button data-ds="Card" type="button" data-id={dataId} aria-pressed={active} onClick={onClick as never} className={cn(cls, 'w-full')}>
        {children}
      </button>
    );
  return (
    <div data-ds="Card" data-id={dataId} className={cls} {...rest}>
      {children}
    </div>
  );
}
