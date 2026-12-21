'use client';

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { cn } from '@zen/lib/cn';
import { motionEase, motionMs } from '@zen/lib/motion';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { BottomSheet } from '@zen/foundation/bottom-sheet/BottomSheet';
import { IconXSmallLine } from '@zen/foundation/icon/icons';

export type DrawerSide = 'right' | 'left';
export type DrawerSize = 'sm' | 'md' | 'lg';

export type DrawerPanelProps = {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Hàng nút cuối (Lưu · Huỷ) — dính đáy, nội dung cuộn phía trên */
  footer?: ReactNode;
  onClose?: () => void;
  side?: DrawerSide;
  size?: DrawerSize;
  /** Không header, không padding — children lấp đầy panel (vd đặt SidebarNav vào Drawer trên mobile) */
  bare?: boolean;
  className?: string;
  dataId?: string;
};

const SIZE: Record<DrawerSize, string> = {
  sm: 'w-80',
  md: 'w-96',
  lg: 'w-[32rem]',
};

/** Khối panel (không overlay, không animation) — dùng tĩnh trong docs hoặc bên trong <Drawer>. */
export function DrawerPanel({ title, description, children, footer, onClose, side = 'right', size = 'md', bare, titleId, className, dataId = 'drawer' }: DrawerPanelProps & { titleId?: string }) {
  return (
    <div
      data-id={dataId}
      className={cn(
        'flex h-full max-w-full flex-col overflow-hidden zen-border-layer-3 zen-bg-layer-3',
        side === 'right' ? 'border-l' : 'border-r',
        !bare && SIZE[size],
        className,
      )}
    >
      {!bare && (title || onClose) && (
        <div className="flex shrink-0 flex-col gap-1 px-5 pt-5 pb-4">
          <div className="flex items-start gap-4">
            <h2 className="min-w-0 flex-1 text-heading-5 font-zen-semibold zen-object-primary" id={titleId} data-id={`${dataId}-title`}>
              {title}
            </h2>
            {onClose && <IconButton icon={IconXSmallLine} label="Đóng" level="flat" size="sm" onClick={onClose} dataId={`${dataId}-close`} />}
          </div>
          {description && <p className="text-zen-body_sm zen-object-tertiary">{description}</p>}
        </div>
      )}
      <div className={cn('min-h-0 flex-1 overflow-y-auto', !bare && 'px-5 pb-5')} data-id={`${dataId}-body`}>
        {children}
      </div>
      {footer && (
        <div className="flex shrink-0 justify-end gap-2 border-t zen-border-neutral_pale px-5 py-4" data-id={`${dataId}-footer`}>
          {footer}
        </div>
      )}
    </div>
  );
}

export type DrawerProps = Omit<DrawerPanelProps, 'onClose'> & {
  open: boolean;
  onClose: () => void;
  /**
   * modal = phủ nền mờ, giữ focus trong panel, bấm nền / Esc đóng (sửa nhanh, form) ·
   * docked = nằm trong bố cục cạnh nội dung, không che, trang vẫn thao tác được (inspector)
   */
  mode?: 'modal' | 'docked';
  /** Định vị absolute trong khung cha (demo, App shell) thay vì fixed toàn màn hình — chỉ modal */
  contained?: boolean;
  /** Khổ điện thoại (< 480px — đo khung cha khi contained, viewport khi không) đổi thành BottomSheet. Mặc định bật */
  sheetOnMobile?: boolean;
  /** Tên panel cho trình đọc màn hình khi không có title hiện ra (bare) */
  label?: string;
};

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Bề rộng (px) dưới mức này là khổ điện thoại → BottomSheet */
const SHEET_BELOW = 480;

/** Khổ hẹp? contained → đo khung cha (sentinel), còn lại → đo viewport */
function useNarrow(enabled: boolean, contained: boolean | undefined, sentinel: RefObject<HTMLSpanElement | null>) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (!enabled) return setNarrow(false);
    /* Khung = cha gần nhất không phải layer của chính Drawer, không phải display: contents */
    let box = contained ? sentinel.current?.parentElement ?? null : null;
    while (box && (box.hasAttribute('data-drawer-layer') || getComputedStyle(box).display === 'contents')) box = box.parentElement;
    if (box) {
      const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < SHEET_BELOW));
      ro.observe(box);
      return () => ro.disconnect();
    }
    const mq = window.matchMedia(`(max-width: ${SHEET_BELOW - 1}px)`);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [enabled, contained, sentinel]);
  return narrow;
}

/**
 * Drawer — panel trượt từ cạnh trái / phải. Inspector (docked) hoặc sửa nhanh có nền mờ (modal). Khổ điện thoại → BottomSheet.
 * Animation (công cụ — không nảy): trượt vào `--transition-duration-zen-base` ease-zen-standard · ra `--transition-duration-zen-fast` ease-zen-exit (cả khi cha tự set open=false).
 * Đóng xong trả focus về phần tử đã mở drawer.
 */
