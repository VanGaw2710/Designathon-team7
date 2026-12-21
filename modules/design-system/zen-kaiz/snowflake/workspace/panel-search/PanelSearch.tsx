'use client';

/**
 * DỰNG — ô tìm kiếm đầu thân side panel (Flow viewer · Design System, 2026-11-22). Bọc SearchBar của ZEN cỡ md (cao 40px ở density compact — user 2026-11-22).
 * Cmd / Ctrl + F = focus + chọn hết chữ trong ô tìm · Esc trong ô = xoá chữ (SearchBar lo).
 * v3 (2026-11-29): chip keycap ở mép phải ô khi ô trống (SearchBar không có slot đuôi → đặt đè, không bắt chuột).
 * QC 2026-11-29 (user: muốn search thì "cmd F"): phím tắt = Cmd + F (Ctrl + F ngoài macOS) — chặn ô tìm của trình duyệt khi trang có ô này.
 *   Trước: phím "/". Keycap = glyph Command của ZEN + chữ F (không dùng ký tự ⌘).
 */
import { useEffect, useRef } from 'react';
import { SearchBar } from '@zen/recipes/ui/search-bar/SearchBar';
import { Keycap } from '@zen/snowflake/workspace/keycap/Keycap';
import { IconCommandLine } from '@zen/foundation/icon/icons';

export type PanelSearchProps = {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  /** Số kết quả khi đang tìm — đọc cho trình đọc màn hình */
  count?: number;
  dataId?: string;
};

export function PanelSearch({ value, onChange, placeholder, count, dataId = 'panel-search' }: PanelSearchProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'f' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const input = boxRef.current?.querySelector('input');
      if (!input) return;
      e.preventDefault();
      input.focus();
      input.select();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div ref={boxRef} data-id={dataId} className="sticky top-0 z-10 zen-bg-layer-3 px-4 pb-2 pt-3">
      <div className="relative">
        <SearchBar dataId={`${dataId}-input`} size="md" value={value} onChange={onChange} placeholder={placeholder} label={placeholder} />
        {!value && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <span data-id={`${dataId}-shortcut`} aria-label="Phím tắt: Cmd F" className="flex items-center gap-0.5">
              <Keycap dataId={`${dataId}-shortcut-mod`} icon={IconCommandLine} />
              <Keycap dataId={`${dataId}-shortcut-key`}>F</Keycap>
            </span>
          </span>
        )}
      </div>
      {value && (
        <p data-id={`${dataId}-count`} aria-live="polite" className="pt-2 text-zen-body_sm zen-object-tertiary">
          {count ? `${count} kết quả` : 'Không có kết quả'}
        </p>
      )}
    </div>
  );
}
