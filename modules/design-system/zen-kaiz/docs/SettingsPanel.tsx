'use client';

import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconSliders04Line } from '@zen/foundation/icon/icons';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { useThemeSettings, type ThemeSettings } from '@zen/snowflake/workspace/docs-theme/DocsTheme';

const ROWS: Array<{ key: keyof ThemeSettings; label: string; hint: string; options: Array<{ value: string; label: string }> }> = [
  { key: 'emphasis', label: 'Emphasis', hint: 'Component Colors (Theme)', options: [{ value: 'neutral', label: 'Neutral' }, { value: 'brand', label: 'Brand' }] },
  { key: 'radius', label: 'Corner radius', hint: 'Corner Radius', options: [{ value: 'rounded', label: 'Rounded' }, { value: 'standard', label: 'Standard' }] },
  { key: 'density', label: 'Density', hint: 'Component Size', options: [{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }] },
  { key: 'type', label: 'Type scale', hint: 'Typography Configuration', options: [{ value: 'base-14', label: 'Base 14' }, { value: 'base-16', label: 'Base 16' }] },
];

/** Popover chỉnh 4 mode token của Figma. Animation: scale-in từ góc phải trên. */
export function SettingsPanel() {
  const { settings, set } = useThemeSettings();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <IconButton icon={IconSliders04Line} label="Tuỳ chỉnh mode token" level="tertiary" size="md" onClick={() => setOpen((o) => !o)} aria-expanded={open} />
      {open && (
        <div className="glass absolute top-12 right-0 z-40 w-80 origin-top-right animate-zen-scale-in rounded-zen-3xl border zen-border-layer-4 zen-bg-layer-4 p-4 shadow-zen-popover">
          <p className="text-zen-body_md font-zen-semibold">Mode token (Figma Variables)</p>
          <p className="mb-3 text-zen-body_sm zen-object-tertiary">Đổi mode → toàn bộ component đổi theo, đúng 4 collection có nhiều mode trong .fig</p>
          <div className="flex flex-col gap-3">
            {ROWS.map((r) => (
              <div key={r.key} className="flex flex-col gap-1.5">
                <span className="text-zen-body_sm font-zen-medium">
                  {r.label} <span className="font-zen-regular zen-object-tertiary">· {r.hint}</span>
                </span>
                <Segmented block size="sm" aria-label={r.label} value={settings[r.key]} onChange={(v) => set(r.key, v as never)} options={r.options} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
