/** Đọc motion token từ CSS cho Web Animations API (element.animate) — giữ 1 nguồn sự thật với tokens.css */
type Duration = 'instant' | 'fast' | 'base' | 'slow' | 'slower';
type Easing = 'standard' | 'smooth' | 'emphasized' | 'spring' | 'bounce' | 'exit'; // emphasized · spring · bounce: CHỈ cảnh báo

const read = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Đọc thời gian token → ms. CSS sinh ra có thể rút `200ms` thành `.2s` → hiểu cả `s` lẫn `ms` */
export const motionMs = (d: Duration) => {
  const v = read(`--transition-duration-zen-${d}`);
  const n = parseFloat(v) || 0;
  return v.endsWith('ms') || !v.endsWith('s') ? n : n * 1000;
};
export const motionEase = (e: Easing) => read(`--ease-zen-${e}`) || 'ease';
