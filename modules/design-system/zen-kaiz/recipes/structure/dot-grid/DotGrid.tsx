import { cn } from '@zen/lib/cn';

export type DotGridProps = {
  /** Khoảng cách 2 chấm ở tỉ lệ 1 (px của canvas). Mặc định 24 */
  gap?: number;
  /** Tỉ lệ zoom của canvas — lưới co giãn theo; dưới 0.5 thì thưa gấp đôi để không thành mảng xám */
  scale?: number;
  /** Dịch lưới theo camera (px màn hình) — truyền view.x / view.y để chấm trôi cùng nội dung khi pan */
  x?: number;
  y?: number;
  /** Màu chấm — giá trị CSS (vd `var(--…)`). Mặc định `--zen-border-color-neutral_subtle` */
  color?: string;
  className?: string;
  dataId?: string;
};

/** Cỡ ô lưới trên màn hình ứng với gap + scale (dùng chung với CanvasViewport) */
export const dotGridSize = (gap: number, scale: number) => gap * scale * (scale < 0.5 ? 2 : 1);

/**
 * Dot Grid — nền chấm kiểu FigJam của canvas: lớp `absolute inset-0` không bắt chuột, đặt làm con ĐẦU của khung canvas (khung có `relative`).
 * Bản gốc: nền chấm của /flow (FlowViewer · FlowOverview, plan-zen Z7). Chỉ vẽ chấm — màu nền do khung chứa đặt.
 */
export function DotGrid({ gap = 24, scale = 1, x = 0, y = 0, color = 'var(--zen-border-color-neutral_subtle)', className, dataId = 'dot-grid' }: DotGridProps) {
  const size = dotGridSize(gap, scale);
  return (
    <div
      aria-hidden
      data-ds="DotGrid"
      data-id={dataId}
      className={cn('pointer-events-none absolute inset-0', className)}
      style={{
        // Chấm bán kính 1px cố định ở mọi mức zoom (như FigJam) — không theo token cỡ
        backgroundImage: `radial-gradient(circle, ${color} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${x}px ${y}px`,
      }}
    />
  );
}
