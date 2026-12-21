/** Tuỳ chọn giao diện của workspace (theme, độ rộng panel) — lưu localStorage, áp lên <html> trước hydrate. */
export const PREFS_KEY = 'workspace-prefs';

export const PANEL_WIDTH = { min: 240, max: 480, default: 307 } as const; // 307 = wireframe Figma (PLAN §1)
/** Panel phải "Thông tin luồng" của Flow viewer — kéo giãn như side panel (2026-11-22 user). 320 = w-80 cũ của cột phải */
export const INFO_WIDTH = { min: 280, max: 560, default: 320 } as const;
/** Drawer tài liệu .md (Tổng quan · Flow) — QC 2026-12-03: kéo mép trái đổi bề rộng. 720 = w-180 cũ · rộng nhất còn kẹp theo màn (DocDrawer chừa nền) */
export const DOC_WIDTH = { min: 480, max: 1600, default: 720 } as const;

export type Theme = 'light' | 'dark';
/** flowInfo: panel phải "Thông tin luồng" ở trang Tổng quan ảnh đang mở (false = đã thu gọn) — nhớ qua các luồng / lần tải trang ·
 *  infoWidth: độ rộng cột phải Flow viewer (Thông tin luồng · Inspect, mọi mode) ·
 *  panelCollapsed: side panel trái đã thu (QC 2026-11-29: nút ở đầu side panel — trước ở đáy rail) · inspect: panel Inspect của trang màn đang mở ·
 *  railExpanded: rail mở rộng hiện nhãn tab (QC 2026-11-29 — nút đáy rail thu / mở chính rail) ·
 *  iosCutout: vỏ iPhone khung Mobile của Flow viewer — tai thỏ (đời theo breakpoint) | Dynamic Island (QC 2026-11-29, chọn ở Thông tin luồng) ·
 *  docWidth: bề rộng drawer tài liệu .md (QC 2026-12-03) — chỉ đọc lúc mở drawer, không cần áp trước hydrate ·
 *  stepCard: thẻ Mô tả bước cạnh khung màn Flow viewer đang bật (plan-flow-graph G2) */
export type IosCutout = 'notch' | 'island';
export type WorkspacePrefs = { theme: Theme; panelWidth: number; flowInfo: boolean; infoWidth: number; panelCollapsed: boolean; inspect: boolean; railExpanded: boolean; iosCutout: IosCutout; docWidth: number; stepCard: boolean };

export const DEFAULT_PREFS: WorkspacePrefs = { theme: 'light', panelWidth: PANEL_WIDTH.default, flowInfo: true, infoWidth: INFO_WIDTH.default, panelCollapsed: false, inspect: true, railExpanded: false, iosCutout: 'notch', docWidth: DOC_WIDTH.default, stepCard: true };

/** Cờ trên <html> khi rail mở rộng (biến thể `rail-open:` ở globals.css) */
/** Bấm số nhánh (icon rẽ nhánh) ở panel trái → bật thẻ Mô tả bước của Flow viewer (QC 2026-12-20 đợt 6 #3) */
export const STEP_CARD_OPEN_EVENT = 'ws:step-card-open';
export const RAIL_EXPANDED_ATTR = 'data-rail-expanded';
export function applyRailExpanded(expanded: boolean) {
  document.documentElement.toggleAttribute(RAIL_EXPANDED_ATTR, expanded);
}

/** Cờ trên <html> khi side panel trái đã thu (globals.css ẩn [data-dock], hiện nút mở lại — biến thể `panel-collapsed:`) */
export const PANEL_COLLAPSED_ATTR = 'data-panel-collapsed';
export function applyPanelCollapsed(collapsed: boolean) {
  document.documentElement.toggleAttribute(PANEL_COLLAPSED_ATTR, collapsed);
}

export function readPrefs(): WorkspacePrefs {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(patch: Partial<WorkspacePrefs>) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
  } catch {}
}

/** Đặt độ rộng qua biến CSS trên <html> — SidePanel đọc w-(--ws-panel-w) · cột phải Flow viewer đọc w-(--ws-info-w) */
export function applyPanelWidth(w: number) {
  document.documentElement.style.setProperty('--ws-panel-w', `${w}px`);
}
export function applyInfoWidth(w: number) {
  document.documentElement.style.setProperty('--ws-info-w', `${w}px`);
}

/** Chạy trong <head> trước hydrate → không nháy theme / độ rộng panel / side panel đã thu / rail mở rộng */
const clampJs = (v: string, l: { min: number; max: number; default: number }) => `Math.min(${l.max},Math.max(${l.min},+${v}||${l.default}))`;
export const prefsInitScript = `(function(){try{var p=Object.assign(${JSON.stringify(DEFAULT_PREFS)},JSON.parse(localStorage.getItem('${PREFS_KEY}')||'{}'));var e=document.documentElement;e.dataset.theme=p.theme==='dark'?'dark':'light';e.style.setProperty('--ws-panel-w',${clampJs('p.panelWidth', PANEL_WIDTH)}+'px');e.style.setProperty('--ws-info-w',${clampJs('p.infoWidth', INFO_WIDTH)}+'px');if(p.panelCollapsed)e.setAttribute('${PANEL_COLLAPSED_ATTR}','');if(p.railExpanded)e.setAttribute('${RAIL_EXPANDED_ATTR}','');}catch(_){}})();`;
