/**
 * Motion token ZEN cho hiệu ứng chạy bằng JS (Web Animations / requestAnimationFrame không nhận `var()`) — đọc giá trị thật trên <html>.
 * Dùng ở: panel "Thông tin luồng" thu vào nút · canvas Flow viewer phóng tới khung (2026-11-22). Chỉ gọi ở client.
 */
export const motionToken = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** "300ms" → 300 · "0.3s" → 300 */
export function motionMs(name: string) {
  const v = motionToken(name);
  const n = parseFloat(v);
  return Number.isFinite(n) ? (v.endsWith('ms') ? n : n * 1000) : 0;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "cubic-bezier(x1, y1, x2, y2)" → hàm easing t ∈ [0, 1] (giải x(t) bằng Newton). Không đọc được → ease-out bậc 3 */
export function cubicBezier(css: string): (x: number) => number {
  const m = css.match(/cubic-bezier\(([^)]+)\)/);
  const p = m?.[1].split(',').map(Number);
  if (!p || p.length !== 4 || p.some((n) => !Number.isFinite(n))) return (x) => 1 - (1 - x) ** 3;
  const [x1, y1, x2, y2] = p;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const curveX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const curveY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = curveX(t) - x;
      const s = slopeX(t);
      if (Math.abs(d) < 1e-5 || Math.abs(s) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - d / s));
    }
    return curveY(t);
  };
}
