'use client';

import { useRef, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { motionEase, motionMs } from '@zen/lib/motion';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconXCircleSolid } from '@zen/foundation/icon/icons';

export type TagProps = {
  children: ReactNode;
  size?: 'md' | 'sm';
  /** Theme=Leading-Icon */
  icon?: IconGlyph;
  /** Theme=Leading-Photo */
  photo?: string;
  /** State=Error */
  error?: boolean;
  disabled?: boolean;
  /** Remove=Yes — có nút xoá; gọi sau khi animation thu nhỏ kết thúc */
  onRemove?: () => void;
  className?: string;
  dataId?: string;
};

/* Nguồn: Tag — Tag/Size (md 28 · sm 20 Compact), Tag/Spacing, Tag/{Background,Border}; label Inter Medium */
const SIZE = {
  md: { box: 'h-(--size-zen-tag_md) px-(--spacing-zen-tag-x_md) gap-(--spacing-zen-tag-gap_md)', text: 'px-(--spacing-zen-tag-text-x_md) text-zen-body_md', icon: 16, photo: 'size-4' },
  sm: { box: 'h-(--size-zen-tag_sm) px-(--spacing-zen-tag-x_sm) gap-(--spacing-zen-tag-gap_sm)', text: 'px-(--spacing-zen-tag-text-x_sm) text-zen-body_sm', icon: 12, photo: 'size-3' },
};

/**
 * Tag — nhãn gắn / phân loại có thể xoá. State Figma: Default · Hover · Focused · Disabled · Error.
 * Animation: vào = pop · hover nền 200ms · nút xoá xoay nhẹ · khi xoá: mờ + thu nhỏ, đồng thời co từ ĐÚNG bề rộng thật về 0
 * và nuốt luôn khoảng `gap` của hàng (margin âm) → tag bên cạnh trượt vào liền một nhịp, không khựng. Xong mới gọi onRemove.
 */
export function Tag({ children, size = 'md', icon, photo, error, disabled, onRemove, className, dataId }: TagProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const leaving = useRef(false);
  const s = SIZE[size];

  // Trước đây co max-width từ giá trị trần (100%) về 0: phần đầu chuyển động không làm tag nhỏ lại → đứng hình,
  // và gap của hàng vẫn còn tới lúc gỡ khỏi DOM → nhảy giật. Giờ đo bề rộng thật + gap rồi chạy 1 animation duy nhất.
  const remove = () => {
    const el = ref.current;
    if (!el || leaving.current) return;
    leaving.current = true;
    const parent = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const gap = parent ? parseFloat(parent.columnGap) || 0 : 0;
    const w = el.getBoundingClientRect().width;
    el.style.pointerEvents = 'none';
    el.animate(
      [
        { width: `${w}px`, marginRight: '0px', opacity: 1, transform: 'scale(1)' },
        { width: '0px', marginRight: `${-gap}px`, opacity: 0, transform: 'scale(0.6)', paddingLeft: '0px', paddingRight: '0px', borderWidth: '0px' },
      ],
      { duration: motionMs('base'), easing: motionEase('standard'), fill: 'forwards' },
    ).finished.then(() => onRemove?.(), () => onRemove?.());
  };

  return (
    <span data-ds="Tag"
      ref={ref}
      data-id={dataId}
      tabIndex={disabled ? undefined : 0}
      aria-disabled={disabled || undefined}
      className={cn(
        'group/tag inline-flex max-w-full shrink-0 animate-zen-pop items-center overflow-hidden rounded-zen-pill border font-zen-medium whitespace-nowrap',
        'transition-[background-color,border-color] duration-(--transition-duration-zen-fast) ease-zen-standard',
        s.box,
        error
          ? 'zen-border-error zen-bg-error_subtle zen-object-primary'
          : 'border-(--zen-border-color-tag) bg-(--zen-bg-color-tag) zen-object-primary hover:border-(--zen-border-color-tag_hover) hover:bg-(--zen-bg-color-tag_hover)',
        disabled && 'pointer-events-none zen-border-disabled zen-object-disabled',
        className,
      )}
    >
      {photo && <img src={photo} alt="" className={cn('shrink-0 rounded-zen-pill object-cover', s.photo)} />}
      {icon && <Icon glyph={icon} size={s.icon} className={error ? 'zen-object-error_subtle' : 'zen-object-tertiary'} />}
      <span className={cn('truncate', s.text)}>{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={`Xoá ${typeof children === 'string' ? children : 'tag'}`}
          disabled={disabled}
          onClick={remove}
          className="inline-flex shrink-0 rounded-zen-pill zen-object-placeholder transition-[color,rotate] duration-(--transition-duration-zen-base) ease-zen-smooth hover:rotate-90 hover:zen-object-secondary"
        >
          <Icon glyph={IconXCircleSolid} size={s.icon} />
        </button>
      )}
    </span>
  );
}
