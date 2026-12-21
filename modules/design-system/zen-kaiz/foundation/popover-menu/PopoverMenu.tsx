'use client';

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';

export type PopoverMenuItem = {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: IconGlyph;
  /** Gợi ý phím tắt hiển thị bên phải (chỉ hiển thị, không tự bắt phím) */
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

export type PopoverMenuProps = {
  /** Nút mở menu — thường là IconButton "…" hoặc Avatar. KHÔNG bọc thêm <button> */
  trigger: ReactNode;
  /** Mỗi mảng con là 1 nhóm — tự chèn đường kẻ giữa các nhóm */
  groups: PopoverMenuItem[][];
  align?: 'start' | 'end';
  side?: 'bottom' | 'top';
  /** Nhãn cho trình đọc màn hình */
  label?: string;
  className?: string;
  dataId?: string;
};

type MenuListProps = {
  groups: PopoverMenuItem[][];
  label: string;
  dataId: string;
  closing: boolean;
  /** Đóng menu (sau khi chọn / Esc / Tab) */
  onClose: () => void;
  /** Animation đóng xong */
  onClosed: () => void;
  className?: string;
  style?: CSSProperties;
  panelRef?: Ref<HTMLDivElement>;
};

/** Danh sách lệnh dùng chung cho PopoverMenu + ContextMenu: nhóm có đường kẻ, ↑ ↓ Home End, Enter chọn, Esc / Tab đóng */
function MenuList({ groups, label, dataId, closing, onClose, onClosed, className, style, panelRef }: MenuListProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const flat = groups.flat();

  const focusFirst = () => {
    const i = flat.findIndex((it) => !it.disabled);
    if (i >= 0) itemRefs.current[i]?.focus();
  };
  useEffect(() => {
    requestAnimationFrame(focusFirst);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onMenuKey = (e: KeyboardEvent) => {
    const i = itemRefs.current.findIndex((el) => el === document.activeElement);
    const step = (d: number) => {
      for (let k = 1; k <= flat.length; k++) {
        const n = (i + d * k + flat.length) % flat.length;
        if (!flat[n].disabled) return itemRefs.current[n]?.focus();
      }
    };
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      step(1);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      step(-1);
    }
    if (e.key === 'Home') {
      e.preventDefault();
      focusFirst();
    }
    if (e.key === 'End') {
      e.preventDefault();
      for (let k = flat.length - 1; k >= 0; k--) if (!flat[k].disabled) return itemRefs.current[k]?.focus();
    }
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      onClose();
    }
  };

  let n = -1;
  return (
    <div
      ref={panelRef}
      role="menu"
      aria-label={label}
      onKeyDown={onMenuKey}
      onAnimationEnd={() => closing && onClosed()}
      data-id={`${dataId}-panel`}
      style={style}
      className={cn(
        'glass z-40 flex w-max min-w-56 max-w-80 flex-col rounded-zen-md border zen-border-layer-4 zen-bg-layer-4 p-1.5 shadow-zen-popover',
        closing ? 'animate-zen-scale-out' : 'animate-zen-scale-in',
        className,
      )}
    >
      {groups.map((g, gi) => (
        <Fragment key={gi}>
          {gi > 0 && <div role="separator" className="mx-2 my-1 h-px bg-(color:--zen-border-color-neutral_pale)" />}
          {g.map((item) => {
            n += 1;
            const idx = n;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={item.disabled}
                data-id={`${dataId}-item-${item.id}`}
                onClick={() => {
                  item.onSelect();
                  onClose();
                }}
                className={cn(
                  'pressable group/mi flex w-full items-center gap-3 rounded-zen-sm px-3 py-2 text-left text-zen-body_md outline-offset-0',
                  item.disabled
                    ? 'cursor-not-allowed zen-object-disabled'
                    : item.danger
                      ? 'zen-object-error hover:zen-bg-error_flat_hover focus-visible:zen-bg-error_flat_hover'
                      : 'zen-object-primary hover:zen-bg-neutral_flat_hover focus-visible:zen-bg-neutral_flat_hover',
                )}
              >
                {item.icon && (
                  <Icon
                    glyph={item.icon}
                    size={20}
                    className={cn('shrink-0 transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth group-hover/mi:translate-x-0.5', !item.danger && !item.disabled && 'zen-object-secondary')}
                  />
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-zen-medium">{item.label}</span>
                  {item.description && <span className="truncate text-zen-body_sm zen-object-tertiary">{item.description}</span>}
                </span>
                {item.shortcut && <kbd className="shrink-0 text-zen-body_sm zen-object-tertiary">{item.shortcut}</kbd>}
              </button>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}

/**
 * Popover Menu (= Dropdown menu) — DỰNG theo token Effect/Popover.
 * Mở: scale-in mượt từ góc neo · Đóng: scale-out ease-zen-exit · item nhấn pressable, icon trượt nhẹ khi hover.
 * Bàn phím: ↑ ↓ Home End di chuyển, Enter chọn, Esc đóng và trả focus về nút mở. Click ngoài để đóng.
 */
export function PopoverMenu({ trigger, groups, align = 'end', side = 'bottom', label = 'Menu', className, dataId = 'popover-menu' }: PopoverMenuProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const close = useCallback((restoreFocus = true) => {
    setClosing(true);
    if (restoreFocus) triggerRef.current?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, close]);

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)} data-ds="PopoverMenu" data-id={dataId}>
      <span
        ref={triggerRef}
        className="inline-flex"
        aria-haspopup="menu"
        aria-expanded={open && !closing}
        onClick={() => (open ? close(false) : (setClosing(false), setOpen(true)))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setClosing(false);
            setOpen(true);
          }
        }}
      >
        {trigger}
      </span>
      {open && (
        <MenuList
          groups={groups}
          label={label}
          dataId={dataId}
          closing={closing}
          onClose={() => close()}
          onClosed={() => (setOpen(false), setClosing(false))}
          className={cn(
            'absolute',
            align === 'end' ? 'right-0' : 'left-0',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
            side === 'top' ? (align === 'end' ? 'origin-bottom-right' : 'origin-bottom-left') : align === 'end' ? 'origin-top-right' : 'origin-top-left',
          )}
        />
      )}
    </div>
  );
}

export type ContextMenuProps = {
  /** Vùng bấm chuột phải (canvas, hàng bảng, thẻ). Bàn phím: focus vùng rồi Shift+F10 hoặc phím Menu */
  children: ReactNode;
  groups: PopoverMenuItem[][];
  label?: string;
  /** Không mở menu (vẫn để menu mặc định của trình duyệt) */
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

const EDGE = 8;

/**
 * Context Menu — cùng danh sách lệnh với PopoverMenu nhưng mở tại vị trí con trỏ khi bấm chuột phải.
 * Vị trí fixed, tự đẩy vào trong khi sát mép · Esc / click ngoài / cuộn đóng và trả focus về vùng.
 */
export function ContextMenu({ children, groups, label = 'Menu ngữ cảnh', disabled, className, dataId = 'context-menu' }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  const openAt = (x: number, y: number) => {
    setClosing(false);
    setPos(null);
    setAt({ x, y });
  };
  const close = useCallback((restoreFocus = true) => {
    setClosing(true);
    if (restoreFocus) areaRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!at || !panelRef.current) return;
    const r = { width: panelRef.current.offsetWidth, height: panelRef.current.offsetHeight }; // cỡ layout, không bị scale-in làm nhỏ
    setPos({
      left: Math.max(EDGE, Math.min(at.x, window.innerWidth - EDGE - r.width)),
      top: Math.max(EDGE, Math.min(at.y, window.innerHeight - EDGE - r.height)),
    });
  }, [at]);

  useEffect(() => {
    if (!at) return;
    const onDown = (e: PointerEvent) => !panelRef.current?.contains(e.target as Node) && close(false);
    const onScroll = () => close(false);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [at, close]);

  return (
    <div
      ref={areaRef}
      tabIndex={0}
      aria-haspopup="menu"
      data-ds="ContextMenu"
      data-id={dataId}
      className={className}
      onContextMenu={(e) => {
        if (disabled) return;
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      }}
      onKeyDown={(e) => {
        if (disabled || at) return;
        if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          openAt(r.left + r.width / 2, r.top + r.height / 2);
        }
      }}
    >
      {children}
      {at &&
        createPortal(
          <MenuList
            panelRef={panelRef}
            groups={groups}
            label={label}
            dataId={dataId}
            closing={closing}
            onClose={() => close()}
            onClosed={() => (setAt(null), setClosing(false))}
            className="fixed origin-top-left"
            style={pos ?? { left: at.x, top: at.y, visibility: 'hidden' }}
          />,
          document.body,
        )}
    </div>
  );
}
