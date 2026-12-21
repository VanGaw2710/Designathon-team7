/**
 * store.js — thay chrome.storage.local của bản extension bằng localStorage.
 *
 * Bản extension cần chrome.storage vì chạy trên mọi website; bản nhúng sẵn trong
 * source chỉ chạy trên chính origin này (http://localhost:6868) nên localStorage
 * là đủ. Giữ nguyên API dạng Promise + onChanged để shared.js / content.js gần như
 * không phải sửa. Đồng bộ giữa các tab qua sự kiện `storage` của trình duyệt.
 */
(() => {
  "use strict";
  if (window.UIAStore) return;

  const PREFIX = "uia::";
  const listeners = new Set();

  const read = (k) => {
    try {
      const raw = localStorage.getItem(PREFIX + k);
      return raw == null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  };
  const ownKeys = () => {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
      }
    } catch {
      /* localStorage bị chặn (private mode) — trả kho rỗng */
    }
    return out;
  };
  const emit = (changes) => listeners.forEach((fn) => fn(changes, "local"));

  const local = {
    async get(keys) {
      const list = keys == null ? ownKeys() : Array.isArray(keys) ? keys : [keys];
      const bag = {};
      for (const k of list) {
        const v = read(k);
        if (v !== undefined) bag[k] = v;
      }
      return bag;
    },
    async set(items) {
      const changes = {};
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: read(k), newValue: v };
        try {
          localStorage.setItem(PREFIX + k, JSON.stringify(v));
        } catch {
          /* đầy quota — bỏ qua, không làm hỏng trang */
        }
      }
      emit(changes);
    },
    async remove(keys) {
      const changes = {};
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        changes[k] = { oldValue: read(k), newValue: undefined };
        try {
          localStorage.removeItem(PREFIX + k);
        } catch {}
      }
      emit(changes);
    },
  };

  // Tab khác cùng origin ghi → phát lại dạng chrome.storage.onChanged
  window.addEventListener("storage", (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    const parse = (s) => {
      try {
        return s == null ? undefined : JSON.parse(s);
      } catch {
        return undefined;
      }
    };
    emit({ [e.key.slice(PREFIX.length)]: { oldValue: parse(e.oldValue), newValue: parse(e.newValue) } });
  });

  window.UIAStore = {
    VERSION: "2.7.0",
    local,
    onChanged: { addListener: (fn) => listeners.add(fn) },
  };
})();
