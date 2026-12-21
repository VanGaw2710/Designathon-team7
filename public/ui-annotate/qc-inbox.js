/* Hộp thư QC (2026-11-25, skill /qc) — VIẾT TAY, chỉ chạy ở localhost. Đồng bộ kho ghi chú UI Annotate (localStorage `uia::notes::*`,
 * chung cho trang workspace · mode Comment · bản nhúng /proto) về dev server → Claude đọc bằng `node scripts/qc.ts`.
 * Ghi chú Claude đã xử lý → xoá khỏi kho ở đây rồi phát StorageEvent để engine trong trang vẽ lại danh sách.
 * KHÔNG đụng engine (public/ui-annotate/ = bản sync ZEN): chỉ đọc / ghi localStorage. Nạp bởi (chỉ next dev): UiAnnotate workspace ·
 * route /proto (`.html` mở thẳng) — repo dự án nạp thêm ở chỗ khác thì ghi ở repo đó.
 * QC 2026-12-03: gửi kèm đề xuất sửa tài liệu (localStorage `uia-doc::proposals` — drawer tài liệu, src/lib/doc-proposals.ts),
 * Claude áp xong thì xoá như ghi chú + phát StorageEvent để drawer đọc lại. */
(() => {
  if (window.top !== window || window.__uiaQcInbox) return;
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  window.__uiaQcInbox = true;
  // 2026-12-03: đọc cả kho 1 dấu hai chấm `uia:notes::*` — engine nhúng riêng của repo dự án (vd engine riêng của app clone, store PREFIX "uia:" — back-port từ SEO-Filter)
  // cùng origin với workspace → gộp theo origin, xoá thì ghi trả đúng khoá gốc
  const KEY = /^uia:{1,2}notes::/;
  const DOCS = 'uia-doc::proposals';
  const API = '/api/qc-inbox';
  let client = '';
  try {
    client = localStorage.getItem('uia-qc::client') || Math.random().toString(36).slice(2, 10);
    localStorage.setItem('uia-qc::client', client);
  } catch {
    return;
  }

  /** khoá localStorage → { origin, list } */
  const stores = () => {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const m = k && KEY.exec(k);
      if (!m) continue;
      try {
        const v = JSON.parse(localStorage.getItem(k));
        if (Array.isArray(v)) out.push({ key: k, origin: k.slice(m[0].length), list: v });
      } catch {}
    }
    return out;
  };
  const read = () => {
    const out = {};
    for (const { origin, list } of stores()) out[origin] = [...(out[origin] || []), ...list];
    return out;
  };

  const readDocs = () => {
    try {
      const v = JSON.parse(localStorage.getItem(DOCS) || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  };

  const save = (key, list) => {
    const oldValue = localStorage.getItem(key), newValue = JSON.stringify(list);
    localStorage.setItem(key, newValue);
    window.dispatchEvent(new StorageEvent('storage', { key, oldValue, newValue, storageArea: localStorage, url: location.href }));
  };

  const prune = (done) => {
    if (!done || !done.length) return;
    const gone = new Set(done);
    for (const { key, list } of stores()) {
      const keep = list.filter((n) => !(n && gone.has(n.id)));
      if (keep.length !== list.length) save(key, keep);
    }
    const docs = readDocs(), keepDocs = docs.filter((d) => !(d && gone.has(d.id)));
    if (keepDocs.length !== docs.length) save(DOCS, keepDocs);
  };

  let sent = null;
  let busy = false;
  const push = async () => {
    const body = JSON.stringify({ client, notes: read(), docs: readDocs() });
    if (busy || body === sent) return;
    busy = true;
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      if (r.ok) { sent = body; prune((await r.json()).done); }
    } catch {} finally { busy = false; }
  };
  const pull = async () => {
    try {
      const r = await fetch(`${API}?client=${client}`, { cache: 'no-store' });
      if (r.ok) prune((await r.json()).done);
    } catch {}
    push();
  };

  pull();
  // Kho đổi (ghi chú mới / sửa / xoá) → gửi; so chuỗi tại chỗ, không gọi mạng khi không đổi
  setInterval(push, 2000);
  // Quay lại tab (sau khi gõ /qc bên Claude) → hỏi id đã xử lý để xoá; rời tab → gửi nốt
  addEventListener('focus', pull);
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? pull() : push()));
  addEventListener('blur', push);
})();
