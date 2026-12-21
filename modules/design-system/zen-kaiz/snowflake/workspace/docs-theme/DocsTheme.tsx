'use client';

/**
 * DỰNG — thay `ThemeProvider` của docs ZEN (trước Z2 sync-zen.mjs viết lại import về đây; nay docs ZEN import thẳng).
 * ZEN tự ghi `data-theme` + localStorage riêng → đụng ThemeToggle của workspace. Bản này:
 *   - Đọc 5 mode token thẳng từ `<html data-*>` (theo dõi bằng MutationObserver) → luôn khớp cái đang hiển thị
 *   - `set()` chỉ ghi attribute, KHÔNG lưu — reload về mặc định workspace (layout.tsx). Theme sáng/tối vẫn do ThemeToggle giữ
 * Không cần Provider: example + SettingsPanel gọi `useThemeSettings()` ở đâu cũng được.
 */
import { useCallback, useSyncExternalStore } from 'react';

export type ThemeSettings = {
  theme: 'light' | 'dark';
  emphasis: 'neutral' | 'brand';
  radius: 'rounded' | 'standard';
  density: 'compact' | 'comfortable';
  type: 'base-14' | 'base-16';
};

export const DEFAULT_SETTINGS: ThemeSettings = { theme: 'light', emphasis: 'neutral', radius: 'rounded', density: 'compact', type: 'base-14' };
const KEYS = Object.keys(DEFAULT_SETTINGS) as Array<keyof ThemeSettings>;

let cache: ThemeSettings = DEFAULT_SETTINGS;
let cacheKey = '';

function snapshot(): ThemeSettings {
  const d = document.documentElement.dataset;
  const key = KEYS.map((k) => d[k] ?? '').join('|');
  if (key !== cacheKey) {
    cacheKey = key;
    cache = Object.fromEntries(KEYS.map((k) => [k, d[k] || DEFAULT_SETTINGS[k]])) as ThemeSettings;
  }
  return cache;
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: KEYS.map((k) => `data-${k}`) });
  return () => mo.disconnect();
}

export function useThemeSettings() {
  const settings = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_SETTINGS);
  const set = useCallback(<K extends keyof ThemeSettings>(k: K, v: ThemeSettings[K]) => {
    document.documentElement.dataset[k] = v;
  }, []);
  return { settings, set };
}
