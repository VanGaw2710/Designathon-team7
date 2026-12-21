'use client';

/**
 * DỰNG (2026-11-24, back-port từ DMX-AI-UI) — UI Annotate trên chính trang workspace (/overview · /flow · /design-system). Không render gì.
 * Nạp engine UI Annotate `public/ui-annotate/` (sở hữu trong workspace từ 2026-12-14 — plan-zen Z-B, sửa có chủ đích đánh dấu `[WS]`) vào document trang: nhấn A + click element → ghi chú →
 * Alt+Shift+A mở danh sách → Copy .md. Alt+Shift+H ẩn / hiện overlay. Kho: localStorage `uia::*` (chung với mode Comment).
 * Engine tự theo dõi đổi path khi điều hướng client-side → ghim đúng trang. Nạp 1 lần cho cả root layout.
 * Mode Comment của Flow viewer vẫn bơm engine riêng vào iframe prototype (src/lib/ui-annotate.ts) — 2 bản khác window, không đụng nhau.
 * Cả 3 nơi (trang này · mode Comment · bản nhúng `/ui-annotate/bundle.js` trong `/proto/*.html`) chung 1 kho `uia::` (2026-11-25).
 * MẶC ĐỊNH TẮT (2026-12-09): chỉ nạp khi bật — thêm `?annotate=1` vào URL (nhớ lại ở localStorage `ws::annotate`, `?annotate=0` để tắt)
 * hoặc nhấn Alt+Shift+H lúc engine chưa nạp (bật + reload; khi đã nạp, H là công tắc ẩn / hiện của chính engine). Bản nhúng `/proto/*.html` đọc cùng cờ (cùng origin).
 * `NEXT_PUBLIC_UI_ANNOTATE=0` vẫn là công tắc cứng tắt hẳn (cùng cờ với trang docs DS).
 */
import { useEffect } from 'react';

const SCRIPTS = ['store.js', 'react-probe.js', 'shared.js', 'content.js'].map((name) => `/ui-annotate/${name}`);
// Hộp thư QC (skill /qc, 2026-11-25) — chỉ next dev: đồng bộ ghi chú về /api/qc-inbox (file viết tay của workspace)
if (process.env.NODE_ENV === 'development') SCRIPTS.push('/ui-annotate/qc-inbox.js');
const ENABLED = process.env.NEXT_PUBLIC_UI_ANNOTATE !== '0';
const FLAG = 'ws::annotate';

/** Cờ bật theo nhu cầu: `?annotate=1|0` ghi vào localStorage, không có thì đọc lại giá trị đã nhớ. Mặc định tắt. */
function annotateOn(): boolean {
  try {
    const q = new URLSearchParams(location.search).get('annotate');
    if (q === '1') localStorage.setItem(FLAG, '1');
    else if (q === '0') localStorage.removeItem(FLAG);
    return localStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
}

export function UiAnnotate() {
  useEffect(() => {
    // Trang workspace mở trong iframe (preview comp DS `/ds-preview/…`) → đứng ngoài như bản nhúng /ui-annotate/bundle.js — trang cha đã có engine
    if (!ENABLED || window.top !== window) return;
    // Alt+Shift+H lúc engine chưa nạp → bật cờ + reload. Engine nạp rồi thì nó bắt H ở capture + stopPropagation → handler này không chạy (không trùng)
    const onKey = (e: KeyboardEvent) => {
      if (!(e.altKey && e.shiftKey && e.code === 'KeyH')) return;
      e.preventDefault();
      try {
        localStorage.setItem(FLAG, '1');
      } catch {}
      location.reload();
    };
    window.addEventListener('keydown', onKey);
    if (!annotateOn()) return () => window.removeEventListener('keydown', onKey);
    let cancelled = false;
    (async () => {
      // Tuần tự: content.js cần window.AN (shared.js), shared.js cần window.UIAStore (store.js)
      for (const name of SCRIPTS) {
        if (cancelled || document.querySelector(`script[data-ui-annotate="${name}"]`)) continue;
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement('script');
          s.src = name;
          s.dataset.uiAnnotate = name;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error(`ui-annotate: không tải được ${name}`));
          document.body.appendChild(s);
        });
      }
    })().catch((err) => console.warn(err));
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
    };
  }, []);
  return null;
}
