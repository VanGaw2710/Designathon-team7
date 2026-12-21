import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { toneClass, type Tone, type ToneVariant } from '@zen/lib/tones';

export type AvatarSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
export type AvatarStatus = 'active' | 'pending' | 'inactive' | 'disabled';

/* Nguồn: Avatar › Avatar/Single — kích thước = Image-Size/* (20→112 Compact).
   Square radius: 2XS/XS 4 · S 8 · M/L 12 · XL 16 · 2XL 20 · 3XL 28. Status: 8 (≤L, viền 2) · 12 (XL) · 16 (2XL/3XL, viền 3) */
const SIZE: Record<AvatarSize, { box: string; square: string; text: string; status: string }> = {
  '2xs': { box: 'size-(--zen-size-image_2xs)', square: 'rounded-zen-xs', text: 'text-zen-caption font-zen-medium', status: 'size-2 ring-2' },
  xs: { box: 'size-(--zen-size-image_xs)', square: 'rounded-zen-xs', text: 'text-zen-body_sm font-zen-medium', status: 'size-2 ring-2' },
  sm: { box: 'size-(--zen-size-image_sm)', square: 'rounded-zen-sm', text: 'text-zen-body_md font-zen-medium', status: 'size-2 ring-2' },
  md: { box: 'size-(--zen-size-image_md)', square: 'rounded-zen-md', text: 'text-zen-subheading font-zen-medium', status: 'size-2 ring-2' },
  lg: { box: 'size-(--zen-size-image_lg)', square: 'rounded-zen-md', text: 'text-zen-heading_4 font-zen-semibold', status: 'size-2 ring-2' },
  xl: { box: 'size-(--zen-size-image_xl)', square: 'rounded-zen-lg', text: 'text-zen-heading_3 font-zen-semibold', status: 'size-3 ring-2' },
  '2xl': { box: 'size-(--zen-size-image_2xl)', square: 'rounded-zen-xl', text: 'text-zen-heading_2 font-zen-semibold', status: 'size-4 ring-3' },
  '3xl': { box: 'size-(--zen-size-image_3xl)', square: 'rounded-zen-3xl', text: 'text-zen-display_3 font-zen-semibold', status: 'size-4 ring-3' },
};

/* Status: Active = Positive · Pending = Warning · Inactive = Negative · Disabled = Neutral solid disabled */
const STATUS: Record<AvatarStatus, string> = {
  active: 'zen-bg-success',
  pending: 'zen-bg-warning',
  inactive: 'zen-bg-error',
  disabled: 'zen-bg-disabled-neutral',
};

export type AvatarProps = {
  /** Ảnh (Theme=Photo). Không có → hiện chữ cái đầu của name */
  src?: string;
  name?: string;
  /** Nội dung tuỳ biến (icon) thay chữ cái */
  children?: ReactNode;
  shape?: 'circle' | 'square';
  size?: AvatarSize;
  tone?: Tone;
  variant?: ToneVariant;
  status?: AvatarStatus;
  className?: string;
  dataId?: string;
};

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/**
 * Avatar — ảnh / chữ cái / icon đại diện người dùng. Animation: hover nâng 2px + phóng 1.05 (ease-zen-smooth),
 * chấm Active có vòng ping lan toả.
 */
export function Avatar({ src, name, children, shape = 'circle', size = 'md', tone = 'accent', variant = 'subtle', status, className, dataId }: AvatarProps) {
  const s = SIZE[size];
  const radius = shape === 'circle' ? 'rounded-zen-pill' : s.square;
  return (
    <span data-ds="Avatar"
      data-id={dataId}
      title={name}
      className={cn(
        'relative inline-flex shrink-0 select-none transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth hover:z-10 hover:-translate-y-0.5 hover:scale-105',
        s.box,
        className,
      )}
    >
      <span
        className={cn(
          'flex size-full items-center justify-center overflow-hidden ring-1 ring-(color:--zen-border-color-inverse)',
          radius,
          src ? 'zen-bg-layer-2' : toneClass(tone, variant),
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={name ?? ''} className="size-full object-cover" />
        ) : (
          (children ?? <span className={cn('leading-none', s.text)}>{initials(name)}</span>)
        )}
      </span>
      {status && (
        <span
          role="status"
          aria-label={`Trạng thái: ${status}`}
          className={cn('absolute right-0 bottom-0 rounded-zen-pill ring-(color:--zen-border-color-inverse)', s.status, STATUS[status])}
        >
          {status === 'active' && <span aria-hidden className={cn('absolute inset-0 animate-zen-ping rounded-zen-pill', STATUS[status])} />}
        </span>
      )}
    </span>
  );
}

export type AvatarGroupProps = {
  items: Array<Pick<AvatarProps, 'src' | 'name' | 'tone'>>;
  size?: 'sm' | 'md';
  variant?: ToneVariant;
  /** Số avatar hiển thị tối đa — phần còn lại gom "+N" */
  max?: number;
  className?: string;
  dataId?: string;
};

/**
 * Avatar Group — Avatar/Group: chồng -8px. Animation: hover cả nhóm → giãn khoảng cách (gap 0 → 4px),
 * từng avatar vẫn nâng riêng.
 */
export function AvatarGroup({ items, size = 'md', variant = 'subtle', max = 4, className, dataId }: AvatarGroupProps) {
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  return (
    <span data-ds="AvatarGroup" data-id={dataId} className={cn('group/ag inline-flex items-center', className)}>
      {shown.map((a, i) => (
        <span key={i} className={cn('transition-[margin] duration-(--transition-duration-zen-slow) ease-zen-smooth', i > 0 && '-ml-2 group-hover/ag:ml-1')}>
          <Avatar {...a} size={size} variant={variant} />
        </span>
      ))}
      {rest > 0 && (
        <span className="-ml-2 transition-[margin] duration-(--transition-duration-zen-slow) ease-zen-smooth group-hover/ag:ml-1">
          <Avatar size={size} tone="neutral" variant={variant}>
            <span className="text-zen-body_sm font-zen-semibold">+{rest}</span>
          </Avatar>
        </span>
      )}
    </span>
  );
}
