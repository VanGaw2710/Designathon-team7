"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconBase } from "./Icon";

/* Menu thả xuống HitoGo. Tài liệu: context/other/ds-kintra-lua-chon.md · CSS: globals.css › Menu */

const CloseContext = createContext<(restore?: boolean) => void>(() => {});

export type MenuProps = {
  /** Tên menu cho trình đọc màn hình. */
  label: string;
  /** Tên nút khi nút chỉ có icon. */
  triggerLabel?: string;
  trigger: (open: boolean) => ReactNode;
  triggerClassName?: string;
  /** Rê chuột cũng mở. Chỉ chuột thật, chạm ngón tay không tính. */
  hover?: boolean;
  /** Phần đầu không bấm được (tên, ảnh). */
  header?: ReactNode;
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
  "data-id"?: string;
};
export function Menu({ label, triggerLabel, trigger, triggerClassName = "", hover, header, size = "md", className = "", children, ...rest }: MenuProps) {
  // hover = đang ghé qua, rời chuột là đóng · pin = đã bấm hoặc dùng phím, ở lại tới khi chọn / Esc / bấm ra ngoài
  const [open, setOpen] = useState<false | "hover" | "pin">(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const start = useRef<"first" | "last">("first");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const items = () => [...(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];
  const close = (restore = true) => { setOpen(false); if (restore) button.current?.focus({ preventScroll: true }); };
  const pin = (at: "first" | "last" = "first") => { start.current = at; setOpen("pin"); };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") close(!!root.current?.contains(document.activeElement)); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Mở bằng bấm / phím: con trỏ vào mục đang chọn, không có thì mục đầu
  useLayoutEffect(() => {
    if (open !== "pin") return;
    const all = items();
    (start.current === "last" ? all.at(-1) : all.find((x) => x.getAttribute("aria-checked") === "true") ?? all[0])?.focus({ preventScroll: true });
  }, [open]);

  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") { close(); return; } // về nút trước, trình duyệt tự đi tiếp từ đó
    const all = items(), at = all.indexOf(document.activeElement as HTMLElement), n = all.length;
    const to = { ArrowDown: (at + 1) % n, ArrowUp: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all[to]?.focus(); }
    else if (e.key === " " && document.activeElement instanceof HTMLAnchorElement) { e.preventDefault(); document.activeElement.click(); }
  };
  const byMouse = (fn: () => void) => (e: React.PointerEvent) => { if (hover && e.pointerType === "mouse") { clearTimeout(timer.current); fn(); } };
  return (
    <div ref={root} className={`relative shrink-0 ${className}`} {...rest}
      onPointerEnter={byMouse(() => setOpen((v) => v || "hover"))}
      onPointerLeave={byMouse(() => { timer.current = setTimeout(() => setOpen((v) => (v === "hover" ? false : v)), 160); })}>
      <button ref={button} type="button" className={triggerClassName} aria-haspopup="menu" aria-expanded={!!open} aria-controls={open ? id : undefined} aria-label={triggerLabel}
        onClick={() => (open === "pin" ? close() : pin())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pin(e.key === "ArrowUp" ? "last" : "first"); } }}>
        {trigger(!!open)}
      </button>
      {open && (
        <div className={`menu-panel ${size === "sm" ? "menu-panel-sm" : ""}`}>
          {header && <div className="menu-header">{header}</div>}
          <div ref={menu} id={id} role="menu" aria-label={label} onKeyDown={onMenuKey}><CloseContext value={close}>{children}</CloseContext></div>
        </div>
      )}
    </div>
  );
}

export type MenuItemProps = { icon?: IconBase; danger?: boolean; end?: ReactNode; children: ReactNode } & ({ href: string; onSelect?: never; checked?: never } | { href?: never; onSelect: () => void; /** Có giá trị = mục chọn 1 trong nhóm. */ checked?: boolean });
export function MenuItem({ icon, danger, end, children, href, onSelect, checked }: MenuItemProps) {
  const close = useContext(CloseContext);
  const cls = `menu-item pressable ${danger ? "menu-item-danger" : ""}`;
  const body = <>{icon && <Icon name={icon} size={18} />}<span className="flex-1">{children}</span>{end}{checked && <Icon name="check" size={16} className="text-brand" />}</>;
  if (href !== undefined) return <Link role="menuitem" tabIndex={-1} href={href} className={cls} onClick={() => close()}>{body}</Link>;
  return <button type="button" role={checked === undefined ? "menuitem" : "menuitemradio"} aria-checked={checked} tabIndex={-1} className={cls} onClick={() => { close(); onSelect(); }}>{body}</button>;
}

export const MenuSeparator = () => <div role="separator" className="menu-separator" />;
