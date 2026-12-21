'use client';

/**
 * Phía TRONG iframe preview component DS (tách từ DsPreviewRoot 2026-12-15, plan-dmx-docs D2) — dùng chung 2 route:
 *   `/ds-preview/{lib}/{slug}` (ZEN — DsPreviewRoot) · `/ds/dmx-preview/{slug}` (ĐMX — DmxPreview).
 *   - Mode token: theo dõi <html> trang cha → chép sang iframe → báo `mode` · báo cao nội dung `size` · xong lần đầu báo `ready`
 *   - Chỉ `next dev` + có `components`: gắn thêm `data-ds` cho comp LỒNG bên trong (dò React fiber). ĐMX tự gắn `data-ds` ở gốc component → không truyền
 * Không đụng token / class của DS nào.
 */
import { useEffect, type RefObject } from 'react';
import { MODE_ATTRS, PREVIEW_MSG, type PreviewMsg } from '@/lib/ds-preview';

const post = (msg: Omit<PreviewMsg, 'source'>) => {
  if (window.parent !== window) window.parent.postMessage({ source: PREVIEW_MSG, ...msg }, window.location.origin);
};

/** Fiber tag của nút DOM (HostComponent · HostRoot · HostPortal · HostHoistable · HostSingleton) — gặp là dừng leo */
const HOST_TAGS = new Set([3, 4, 5, 26, 27]);
type Fiber = { tag: number; type: unknown; return: Fiber | null };

/** Comp ZEN ngoài cùng render ra element này làm gốc (IconButton bọc Button → IconButton) */
function compOf(el: Element, names: Set<string>): string | null {
  const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  let f = key ? ((el as unknown as Record<string, Fiber>)[key]?.return ?? null) : null;
  let found: string | null = null;
  while (f && !HOST_TAGS.has(f.tag)) {
    const t = f.type as { name?: string; displayName?: string; render?: { name?: string }; type?: { name?: string } } | null;
    const n = typeof f.type === 'function' ? (t?.displayName ?? t?.name) : (t?.render?.name ?? t?.type?.name);
    if (n && names.has(n)) found = n;
    f = f.return;
  }
  return found;
}

/** `outer` = khung có đệm · `root` = gốc nội dung (đo chiều cao) */
export function usePreviewRoot(outerRef: RefObject<HTMLElement | null>, rootRef: RefObject<HTMLElement | null>, components?: string[]) {
  useEffect(() => {
    const root = rootRef.current;
    const outer = outerRef.current;
    if (!root || !outer) return;
    const names = new Set(components ?? []);
    const tag = () => {
      if (process.env.NODE_ENV !== 'development' || !names.size) return;
      // Cả lớp nổi portal ra <body> (modal, popover, toast) — trừ chính gốc
      for (const el of Array.from(document.body.querySelectorAll('*'))) {
        if (el === root || el.hasAttribute('data-ds') || el.closest('[data-ws-dev-overlay]')) continue;
        const n = compOf(el, names);
        if (n) el.setAttribute('data-ds', n);
      }
    };
    let timer = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(tag, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Cao nội dung (gốc + đệm của khung ngoài) → trang cha đặt cao iframe
    const size = () => {
      const cs = getComputedStyle(outer);
      post({ type: 'size', height: Math.ceil(root.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) });
    };
    const ro = new ResizeObserver(size);
    ro.observe(root);

    // Mode token theo trang cha
    let parentHtml: HTMLElement | null = null;
    try {
      parentHtml = window.parent !== window ? window.parent.document.documentElement : null;
    } catch {
      parentHtml = null;
    }
    const copyMode = () => {
      if (!parentHtml) return;
      for (const a of MODE_ATTRS) {
        const v = parentHtml.getAttribute(a);
        if (v && document.documentElement.getAttribute(a) !== v) document.documentElement.setAttribute(a, v);
      }
      post({ type: 'mode' });
    };
    const modeMo = parentHtml ? new MutationObserver(copyMode) : null;
    if (parentHtml) modeMo?.observe(parentHtml, { attributes: true, attributeFilter: [...MODE_ATTRS] });
    // Trang cha gỡ iframe thì React trong này không chạy dọn dẹp → observer gắn trên <html> trang cha giữ cả document iframe trong bộ nhớ
    const release = () => modeMo?.disconnect();
    window.addEventListener('pagehide', release);

    tag();
    size();
    post({ type: 'ready' });
    return () => {
      mo.disconnect();
      ro.disconnect();
      release();
      window.removeEventListener('pagehide', release);
      window.clearTimeout(timer);
    };
  }, [components]);
}
