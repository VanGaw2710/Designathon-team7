/**
 * Khung preview trang component Design System (PLAN §5.11 D — D14, 2026-11-29): route `/ds-preview/{lib}/{slug}` (NGOÀI nhóm `(workspace)`)
 * chỉ render export `Demo`, nạp trong 1 iframe cùng origin → Inspect (`attachDevInspector`) dùng nguyên như Flow viewer.
 * File này: hằng dùng chung 2 phía (trang cha ↔ iframe) — không đọc fs.
 */

/** 5 mode token ZEN trên <html> (ui.md) — iframe chép từ trang cha (SettingsPanel + ThemeToggle đổi ở trang cha) */
export const MODE_ATTRS = ['data-theme', 'data-emphasis', 'data-radius', 'data-density', 'data-type'] as const;

export const previewHref = (lib: string, slug: string) => `/ds-preview/${lib}/${slug}`;

/** Preview 1 demo ĐMX (plan-dmx-docs D2): route `/ds/dmx-preview/{slug}?demo={export}` ở nhóm (ds-dmx) — token ĐMX. Không có `demo` = demo đầu */
export const dmxPreviewHref = (slug: string, demo?: string) => `/ds/dmx-preview/${slug}${demo ? `?demo=${demo}` : ''}`;

/** Demo nhúng trong trang workspace (thẻ tổng quan D3 · trang component D4): `client=1` → không dựng demo ở server, xem `previewInitScript` */
export const dmxEmbedHref = (slug: string, demo: string) => `${dmxPreviewHref(slug, demo)}&client=1`;

/** iframe → trang cha (postMessage cùng origin): `ready` = đã hydrate + gắn data-ds · `mode` = đã áp mode token mới → Inspect quét lại */
export const PREVIEW_MSG = 'ws-ds-preview';
export type PreviewMsg = { source: typeof PREVIEW_MSG; type: 'ready' | 'mode' | 'size'; height?: number };

/** Chạy trong <body> iframe TRƯỚC hydrate: gắn `data-ds-embedded` khi nằm trong iframe (nền trong suốt — globals.css) · chép mode token của trang cha (không nháy) · đứng ngoài UI Annotate của root layout
 *  · nằm trong iframe: chặn focus() tới khi người dùng bấm / gõ trong khung (thẻ tổng quan `inert`: chặn hẳn) — demo có ô nhập tự focus (LoginForm) sẽ cướp con trỏ và kéo trang cha cuộn theo.
 *    Thuộc tính `autofocus` trong HTML server thì chặn bằng `dmxEmbedHref` (demo chỉ dựng ở client)
 *  (engine `public/ui-annotate/content.js` thoát sớm khi đã có cờ `__uiAnnotateLoaded` — trang cha có engine riêng, preview không cần nút "Ghi chú UI") */
export const previewInitScript = `(function(){try{window.__uiAnnotateLoaded=true;var d=document.documentElement;d.setAttribute('data-ds-preview','');if(window.parent!==window){d.setAttribute('data-ds-embedded','');var p=window.parent.document.documentElement;var H=HTMLElement.prototype,f=H.focus;H.focus=function(){};if(!window.frameElement.closest('[inert]'))['pointerdown','keydown'].forEach(function(t){addEventListener(t,function(){H.focus=f},{capture:true,once:true})});${JSON.stringify(MODE_ATTRS)}.forEach(function(a){var v=p.getAttribute(a);if(v)d.setAttribute(a,v)})}}catch(_){}})();`;
