'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { motionMs } from '@zen/lib/motion';

export type ProgressTheme = 'status' | 'accent' | 'neutral';

/* Nguồn: Progress › Progress-Bar — track 8px Neutral/Subtle bo full.
   Status: <34% Negative · <67% Warning · còn lại Positive (Figma Low 20% đỏ · Medium 40% vàng · Good 80% / Done 100% xanh)
   Accent: Background/Active/Accent/Solid · Neutral: Background/Active/Neutral/Solid */
const fillClass = (theme: ProgressTheme, v: number) => {
  if (theme === 'accent') return 'zen-bg-selected_strong';
  if (theme === 'neutral') return 'zen-bg-selected-neutral_strong';
  if (v < 34) return 'zen-bg-error';
  if (v < 67) return 'zen-bg-warning';
  return 'zen-bg-success';
};

export type ProgressBarProps = {
  /** 0–100. Bỏ trống + indeterminate = đang chạy không rõ % */
  value?: number;
  theme?: ProgressTheme;
  /** Nhãn bên phải (mặc định hiện %) — truyền null để ẩn */
  label?: React.ReactNode | null;
  indeterminate?: boolean;
  className?: string;
  dataId?: string;
  'aria-label'?: string;
};

/**
 * Tween số liệu bằng requestAnimationFrame: thanh fill và con số % chạy CÙNG 1 giá trị, liền mạch 0 → 1 → 2 … → 100.
 * Giá trị mới tới giữa chừng → chạy tiếp từ chỗ đang hiển thị (không quay về, không khựng chờ transition cũ xong).
 * Trước đây width dùng CSS transition ease-zen-smooth: mỗi bước +10% lại tăng tốc – nảy – dừng → nhìn giật từng nấc.
 */
function useTween(target: number) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  const cur = useRef(0);
  useEffect(() => {
    from.current = cur.current;
    const dist = Math.abs(target - from.current);
    // Quãng càng dài chạy càng lâu (0 → 100% ≈ 900ms), quãng ngắn tối thiểu 1 nhịp fast
    const dur = Math.max(motionMs('fast'), (dist / 100) * motionMs('slower') * 1.5);
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3); // giảm tốc nhẹ ở cuối — không nảy, số không chạy lùi
      cur.current = from.current + (target - from.current) * eased;
      setShown(cur.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/**
 * Progress Bar — Animation: thanh fill + con số % chạy liền mạch từ giá trị cũ tới giá trị mới (tween rAF, ease-out),
 * màu Status chuyển mượt theo ngưỡng, indeterminate trượt lặp.
 */
export function ProgressBar({ value = 0, theme = 'accent', label, indeterminate, className, dataId, ...aria }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value));
  const shown = useTween(v);
  return (
    <div data-ds="ProgressBar" data-id={dataId} className={cn('flex w-full items-center gap-2', className)}>
      <div
        role="progressbar"
        aria-label={aria['aria-label'] ?? 'Tiến độ'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : v}
        className="relative h-2 flex-1 overflow-hidden rounded-zen-pill zen-bg-neutral_subtle"
      >
        {indeterminate ? (
          <span className={cn('absolute inset-y-0 left-0 w-2/5 animate-zen-indeterminate rounded-zen-pill', fillClass(theme, 100))} />
        ) : (
          <span
            className={cn('block h-full rounded-zen-pill transition-[background-color] duration-(--transition-duration-zen-slow) ease-zen-standard', fillClass(theme, shown))}
            style={{ width: `${shown}%` }}
          />
        )}
      </div>
      {label !== null && !indeterminate && (
        <span className="min-w-10 text-right text-zen-body_md zen-object-primary tabular-nums">{label ?? `${Math.round(shown)}%`}</span>
      )}
    </div>
  );
}
