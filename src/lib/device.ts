/**
 * Khung thiết bị theo breakpoint của Flow viewer (wireframe: 375 / 390 / 1440) — số tính toán, không phải style.
 * Dùng chung: FlowViewer (khung iframe + vỏ iPhone) · FlowOverview (ảnh chưa chụp) · modules/prototype/scripts/flow-shots.ts (khổ trình duyệt lúc chụp).
 * File không import gì — Node chạy thẳng được (script), Next import qua `@/lib/device`.
 */
const DEVICE_H: Record<number, number> = { 375: 812, 390: 844 };

export const deviceHeight = (w: number) => DEVICE_H[w] ?? (w >= 1024 ? 900 : Math.round(w * 2.165));
export const deviceName = (w: number) => (w >= 1024 ? 'Desktop' : w >= 600 ? 'Tablet' : 'Mobile');

/** Ảnh Tổng quan (modules/prototype/scripts/flow-shots.ts) chỉ chụp các cỡ này — user 2026-11-23 bỏ 390 (gần y 375, đỡ ~1/3 dung lượng git). Trang màn vẫn đủ breakpoint */
export const shotBreakpoint = (w: number) => w !== 390;

/**
 * Thư viện iOS · Device (tab Design System, QC 2026-11-29) — khung iPhone · Status bar · Home Indicator dựng sẵn cho mọi dự án.
 * Số đo theo pt của Apple (1pt = 1px CSS), lấy tròn từ safe area của từng đời máy: `statusBar` = safe area trên · `screenRadius` = bo màn ·
 * `cutout` = tai thỏ (notch) hoặc Dynamic Island. Home Indicator: vùng 34pt, thanh 134×5 cách đáy 8pt — giống nhau mọi đời có Face ID.
 */
export type IosModel = 'iphone-13-mini' | 'iphone-14' | 'iphone-16-pro' | 'iphone-16-pro-max';
type Cutout = { kind: 'island' | 'notch'; w: number; h: number; top: number };
export const IOS_MODELS: Record<IosModel, { label: string; w: number; h: number; statusBar: number; screenRadius: number; cutout: Cutout }> = {
  'iphone-13-mini': { label: 'iPhone 13 mini', w: 375, h: 812, statusBar: 50, screenRadius: 44, cutout: { kind: 'notch', w: 162, h: 32, top: 0 } },
  'iphone-14': { label: 'iPhone 14', w: 390, h: 844, statusBar: 47, screenRadius: 47, cutout: { kind: 'notch', w: 162, h: 32, top: 0 } },
  'iphone-16-pro': { label: 'iPhone 16 Pro', w: 402, h: 874, statusBar: 62, screenRadius: 55, cutout: { kind: 'island', w: 126, h: 37, top: 11 } },
  'iphone-16-pro-max': { label: 'iPhone 16 Pro Max', w: 440, h: 956, statusBar: 62, screenRadius: 62, cutout: { kind: 'island', w: 126, h: 37, top: 11 } },
};
export const IOS_HOME_INDICATOR = { area: 34, w: 134, h: 5, bottom: 8 } as const;
export const IOS_BEZEL = 12;

/** Đời máy gần nhất theo bề rộng (Flow viewer: breakpoint 375 → 13 mini · 390 → 14) — khác cỡ thì khung lấy cỡ breakpoint, giữ tai thỏ / status bar của đời gần nhất */
export const iosModelFor = (w: number): IosModel =>
  (Object.keys(IOS_MODELS) as IosModel[]).reduce((a, b) => (Math.abs(IOS_MODELS[b].w - w) < Math.abs(IOS_MODELS[a].w - w) ? b : a));

/**
 * Vỏ iPhone cho breakpoint Mobile (Flow viewer v3, 2026-11-29). QC 2026-11-29: dùng chung khung của thư viện iOS (IosDeviceFrame) —
 * trước là vỏ riêng `PHONE` (status bar 47 · Dynamic Island cho mọi cỡ). Desktop / Tablet + ảnh Tổng quan giữ khung phẳng.
 */
export const hasPhoneShell = (w: number) => deviceName(w) === 'Mobile';
/** Cỡ ngoài của khung thiết bị (gồm viền vỏ máy nếu có) — "vừa khung", vị trí panel cạnh khung */
export const frameSize = (w: number) => {
  const pad = hasPhoneShell(w) ? IOS_BEZEL * 2 : 0;
  return { w: w + pad, h: deviceHeight(w) + pad };
};
