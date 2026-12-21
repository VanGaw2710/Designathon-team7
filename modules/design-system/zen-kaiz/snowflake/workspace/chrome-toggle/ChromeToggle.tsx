'use client';

/**
 * DỰNG — phím Cmd/Ctrl + \ ẩn / hiện chrome workspace (src/lib/chrome.ts). Không render gì.
 * Phím bấm khi focus đang trong iframe prototype: FlowViewer tự chuyển ra (iframe cùng origin).
 */
import { useEffect } from 'react';
import { isChromeToggleKey, toggleChrome } from '@/lib/chrome';

export function ChromeToggle() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isChromeToggleKey(e) || e.repeat) return;
      e.preventDefault();
      toggleChrome();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return null;
}
