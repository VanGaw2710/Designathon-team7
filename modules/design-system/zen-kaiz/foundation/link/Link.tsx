import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconArrowUpRightLine } from '@zen/foundation/icon/icons';

export type LinkVariant = 'inline' | 'standalone';
export type LinkTone = 'accent' | 'neutral';
export type LinkSize = 'sm' | 'md';

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** inline = nằm trong câu, luôn gạch chân · standalone = đứng riêng (đọc thêm, xem tất cả), gạch chân khi hover */
  variant?: LinkVariant;
  tone?: LinkTone;
  size?: LinkSize;
  /** Mở tab mới + icon mũi tên chéo + rel an toàn. Mặc định tự bật khi href bắt đầu bằng http */
  external?: boolean;
  /** Icon trước chữ (chỉ standalone) */
  icon?: IconGlyph;
  /** Đổi màu khi đã ghé — bật cho danh sách tài liệu, tắt cho điều hướng khung */
  showVisited?: boolean;
  disabled?: boolean;
  children: ReactNode;
  dataId?: string;
};

const TONE: Record<LinkTone, string> = {
  accent: 'zen-object-brand-primary hover:zen-object-brand-primary_strong',
  neutral: 'zen-object-primary hover:zen-object-secondary',
};
const SIZE: Record<LinkSize, { text: string; icon: number }> = { sm: { text: 'text-zen-body_sm', icon: 16 }, md: { text: 'text-zen-body_md', icon: 20 } };

/**
 * Link — điều hướng sang trang / tài liệu khác. Làm hành động (lưu, xoá) → dùng Button level="flat-accent".
 * Gạch chân dày dần khi hover (200ms) · focus ring toàn cục · external tự thêm target="_blank" rel="noopener noreferrer".
 */
export function Link({
  variant = 'inline',
  tone = 'accent',
  size = 'md',
  external,
  icon,
  showVisited,
  disabled,
  href,
  className,
  children,
  dataId,
  ...rest
}: LinkProps) {
  const isExternal = external ?? /^https?:\/\//.test(href ?? '');
  const s = SIZE[size];
  return (
    <a
      data-ds="Link"
      data-id={dataId}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={cn(
        'rounded-zen-xs underline-offset-[0.2em] transition-[color,text-decoration-color,text-decoration-thickness] duration-(--transition-duration-zen-fast) ease-zen-standard',
        variant === 'inline'
          ? 'underline decoration-current/40 decoration-1 hover:decoration-current hover:decoration-2'
          : cn('inline-flex items-center gap-1 font-zen-medium no-underline hover:underline hover:decoration-2', s.text),
        disabled ? 'pointer-events-none zen-object-disabled' : TONE[tone],
        showVisited && !disabled && 'visited:zen-object-information',
        className,
      )}
      {...rest}
    >
      {variant === 'standalone' && icon && <Icon glyph={icon} size={s.icon} />}
      {children}
      {isExternal && (
        <>
          <Icon glyph={IconArrowUpRightLine} size={variant === 'inline' ? 14 : s.icon} className="ml-0.5 inline align-[-0.1em]" />
          <span className="sr-only"> (mở tab mới)</span>
        </>
      )}
    </a>
  );
}
