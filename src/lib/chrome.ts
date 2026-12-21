/**
 * Ẩn / hiện "chrome" của workspace (rail, side panel, toolbar, zoom, breakpoint, panel phải) — Cmd/Ctrl + \ (2026-11-22 user).
 * Cờ là attribute trên <html>; phần tử đánh dấu `data-chrome` bị ẩn bằng CSS (globals.css). Không lưu — reload là hiện lại.
 */
export const CHROME_HIDDEN_ATTR = 'data-chrome-hidden';

export const isChromeToggleKey = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && (e.code === 'Backslash' || e.key === '\\') && !e.shiftKey && !e.altKey;

export function toggleChrome() {
  document.documentElement.toggleAttribute(CHROME_HIDDEN_ATTR);
}
