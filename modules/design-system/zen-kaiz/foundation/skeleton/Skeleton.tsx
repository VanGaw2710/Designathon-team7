import { cn } from '@zen/lib/cn';

export type SkeletonShape = 'rectangle' | 'pill' | 'round' | 'square';
export type SkeletonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

/* Nguồn: Skeleton › Skeleton/Shapes — cao 48/40/32/24/16 (Large → 2XSmall), fill Color/Background/Neutral/Subtle.
   Rectangle & Square bo 12 (Corner-Radius/Base) · Pill & Round bo full */
const H: Record<SkeletonSize, string> = { lg: 'h-12', md: 'h-10', sm: 'h-8', xs: 'h-6', '2xs': 'h-4' };
const SQ: Record<SkeletonSize, string> = { lg: 'size-12', md: 'size-10', sm: 'size-8', xs: 'size-6', '2xs': 'size-4' };

/** Nền shimmer dùng chung: dải sáng chạy ngang (animate-zen-shimmer 1.4s) trên Neutral/Subtle */
const SHIMMER =
  'animate-zen-shimmer zen-bg-neutral_subtle bg-[linear-gradient(90deg,transparent_0%,var(--zen-bg-color-neutral_pale)_50%,transparent_100%)] bg-size-[200%_100%]';

export type SkeletonProps = {
  shape?: SkeletonShape;
  size?: SkeletonSize;
  /** Rộng tuỳ ý cho rectangle/pill (class bố cục, vd w-40) */
  className?: string;
  /** Khối tuỳ kích thước (skeleton đúng bố cục màn thật): bỏ cao/rộng mặc định — kích thước lấy từ className (h-36, aspect-square w-full) */
  block?: boolean;
  dataId?: string;
};

/** Skeleton Shape — khối giữ chỗ khi tải. Animation: shimmer chạy ngang liên tục. */
export function Skeleton({ shape = 'rectangle', size = 'md', className, block, dataId }: SkeletonProps) {
  const square = shape === 'round' || shape === 'square';
  return (
    <span data-ds="Skeleton"
      aria-hidden
      data-id={dataId}
      className={cn(
        'block shrink-0',
        SHIMMER,
        !block && (square ? SQ[size] : cn(H[size], !/(^|\s)w-/.test(className ?? '') && 'w-20')),
        shape === 'pill' || shape === 'round' ? 'rounded-zen-pill' : 'rounded-zen-md',
        className,
      )}
    />
  );
}

/** Skeleton/Body-Text — 1/2/3/5 dòng cao 8, cách 8, dòng cuối ngắn hơn 40px (Figma). */
export function SkeletonText({ lines = 3, className, dataId }: { lines?: 1 | 2 | 3 | 5; className?: string; dataId?: string }) {
  return (
    <span data-ds="SkeletonText" aria-hidden data-id={dataId} className={cn('flex w-full flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className={cn('block h-2 rounded-zen-pill', SHIMMER, i === lines - 1 && lines > 1 ? 'w-[calc(100%-40px)]' : 'w-full')} />
      ))}
    </span>
  );
}

/** Skeleton/Heading-Text — Large 32 · Medium 24 · Small 16 cao, bo full. */
export function SkeletonHeading({ size = 'md', className, dataId }: { size?: 'lg' | 'md' | 'sm'; className?: string; dataId?: string }) {
  const h = { lg: 'h-8 w-28', md: 'h-6 w-24', sm: 'h-4 w-20' }[size];
  return <span data-ds="SkeletonHeading" aria-hidden data-id={dataId} className={cn('block rounded-zen-pill', SHIMMER, h, className)} />;
}
