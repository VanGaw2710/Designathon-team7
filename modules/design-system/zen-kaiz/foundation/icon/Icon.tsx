import type { SVGProps } from 'react';
import { cn } from '@zen/lib/cn';
import type { IconGlyph } from './types';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  /** Glyph import từ '@zen/foundation/icon/icons' — vd IconCheckLine */
  glyph: IconGlyph;
  /** Kích thước px — ZEN: tối thiểu 12, tối đa 56. Mặc định 20 (khung gốc 20×20) */
  size?: number;
  /** Nhãn cho screen reader. Không truyền = icon trang trí (aria-hidden) */
  label?: string;
};

/**
 * Icon ZEN Kaiz — 1.585 glyph gốc trích từ file .fig (khung 20×20, stroke 2 đã outline).
 * Màu = currentColor → đổi màu bằng class text-*.
 */
export function Icon({ glyph, size = 20, label, className, ...rest }: IconProps) {
  return (
    <svg data-ds="Icon"
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      data-icon={glyph.name}
      className={cn('shrink-0', className)}
      {...rest}
    >
      <path d={glyph.d} fillRule={glyph.eo ? 'evenodd' : undefined} clipRule={glyph.eo ? 'evenodd' : undefined} />
    </svg>
  );
}
