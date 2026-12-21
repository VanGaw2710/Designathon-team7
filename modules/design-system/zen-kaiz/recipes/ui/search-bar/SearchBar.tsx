'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { FIELD_SIZE, fieldShell } from '@zen/foundation/input/Input';
import { Spinner } from '@zen/foundation/spinner/Spinner';
import { IconClockRewindLine, IconLoading02Line, IconSearchMdLine, IconXCircleSolid } from '@zen/foundation/icon/icons';

export type SearchSuggestion = { id: string; label: string; category?: string; icon?: IconGlyph };

export type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  /** Enter khi không chọn gợi ý nào */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  size?: 'lg' | 'md' | 'sm';
  /** Gợi ý theo từ khoá hiện tại — component cha tự lọc */
  suggestions?: SearchSuggestion[];
  /** Hiện khi ô đang trống */
  recentSearches?: string[];
  onSelectSuggestion?: (item: SearchSuggestion) => void;
  loading?: boolean;
  /** Chữ báo khi đã gõ mà không có gợi ý nào (và không đang tải). Không truyền = đóng danh sách như cũ */
  emptyText?: ReactNode;
  /** Slot cuối ô (nút bộ lọc, Kbd phím tắt) — nằm sau nút xoá */
  trailing?: ReactNode;
  /** Giữ từ khoá trong sessionStorage theo khoá này — đổi pane / tab rồi quay lại vẫn còn */
  persistKey?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Nhãn cho trình đọc màn hình */
  label?: string;
  className?: string;
  dataId?: string;
};

/** Tô đậm phần khớp từ khoá (bỏ dấu khi so) */
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const q = fold(query.trim());
  const i = q ? fold(text).indexOf(q) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-zen-bold zen-object-primary">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/**
 * Search Bar — DỰNG, vỏ dùng chung với Input (fieldShell). Combobox ARIA: ↑ ↓ chọn, Enter xác nhận, Esc đóng / xoá.
 * Animation: nút xoá animate-zen-pop · spinner animate-zen-spin · danh sách gợi ý animate-zen-scale-in, item nền đổi ease-zen-standard.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Tìm kiếm',
  size = 'md',
  suggestions = [],
  recentSearches = [],
  onSelectSuggestion,
  loading,
  emptyText,
  trailing,
  persistKey,
  disabled,
  autoFocus,
  label = 'Tìm kiếm',
  className,
  dataId = 'search-bar',
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const s = FIELD_SIZE[size];

  /* persistKey: khôi phục 1 lần khi mount (ô đang trống), sau đó lưu mỗi lần đổi */
  const restored = useRef(false);
  useEffect(() => {
    if (!persistKey) return;
    const k = `zen-search:${persistKey}`;
    if (!restored.current) {
      restored.current = true;
      const saved = sessionStorage.getItem(k);
      if (saved && !value) onChange(saved);
      return;
    }
    if (value) sessionStorage.setItem(k, value);
    else sessionStorage.removeItem(k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistKey, value]);

  const showRecent = !value && recentSearches.length > 0;
  const items: SearchSuggestion[] = value ? suggestions : recentSearches.map((r) => ({ id: `recent-${r}`, label: r, icon: IconClockRewindLine }));
  const showEmpty = !!value && !loading && suggestions.length === 0 && emptyText != null;
  /* Đang tải mà chưa có gợi ý nào → 1 dòng "Đang tìm…" (chỉ khi cha có dùng emptyText, tức muốn báo trạng thái trong danh sách) */
  const showLoading = !!value && !!loading && suggestions.length === 0 && emptyText != null;
  const open = focused && !disabled && (items.length > 0 || showEmpty || showLoading);

  const pick = (it: SearchSuggestion) => {
    onChange(it.label);
    onSelectSuggestion?.(it);
    setActive(-1);
    setFocused(false);
    inputRef.current?.blur();
  };

  return (
    <div className={cn('relative w-full', className)} data-ds="SearchBar" data-id={dataId}>
      <div className={cn(fieldShell({ disabled }), s.box)}>
        <Icon glyph={IconSearchMdLine} size={s.icon} className="shrink-0 zen-object-tertiary" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            onChange(e.target.value);
            setActive(-1);
            setFocused(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); setFocused(true); setActive((a) => (a + 1) % items.length); }
            if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); setActive((a) => (a <= 0 ? items.length - 1 : a - 1)); }
            if (e.key === 'Enter') {
              e.preventDefault();
              if (open && active >= 0) pick(items[active]);
              else { onSubmit?.(value); setFocused(false); }
            }
            if (e.key === 'Escape') { if (open) setFocused(false); else onChange(''); }
          }}
          className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:zen-object-placeholder [&::-webkit-search-cancel-button]:hidden', s.text)}
          data-id={`${dataId}-input`}
        />
        {loading ? (
          <Icon glyph={IconLoading02Line} size={s.icon} className="shrink-0 animate-zen-spin zen-object-tertiary" />
        ) : (
          value && (
            <button
              type="button"
              aria-label="Xoá từ khoá"
              onClick={() => { onChange(''); inputRef.current?.focus(); }}
              className="pressable flex shrink-0 animate-zen-pop items-center rounded-zen-pill zen-object-placeholder hover:zen-object-secondary"
              data-id={`${dataId}-clear`}
            >
              <Icon glyph={IconXCircleSolid} size={s.icon} />
            </button>
          )
        )}
        {trailing && <span className="flex shrink-0 items-center" data-id={`${dataId}-trailing`}>{trailing}</span>}
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={showRecent ? 'Tìm gần đây' : 'Gợi ý'}
          onMouseDown={(e) => e.preventDefault()}
          className="glass absolute inset-x-0 top-full z-40 mt-2 flex max-h-80 origin-top animate-zen-scale-in flex-col overflow-auto rounded-zen-md border zen-border-layer-4 zen-bg-layer-4 p-1.5 shadow-zen-popover"
          data-id={`${dataId}-list`}
        >
          {showRecent && <li className="px-3 pt-1.5 pb-1 text-zen-caps_sm font-zen-medium zen-object-tertiary uppercase">Tìm gần đây</li>}
          {showLoading && (
            <li role="presentation" className="px-3 py-2" data-id={`${dataId}-loading`}>
              <Spinner size="sm" label="Đang tìm…" />
            </li>
          )}
          {showEmpty && (
            <li role="presentation" className="px-3 py-2 text-zen-body_md zen-object-tertiary" data-id={`${dataId}-empty`}>
              {emptyText}
            </li>
          )}
          {items.map((it, i) => (
            <li
              key={it.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setActive(i)}
              onClick={() => pick(it)}
              data-id={`${dataId}-option-${it.id}`}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-zen-sm px-3 py-2 text-zen-body_md zen-object-secondary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
                i === active ? 'zen-bg-neutral_flat_hover' : 'zen-bg-neutral_flat',
              )}
            >
              <Icon glyph={it.icon ?? IconSearchMdLine} size={16} className="shrink-0 zen-object-tertiary" />
              <span className="min-w-0 flex-1 truncate">
                <Highlight text={it.label} query={value} />
              </span>
              {it.category && <span className="shrink-0 text-zen-body_sm zen-object-tertiary">{it.category}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
