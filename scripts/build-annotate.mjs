/**
 * Dựng `public/ui-annotate/bundle.js` — bản nhúng UI Annotate cho `/proto/*.html` (route /proto chèn trước </body>; trang khác của repo dự án
 * muốn ghi chú thì nạp cùng file này — KHÔNG thêm bộ nạp thứ 3).
 *
 * 1 NGUỒN DUY NHẤT (2026-11-25, sau vụ ghi chú bị tách 2 kho): engine (react-probe · shared · content) + prefix kho đọc từ
 * `public/ui-annotate/` — engine (sở hữu trong workspace, plan-zen Z-B) mà workspace + docs DS + mode Comment đang nạp. Prefix lấy từ `store.js` (`const PREFIX = "…"`),
 * KHÔNG khai ở đây → mọi trang chung 1 kho localStorage, ghi ở đâu cũng hiện ở mọi nơi, Copy .md ra 1 file.
 * Ghi chú cũ (bản nhúng ≤ 2026-11-24 ở DMX-AI-UI lưu `ui-annotate::`) tự gộp sang theo id rồi xoá khoá cũ — không có khoá cũ thì bỏ qua.
 * Bundle bọc engine trong hàm nhận `UIAStore` tự dựng (không tạo `window.UIAStore`) vì khác store.js 1 điểm: overlay luôn khởi động TẮT.
 *
 * Chạy: `node scripts/build-annotate.mjs` — chạy lại sau khi sửa engine (đánh dấu `[WS]`).
 *       `node scripts/build-annotate.mjs --check` — bundle lệch nguồn → exit 1 (không ghi file).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../public/ui-annotate/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const store = read('store.js');
const PREFIX = store.match(/const PREFIX = ["']([^"']+)["']/)?.[1];
if (!PREFIX) throw new Error('build-annotate: không tìm thấy `const PREFIX = "…"` trong public/ui-annotate/store.js — engine ZEN đổi cách lưu, soi lại trước khi build');
const version = store.match(/VERSION:\s*["'](\d+\.\d+)/)?.[1] ?? '2.7';

const shim = `
  const PREFIX = '${PREFIX}';
  // Overlay LUÔN khởi động TẮT (user chốt 2026-11-06): mỗi lần tải trang là ẩn, chỉ Option/Alt + Shift + H mới bật.
  // Làm ở tầng kho thay vì sửa engine (public/ui-annotate/ là bản sync ZEN, không sửa): \`get\` luôn báo tắt,
  // \`set\` không ghi khoá này xuống localStorage → bật/tắt chỉ sống trong trang đang mở, không nhớ sang lần sau.
  const ENABLED_KEY = 'settings::enabled';
  const listeners = [];
  const parse = (v) => { try { return JSON.parse(v); } catch { return undefined; } };
  // Gộp kho cũ (bản nhúng ≤ 2026-11-24 lưu 'ui-annotate::') vào kho chung, theo id, rồi xoá khoá cũ
  try {
    const LEGACY = 'ui-annotate::';
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith(LEGACY)) continue;
      const key = k.slice(LEGACY.length);
      const old = parse(localStorage.getItem(k));
      const cur = parse(localStorage.getItem(PREFIX + key));
      if (key.startsWith('notes::') && Array.isArray(old)) {
        const list = Array.isArray(cur) ? cur.slice() : [];
        const ids = new Set(list.map((n) => n && n.id));
        for (const n of old) if (n && !ids.has(n.id)) list.push(n);
        list.sort((a, b) => parseInt(a && a.id, 10) - parseInt(b && b.id, 10));
        localStorage.setItem(PREFIX + key, JSON.stringify(list));
      } else if (cur === undefined && key !== 'settings::enabled') {
        localStorage.setItem(k.replace(LEGACY, PREFIX), localStorage.getItem(k));
      }
      localStorage.removeItem(k);
    }
  } catch {}
  const local = {
    async get(keys) {
      const out = {};
      try {
        const want = keys == null ? null : [].concat(keys);
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || !k.startsWith(PREFIX)) continue;
          const key = k.slice(PREFIX.length);
          if (!want || want.includes(key)) out[key] = parse(localStorage.getItem(k));
        }
        if (!want || want.includes(ENABLED_KEY)) out[ENABLED_KEY] = false;
      } catch {}
      return out;
    },
    async set(obj) {
      try { for (const [k, v] of Object.entries(obj)) if (k !== ENABLED_KEY) localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch {}
    },
    async remove(keys) {
      try { for (const k of [].concat(keys)) localStorage.removeItem(PREFIX + k); } catch {}
    },
  };
  // Tab khác cùng origin ghi note → báo như chrome.storage.onChanged
  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    const changes = { [e.key.slice(PREFIX.length)]: { newValue: e.newValue == null ? undefined : parse(e.newValue) } };
    for (const fn of listeners) fn(changes, 'local');
  });
  return { VERSION: '${version}.0', local, onChanged: { addListener: (fn) => listeners.push(fn) } };`;

const out = `/* SINH TỰ ĐỘNG bởi scripts/build-annotate.mjs — KHÔNG sửa tay. UI Annotate v${version} nhúng thẳng vào trang (không cần cài extension). */
(() => {
  if (window.top !== window) return;
  // Đã cài extension UI Annotate → extension tự chèn overlay (#ui-annotate-root), bản nhúng đứng ngoài để khỏi 2 nút / 2 panel.
  // Chờ 1 nhịp sau load để content script của extension (document_idle) kịp chạy trước.
  const start = () => setTimeout(() => {
    if (document.getElementById('ui-annotate-root')) return;
${read('react-probe.js')}
    ((UIAStore) => {
${read('shared.js')}
${read('content.js')}
    })((() => {${shim}
    })());
  }, 600);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
`;
const dst = new URL('../public/ui-annotate/bundle.js', import.meta.url);
if (process.argv.includes('--check')) {
  let cur = '';
  try { cur = readFileSync(dst, 'utf8'); } catch {}
  if (cur !== out) {
    console.error('build-annotate --check: public/ui-annotate/bundle.js LỆCH public/ui-annotate/ (engine hoặc kho) → chạy `node scripts/build-annotate.mjs`');
    process.exit(1);
  }
  console.log(`build-annotate --check: OK — bundle khớp nguồn, kho "${PREFIX}"`);
} else {
  writeFileSync(dst, out);
  console.log('public/ui-annotate/bundle.js', out.length, 'ký tự · kho', PREFIX);
}