export function Drawer({ open, onClose, mode = 'modal', contained, sheetOnMobile = true, label, side = 'right', size = 'md', dataId = 'drawer', ...panel }: DrawerProps) {
  const sentinel = useRef<HTMLSpanElement>(null);
  const narrow = useNarrow(sheetOnMobile, contained, sentinel);
  const [mounted, setMounted] = useState(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const leaving = useRef<Promise<void> | null>(null);
  const id = useId();
  const off = side === 'right' ? 'translateX(100%)' : 'translateX(-100%)';

  const animateOut = useCallback((): Promise<void> => {
    if (leaving.current) return leaving.current;
    const el = panelRef.current;
    if (!el) return Promise.resolve();
    const ease = { duration: motionMs('fast'), easing: motionEase('exit'), fill: 'forwards' as const };
    backdropRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], ease);
    leaving.current = el.animate([{ transform: 'translateX(0)' }, { transform: off }], ease).finished.then(
      () => undefined,
      () => undefined,
    );
    return leaving.current;
  }, [off]);

  const close = useCallback(() => {
    animateOut().then(onClose);
  }, [animateOut, onClose]);

  /* open → gắn + trượt vào; open=false → trượt ra rồi gỡ, trả focus */
  useEffect(() => {
    if (narrow) return;
    if (open) {
      leaving.current = null;
      if (!returnTo.current) returnTo.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      return;
    }
    let alive = true;
    const done = () => {
      if (!alive) return;
      setMounted(false);
      returnTo.current?.focus?.();
      returnTo.current = null;
    };
    if (!panelRef.current) done();
    else animateOut().then(done);
    return () => {
      alive = false;
    };
  }, [open, narrow, animateOut]);

  /* Vừa gắn: trượt vào + focus phần tử đầu tiên */
  useEffect(() => {
    if (!mounted || !open || narrow) return;
    const el = panelRef.current;
    if (!el) return;
    const ease = { duration: motionMs('base'), easing: motionEase('standard') };
    el.animate([{ transform: off }, { transform: 'translateX(0)' }], ease);
    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], ease);
    /* modal: focus phần tử đầu tiên trong thân (bỏ qua nút Đóng), không có thì nút Đóng */
    if (mode === 'modal') requestAnimationFrame(() => (el.querySelector<HTMLElement>(`[data-id="${dataId}-body"]`)?.querySelector<HTMLElement>(FOCUSABLE) ?? el.querySelector<HTMLElement>(FOCUSABLE))?.focus());
    // chỉ chạy lúc vừa gắn
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  /* Esc đóng · modal giữ Tab trong panel */
  useEffect(() => {
    if (!mounted || narrow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'docked' && !panelRef.current?.contains(document.activeElement)) return;
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== 'Tab' || mode !== 'modal' || !panelRef.current) return;
      const list = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mounted, narrow, mode, close]);

  if (narrow)
    return (
      <div data-ds="Drawer" className="contents">
        <span ref={sentinel} hidden />
        <BottomSheet open={open} onClose={onClose} title={panel.title} description={panel.description} footer={panel.footer} contained={contained} dataId={dataId}>
          {panel.children}
        </BottomSheet>
      </div>
    );
  if (!mounted) return <span ref={sentinel} data-ds="Drawer" hidden />;

  const node = (
    <div
      ref={panelRef}
      role={mode === 'modal' ? 'dialog' : 'complementary'}
      aria-modal={mode === 'modal' || undefined}
      aria-labelledby={panel.title && !panel.bare ? `${id}-t` : undefined}
      aria-label={panel.title && !panel.bare ? undefined : label}
      data-ds={mode === 'docked' ? 'Drawer' : undefined}
      className={cn(
        'flex h-full shrink-0',
        mode === 'modal' && cn('absolute inset-y-0 shadow-zen-popover', side === 'right' ? 'right-0' : 'left-0'),
      )}
    >
      <DrawerPanel {...panel} side={side} size={size} onClose={close} titleId={`${id}-t`} dataId={dataId} />
    </div>
  );

  if (mode === 'docked') return node;
  return (
    <div data-ds="Drawer" data-drawer-layer="" className={cn('z-50', contained ? 'absolute inset-0 overflow-hidden' : 'fixed inset-0')} data-id={`${dataId}-layer`}>
      <span ref={sentinel} hidden />
      <div ref={backdropRef} className="absolute inset-0 zen-bg-overlay" onClick={close} data-id={`${dataId}-backdrop`} />
      {node}
    </div>
  );
}
