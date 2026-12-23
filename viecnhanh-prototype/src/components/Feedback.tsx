"use client";
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { create } from "zustand";
import { useT } from "@vn/lib/i18n";
import { IconButton } from "./Button";
import { Icon, type IconBase } from "./Icon";
import { Surface } from "./Surface";

/* Bộ phản hồi HitoGo. Tài liệu: context/other/ds-kintra-phan-hoi-tien-do.md · CSS: globals.css › Feedback */

// ---- Ghi chú trong trang -----------------------------------------------------
const NOTE_ICON = { neutral: "info-circle", solid: "info-circle", positive: "check-verified", warning: "alert-triangle", negative: "alert-circle" } as const;
export type InlineNoteProps = {
  /** neutral: thông tin. solid: việc cần làm ngay, mỗi màn tối đa 1. positive: đã xong. warning: cần để ý. negative: đang lỗi. */
  tone?: keyof typeof NOTE_ICON;
  icon?: IconBase;
  /** Nút xử lý, nằm bên phải, hẹp thì xuống dòng. */
  action?: ReactNode;
  /** Chỉ dùng khi ghi chú hiện ra sau thao tác. polite: đọc khi rảnh. assertive: đọc ngay, cho lỗi và việc gấp. */
  live?: "polite" | "assertive";
  children: ReactNode;
};
export function InlineNote({ tone = "neutral", icon = NOTE_ICON[tone], action, live, children }: InlineNoteProps) {
  return (
    <div className={`note note-${tone} ${tone === "solid" ? "ink" : ""}`} role={live && (live === "assertive" ? "alert" : "status")}>
      <Icon name={icon} className="note-icon" />
      <div className="note-body">{children}</div>
      {action && <div className="note-action">{action}</div>}
    </div>
  );
}

// ---- Chưa có gì để hiện ------------------------------------------------------
export type EmptyStateProps = {
  title: ReactNode;
  icon?: IconBase;
  /** Vì sao trống, làm gì tiếp. */
  children?: ReactNode;
  action?: ReactNode;
  /** card: thay cho cả danh sách. plain: nằm trong bảng hoặc khung có sẵn. */
  variant?: "card" | "plain";
  as?: ElementType;
  titleAs?: "p" | "h1" | "h2";
  /** Trống do vừa lọc hoặc tìm: đọc lên cho trình đọc màn hình. */
  live?: boolean;
  className?: string;
};
export function EmptyState({ title, icon, children, action, variant = "card", as = "div", titleAs: Title = "p", live, className = "" }: EmptyStateProps) {
  const inner = (
    <>
      {icon && <span className="empty-icon"><Icon name={icon} size={24} /></span>}
      <Title className={variant === "card" ? "t-sub" : "text-muted"}>{title}</Title>
      {children && <div className="text-muted">{children}</div>}
      {action && <div className="empty-action">{action}</div>}
    </>
  );
  const shared = { className: `empty ${className}`, role: live ? "status" : undefined };
  const As = as;
  return variant === "card" ? <Surface as={as} variant="outline" pad="xl" {...shared} data-reveal>{inner}</Surface> : <As {...shared}>{inner}</As>;
}

// ---- Toast -------------------------------------------------------------------
type Toast = { id: number; text: string; icon: IconBase; undo?: () => void };
/** Có Hoàn tác: 6 giây. Chỉ báo tin: 3 giây (spec Toast). */
export const UNDO_MS = 6000;
const INFO_MS = 3000;
const useToasts = create<{ list: Toast[]; push: (t: Omit<Toast, "id">) => void; drop: (id: number) => void }>((set) => ({
  list: [],
  push: (t) => set((s) => ({ list: [...s.list.slice(-2), { ...t, id: Date.now() + Math.random() }] })),
  drop: (id) => set((s) => ({ list: s.list.filter((x) => x.id !== id) })),
}));
/** Báo việc vừa xong. Truyền `undo` thì có nút Hoàn tác trong 6 giây. Lỗi hoặc việc cần xử lý thì dùng InlineNote, vì toast tự mất. */
export const toast = (text: string, icon: IconBase = "check-circle", undo?: () => void) => useToasts.getState().push({ text, icon, undo });

function ToastItem({ t: item }: { t: Toast }) {
  const t = useT();
  const drop = useToasts((s) => s.drop);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const id = setTimeout(() => drop(item.id), item.undo ? UNDO_MS : INFO_MS);
    return () => clearTimeout(id);
  }, [drop, item, held]);
  return (
    <div className="toast ink" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <Icon name={item.icon} />
      <span className="flex-1 min-w-0 t-label">{item.text}</span>
      {item.undo && <button type="button" className="toast-undo pressable" onClick={() => { item.undo?.(); drop(item.id); }}>{t("Hoàn tác", "元に戻す", "Undo")}</button>}
      <IconButton tone="inverse" icon="x-medium" label={t("Đóng thông báo", "通知を閉じる", "Dismiss")} onClick={() => drop(item.id)} />
    </div>
  );
}
/** Bản đọc cho trình đọc màn hình. Dialog cũng đặt 1 bản, vì khi bảng mở thì phần còn lại của trang bị tắt tiếng. */
export function ToastLive() {
  const last = useToasts((s) => s.list.at(-1));
  return <div className="sr-only" role="status">{last && <span key={last.id}>{last.text}</span>}</div>;
}
export function Toaster() {
  const list = useToasts((s) => s.list);
  const last = list.at(-1)?.id;
  const host = useRef<HTMLDivElement>(null);
  // popover đưa toast lên lớp trên cùng. Mở lại mỗi khi có toast mới để nằm trên cả bảng vừa mở.
  useEffect(() => {
    const el = host.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (last) el.showPopover();
  }, [last]);
  return (
    <>
      <ToastLive />
      <div ref={host} popover="manual" className="toaster">{list.map((t) => <ToastItem key={t.id} t={t} />)}</div>
    </>
  );
}
