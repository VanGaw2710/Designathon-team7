'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { motionEase, motionMs } from '@zen/lib/motion';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconSearchMdLine } from '@zen/foundation/icon/icons';
import { Kbd } from '@zen/foundation/kbd/Kbd';
import { Spinner } from '@zen/foundation/spinner/Spinner';
import { foldVi } from '@zen/foundation/combobox/Combobox';

export type CommandItem = {
  id: string;
  label: string;
  description?: string;
  icon?: IconGlyph;
  /** Phím tắt hiển thị (Kbd) — vd ["mod", "shift", "P"]. Chỉ hiển thị, không tự bắt phím */
  shortcut?: string[];
  /** Từ khoá phụ để tìm (không hiện) — vd tên tiếng Anh, viết tắt */
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
};

export type CommandGroup = { id: string; label?: string; items: CommandItem[] };

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  placeholder?: string;
  /** Phím mở bảng từ bất cứ đâu trong trang — mặc định mod+K. false = không bắt phím (cha tự mở) */
  hotkey?: string[] | false;
  /** Đang tải thêm lệnh (tìm server) */
  loading?: boolean;
  /** Chữ khi không có lệnh khớp — nhận từ khoá đang gõ */
  emptyText?: (query: string) => ReactNode;
  /** Gọi khi từ khoá đổi (tìm server) — lọc tại chỗ vẫn chạy */
  onQueryChange?: (query: string) => void;
  className?: string;
  dataId?: string;
};

