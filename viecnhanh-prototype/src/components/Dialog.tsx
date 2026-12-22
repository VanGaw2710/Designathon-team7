"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "@vn/lib/i18n";
import { gsap, useGSAP } from "@vn/lib/motion";
import { IconButton } from "./Button";
import { ToastLive } from "./Feedback";
import { FieldContext } from "./Field";
import { useUiScope } from "./UiScope";

/* Bảng bật lên KINTRA. Tài liệu: context/other/ds-kintra-dialog.md · CSS: globals.css › Dialog */

// Khoá cuộn đếm theo số bảng đang mở: 2 bảng chồng nhau thì bảng cuối đóng mới mở lại.
let locks = 0;
let before = { overflow: "", paddingRight: "" };
function lockScroll() {
  const { style } = document.body;
  if (locks++ === 0) {
    const bar = window.innerWidth - document.documentElement.clientWidth; // bù thanh cuộn để trang không giật ngang
    before = { overflow: style.overflow, paddingRight: style.paddingRight };
    style.overflow = "hidden";
    if (bar > 0) style.paddingRight = `${bar}px`;
  }
  return () => { if (--locks === 0) Object.assign(style, before); };
}

/** Phần tử đã mở bảng. Bảng B mở từ trong bảng A rồi A đóng thì B trả focus về chỗ đã mở A. */
const openers = new WeakMap<HTMLDialogElement, HTMLElement | null>();
function findOpener() {
  const at = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  const host = at?.closest("dialog");
  return host?.dataset.state === "closing" ? openers.get(host) ?? null : at;
}
function returnFocus(to: HTMLElement | null | undefined) {
  const top = [...document.querySelectorAll<HTMLDialogElement>("dialog[open]")].at(-1);
  if (top && !top.contains(to ?? null)) return; // còn bảng khác đang mở phía trên
  if (to?.isConnected) return to.focus({ preventScroll: true });
  // Nút mở đã biến mất (đổi trang, đổi trạng thái): về đầu nội dung thay vì rơi về đầu trang
  const main = document.querySelector<HTMLElement>("main");
  if (!main) return;
  if (!main.hasAttribute("tabindex")) main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

/** Tab ở phần tử cuối quay về đầu và ngược lại. */
function loopTab(e: KeyboardEvent<HTMLDialogElement>) {
  const root = e.currentTarget;
  const at = document.activeElement;
  if (e.key !== "Tab" || (e.target as HTMLElement).closest("dialog") !== root) return; // phím của bảng con nổi lên qua cây React
  const stops = [...root.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, summary, [tabindex]")]
    .filter((x) => x.tabIndex >= 0 && !x.matches(":disabled") && x.getClientRects().length > 0);
  const first = stops[0], last = stops.at(-1);
  const inside = !!at && at !== root && root.contains(at);
  const onTitle = at instanceof HTMLElement && at.dataset.dialogTitle !== undefined;
  if (e.shiftKey ? !inside || at === first || onTitle : !inside || at === last) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); }
}

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  /** Bắt buộc: tên bảng, cũng là câu đầu trình đọc màn hình đọc lên. */
  title: ReactNode;
  /** sheet: trượt từ đáy ở mobile, giữa màn ở desktop. drawer: trượt từ phải. */
  variant?: "sheet" | "drawer";
  /** Nút hành động, luôn nằm ở đáy bảng dù nội dung dài. */
  footer?: ReactNode;
  /** Đang gửi: khoá mọi cách đóng để không vừa huỷ vừa gửi. */
  busy?: boolean;
  /** Người dùng đã nhập dở: chạm ra ngoài không đóng. Esc và nút đóng vẫn đóng. */
  dirty?: boolean;
  children: ReactNode;
};

