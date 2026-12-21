import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';
export type SpinnerTone = 'neutral' | 'accent' | 'on-colors' | 'current';

const SIZE: Record<SpinnerSize, string> = {
  xs: 'size-3 border-[1.5px]',
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-10 border-[3px]',
};
const TONE: Record<SpinnerTone, string> = {
  neutral: 'zen-object-tertiary',
  accent: 'zen-object-brand-primary_subtle',
  'on-colors': 'zen-object-oncolor',
  current: 'text-current',
};

export type SpinnerProps = {
  size?: SpinnerSize;
  tone?: SpinnerTone;
  /** Nhãn trạng thái. Có thì hiện cạnh vòng xoay; không có thì trình đọc màn hình vẫn đọc "Đang tải" */
  label?: ReactNode;
  /** inline = nằm trong dòng chữ / nút · region = phủ giữa 1 vùng (panel, bảng) đang tải */
  layout?: 'inline' | 'region';
  className?: string;
  dataId?: string;
};

/**
 * Spinner — báo đang xử lý khi chưa biết bao lâu. Tải bố cục đã biết hình dạng → dùng Skeleton.
 * Vòng xoay 800ms linear (token --animate-zen-spin) · region xếp dọc giữa vùng, nhãn dưới.
 */
export function Spinner({ size = 'md', tone = 'neutral', label, layout = 'inline', className, dataId }: SpinnerProps) {
  const region = layout === 'region';
  return (
    <span
      role="status"
      aria-live="polite"
      data-ds="Spinner"
      data-id={dataId}
      className={cn(
        TONE[tone],
        region ? 'flex min-h-32 w-full flex-col items-center justify-center gap-3' : 'inline-flex items-center gap-2 align-middle',
        className,
      )}
    >
      <span aria-hidden className={cn('shrink-0 animate-zen-spin rounded-zen-pill border-current border-r-transparent', SIZE[region && size === 'md' ? 'lg' : size])} />
      {label ? <span className="text-zen-body_sm zen-object-tertiary">{label}</span> : <span className="sr-only">Đang tải</span>}
    </span>
  );
}