/** Khớp từ khoá (bỏ dấu, mọi từ đều phải có) với nhãn + mô tả + keywords */
function match(it: CommandItem, q: string) {
  if (!q) return true;
  const hay = foldVi([it.label, it.description, ...(it.keywords ?? [])].filter(Boolean).join(' '));
  return foldVi(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

/**
 * CommandPalette — bảng lệnh mở bằng mod+K: ô tìm (bỏ dấu, nhiều từ) · nhóm lệnh · phím tắt (Kbd) · ↑ ↓ (vòng) Enter · rỗng · đang tải.
 * Dựng trên <dialog> showModal (khoá focus + Esc native). Mở: nền fade + panel scale-in từ trên; chọn lệnh = đóng rồi chạy lệnh.
 * Gợi ý khi gõ trong 1 ô tìm cố định → SearchBar · chọn 1 giá trị cho form → Combobox.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder = 'Gõ lệnh hoặc tìm…',
  hotkey = ['mod', 'k'],
  loading,
  emptyText = (q) => `Không có lệnh khớp "${q}"`,
  onQueryChange,
  className,
  dataId = 'command-palette',
}: CommandPaletteProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const uid = useId();
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);

  // Phím tắt toàn trang
  useEffect(() => {
    if (!hotkey) return;
    const keys = hotkey.map((k) => k.toLowerCase());
    const onKey = (e: globalThis.KeyboardEvent) => {
      const mac = /mac|iphone|ipad/i.test(navigator.platform);
      const want = (k: string) =>
        k === 'mod' ? (mac ? e.metaKey : e.ctrlKey) : k === 'shift' ? e.shiftKey : k === 'alt' ? e.altKey : k === 'ctrl' ? e.ctrlKey : e.key.toLowerCase() === k;
      if (keys.every(want)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, open, onOpenChange]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      closing.current = false;
      setQuery('');
      setIdx(0);
      d.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  const requestClose = useCallback(
    (after?: () => void) => {
      const d = ref.current;
      if (!d || closing.current) return;
      closing.current = true;
      const ease = { duration: motionMs('fast'), easing: motionEase('exit'), fill: 'forwards' as const };
      d.querySelector<HTMLElement>('[data-cp-backdrop]')?.animate([{ opacity: 1 }, { opacity: 0 }], ease);
      const a = d.querySelector<HTMLElement>('[data-cp-panel]')?.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }], ease);
      (a ? a.finished : Promise.resolve()).then(() => {
        d.close();
        onOpenChange(false);
        after?.();
      });
    },
    [onOpenChange],
  );

  const filtered = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.filter((it) => match(it, query)) })).filter((g) => g.items.length > 0),
    [groups, query],
  );
  const flat = filtered.flatMap((g) => g.items);
  const enabled = flat.filter((it) => !it.disabled);
  const activeItem = enabled[Math.min(idx, enabled.length - 1)];

  // Giữ mục đang chọn trong tầm nhìn khi đi bằng phím
  useEffect(() => {
    if (activeItem) listRef.current?.querySelector(`[data-cmd="${CSS.escape(activeItem.id)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [activeItem]);

  const run = (it: CommandItem) => {
    if (it.disabled) return;
    requestClose(it.onSelect);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!enabled.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const d = e.key === 'ArrowDown' ? 1 : -1;
      setIdx((i) => (Math.min(i, enabled.length - 1) + d + enabled.length) % enabled.length);
    } else if (e.key === 'Home' && e.altKey) setIdx(0);
    else if (e.key === 'Enter' && activeItem) {
      e.preventDefault();
      run(activeItem);
    }
  };

  const optId = (id: string) => `${uid}-opt-${id}`;

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      aria-label="Bảng lệnh"
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-transparent"
    >
      {open && (
        <div className="flex size-full items-start justify-center p-4 pt-[12vh]">
          <div data-cp-backdrop className="absolute inset-0 animate-zen-fade-in zen-bg-overlay" onClick={() => requestClose()} />
          <div
            data-cp-panel
            data-ds="CommandPalette"
            data-id={dataId}
            className={cn(
              'relative flex max-h-[70vh] w-full max-w-xl origin-top animate-zen-scale-in flex-col overflow-hidden rounded-zen-xgiant border zen-border-layer-3 zen-bg-layer-3 shadow-zen-bottom_03',
              className,
            )}
          >
            <div className="flex items-center gap-3 border-b zen-border-neutral_pale px-4">
              <Icon glyph={IconSearchMdLine} size={20} className="shrink-0 zen-object-tertiary" />
              <input
                ref={inputRef}
                role="combobox"
                aria-expanded
                aria-controls={`${uid}-list`}
                aria-activedescendant={activeItem ? optId(activeItem.id) : undefined}
                aria-autocomplete="list"
                value={query}
                placeholder={placeholder}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIdx(0);
                  onQueryChange?.(e.target.value);
                }}
                onKeyDown={onKey}
                className="h-14 min-w-0 flex-1 bg-transparent text-zen-body_lg zen-object-primary outline-none placeholder:zen-object-placeholder"
                data-id={`${dataId}-input`}
              />
              {loading && <Spinner size="sm" />}
              <Kbd keys="esc" size="sm" />
            </div>
            <div ref={listRef} id={`${uid}-list`} role="listbox" aria-label="Lệnh" className="min-h-0 flex-1 overflow-y-auto p-2" data-id={`${dataId}-list`}>
              {filtered.length === 0 && !loading && (
                <p className="px-3 py-8 text-center text-zen-body_md zen-object-tertiary" data-id={`${dataId}-empty`}>
                  {emptyText(query)}
                </p>
              )}
              {filtered.map((g) => (
                <div key={g.id} role="group" aria-label={g.label} className="flex flex-col [&+&]:mt-2">
                  {g.label && <p className="px-3 pt-1 pb-1.5 text-zen-body_sm font-zen-medium zen-object-tertiary">{g.label}</p>}
                  {g.items.map((it) => {
                    const on = it === activeItem;
                    return (
                      <div
                        key={it.id}
                        id={optId(it.id)}
                        role="option"
                        aria-selected={on}
                        aria-disabled={it.disabled || undefined}
                        data-cmd={it.id}
                        onMouseMove={() => !it.disabled && setIdx(enabled.indexOf(it))}
                        onClick={() => run(it)}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-zen-md px-3 py-2 transition-colors duration-(--transition-duration-zen-fast)',
                          on && 'zen-bg-neutral_flat_hover',
                          it.disabled && 'cursor-not-allowed opacity-50',
                        )}
                        data-id={`${dataId}-item-${it.id}`}
                      >
                        {it.icon && <Icon glyph={it.icon} size={20} className={cn('shrink-0', on ? 'zen-object-primary' : 'zen-object-tertiary')} />}
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-zen-body_md zen-object-primary">{it.label}</span>
                          {it.description && <span className="truncate text-zen-body_sm zen-object-tertiary">{it.description}</span>}
                        </span>
                        {it.shortcut && <Kbd keys={it.shortcut} size="sm" />}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 border-t zen-border-neutral_pale px-4 py-2 text-zen-body_sm zen-object-tertiary" data-id={`${dataId}-footer`}>
              <span className="inline-flex items-center gap-1.5">
                <Kbd keys={['up', 'down']} size="sm" /> chọn
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd keys="enter" size="sm" /> chạy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd keys="esc" size="sm" /> đóng
              </span>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