export function Dialog({ open, onClose, title, variant = "sheet", footer, busy, dirty, children }: DialogProps) {
  const t = useT();
  const scope = useUiScope();
  const titleId = useId();
  const [mounted, setMounted] = useState(open);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const focused = useRef<HTMLElement | null>(null);
  // Lúc đang trượt ra thì giữ nội dung cuối cùng, tránh chữ đổi hoặc trống giữa chừng
  const shown = useRef({ title, footer, children });
  if (open) shown.current = { title, footer, children };
  const view = shown.current;

  useEffect(() => { if (open) setMounted(true); }, [open]);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!mounted || !el) return;
    const opener = findOpener();
    openers.set(el, opener);
    const unlock = lockScroll();
    el.showModal();
    (el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelector<HTMLElement>("[data-dialog-title]"))?.focus({ preventScroll: true });
    return () => { el.close(); unlock(); returnFocus(opener); };
  }, [mounted]);

  // Nội dung đổi làm mất nút đang giữ con trỏ (gửi xong, quét xong): về tiêu đề, trình đọc màn hình đọc luôn tiêu đề mới
  useEffect(() => {
    const lost = focused.current;
    if (!open || !lost || lost.isConnected || document.activeElement !== document.body) return;
    focused.current = null;
    dialog.current?.querySelector<HTMLElement>("[data-dialog-title]")?.focus({ preventScroll: true });
  });

  useGSAP(
    () => {
      const el = dialog.current;
      if (!mounted || !el) return;
      const wide = window.matchMedia("(min-width: 744px)").matches;
      const [from, to] = variant === "drawer" ? [{ xPercent: 104 }, { xPercent: 0, duration: 0.7 }] : wide ? [{ y: 24, scale: 0.96 }, { y: 0, scale: 1, duration: 0.6 }] : [{ yPercent: 100 }, { yPercent: 0, duration: 0.7 }];
      if (open) {
        el.dataset.state = "open";
        gsap.fromTo(scrim.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" });
        gsap.fromTo(panel.current, from, { ease: "expo.out", ...to });
      } else {
        el.dataset.state = "closing";
        const out = variant === "sheet" && wide ? { y: 16, autoAlpha: 0, scale: 0.98 } : from;
        gsap.to(scrim.current, { autoAlpha: 0, duration: 0.25, ease: "power2.in" });
        gsap.to(panel.current, { ...out, duration: 0.32, ease: "power2.in", onComplete: () => setMounted(false) });
      }
    },
    { dependencies: [open, mounted], revertOnUpdate: true },
  );

  if (!mounted) return null;
  const close = () => { if (open && !busy) onClose(); };
  return createPortal(
    // Bảng mở từ trong Field không được nhận id và lỗi của Field đó
    <FieldContext value={null}>
      <dialog ref={dialog} {...scope} className="dialog" data-id={open ? "sheet" : undefined} data-variant={variant} aria-modal="true" aria-labelledby={titleId} aria-busy={busy || undefined}
        onKeyDown={loopTab}
        onFocus={(e) => { focused.current = e.target as HTMLElement; }}
        // Ô chọn file bên trong cũng phát ra "cancel" khi người dùng bấm Huỷ, chỉ nhận của chính bảng này
        onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); close(); }}
        // Chrome tự đóng khi Esc dồn dập, bỏ qua onCancel: báo lại cho nơi gọi, hoặc mở lại nếu đang khoá
        onClose={(e) => { if (e.target !== e.currentTarget || !open || e.currentTarget.open) return; if (busy) dialog.current?.showModal(); else onClose(); }}>
        <div ref={scrim} className="dialog-scrim" onClick={() => { if (!dirty) close(); }} />
        <div ref={panel} className="dialog-panel">
          <header className="dialog-header">
            <h2 id={titleId} tabIndex={-1} data-dialog-title="" className="t-h4">{view.title}</h2>
            <IconButton size="sm" icon="x-medium" label={t("Đóng", "閉じる", "Close")} className="-mr-2 -mt-1" disabled={busy} onClick={close} />
          </header>
          <div className="dialog-body">{view.children}</div>
          <ToastLive />
          {view.footer && <footer className="dialog-footer">{view.footer}</footer>}
        </div>
      </dialog>
    </FieldContext>,
    document.body,
  );
}
