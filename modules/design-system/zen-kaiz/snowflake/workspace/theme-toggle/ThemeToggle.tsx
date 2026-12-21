'use client';

import { useEffect, useState } from 'react';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconMoon02Line, IconSunLine } from '@zen/foundation/icon/icons';
import { writePrefs, type Theme } from '@/lib/workspace-prefs';

/** State + hành động đổi Light/Dark — ghi data-theme lên <html> (token ZEN tự đổi) + lưu localStorage.
 *  QC 2026-11-29: tách hook để rail dựng nút dạng hàng có nhãn (như ô tab) khi rail mở rộng. */
export function useThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    writePrefs({ theme: next });
    setTheme(next);
  };

  return {
    theme,
    toggle,
    label: theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối',
    /** Nhãn ngắn cạnh icon (rail mở rộng) */
    short: theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối',
    icon: theme === 'dark' ? IconSunLine : IconMoon02Line,
  };
}

/** DỰNG — nút đổi Light/Dark (chỉ icon). */
export function ThemeToggle({ dataId = 'theme-toggle' }: { dataId?: string }) {
  const { label, icon, toggle } = useThemeToggle();
  return (
    <Tooltip content={label} side="right" dataId={`${dataId}-tooltip`}>
      <IconButton dataId={dataId} icon={icon} label={label} level="flat" size="lg" onClick={toggle} />
    </Tooltip>
  );
}
