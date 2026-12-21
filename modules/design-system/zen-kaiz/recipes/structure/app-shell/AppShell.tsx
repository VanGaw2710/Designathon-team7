'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Drawer, type DrawerSize } from '@zen/foundation/drawer/Drawer';

export type AppShellContext = {
  /** Khung hẹp hơn compactBelow: sidebar ẩn, inspector thành Drawer phủ */
  compact: boolean;
  /** Mở sidebar dạng Drawer trái (chỉ có tác dụng khi compact) */
  openNav: () => void;
};

type Slot = ReactNode | ((ctx: AppShellContext) => ReactNode);

export type AppShellProps = {
  /** Slot rail / thanh bên — thường là SidebarNav */
  sidebar?: Slot;
  /** Slot đầu vùng chính — thường là Header (đặt nút mở menu ở leading khi compact) */
  header?: Slot;
  /** Nội dung chính — cuộn trong vùng main. Hàm nhận { compact, openNav } (QC 2026-12-14 — Workspace Shell Template đặt nút menu trong canvas) */
  children: Slot;
  /** Slot inspector bên phải */
  inspector?: ReactNode;
  inspectorOpen?: boolean;
  onInspectorOpenChange?: (open: boolean) => void;
  /** Tiêu đề inspector (header của Drawer) */
  inspectorTitle?: ReactNode;
  inspectorSize?: DrawerSize;
  /** Bề rộng KHUNG (px) dưới mức này thì chuyển chế độ gọn. Mặc định 1024 */
  compactBelow?: number;
  /** Nhãn link "bỏ qua tới nội dung chính" (hiện khi Tab lần đầu) */
  skipLabel?: string;
  /** Lớp bố cục — chiều cao đặt ở đây (vd `h-dvh` cho cả trang, `h-140` cho demo) */
  className?: string;
  dataId?: string;
};

/**
 * App Shell — khung trang: rail · header · main · inspector.
 * Rộng: rail cố định trái, inspector docked phải (đẩy main hẹp lại, không che).
 * Gọn (khung < compactBelow): rail ẩn → Drawer trái mở bằng openNav · inspector → Drawer modal phải (mobile tự thành BottomSheet).
 * Đo theo bề rộng khung (ResizeObserver), không theo viewport. Link skip tới main là phần tử Tab đầu tiên.
 */
export function AppShell({ sidebar, header, children, inspector, inspectorOpen = false, onInspectorOpenChange, inspectorTitle, inspectorSize = 'sm', compactBelow = 1024, skipLabel = 'Bỏ qua tới nội dung chính', className, dataId = 'app-shell' }: AppShellProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const mainId = `${useId()}-main`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < compactBelow));
    ro.observe(el);
    return () => ro.disconnect();
  }, [compactBelow]);

  /* Rời chế độ gọn thì đóng Drawer điều hướng */
  useEffect(() => {
    if (!compact) setNavOpen(false);
  }, [compact]);

  const ctx: AppShellContext = { compact, openNav: () => setNavOpen(true) };
  const slot = (s: Slot) => (typeof s === 'function' ? s(ctx) : s);
  const closeInspector = () => onInspectorOpenChange?.(false);

  return (
    <div ref={ref} data-ds="AppShell" data-id={dataId} className={cn('relative flex min-h-0 overflow-hidden zen-bg-layer-1', className)}>
      <a
        href={`#${mainId}`}
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        data-id={`${dataId}-skip`}
        className="sr-only z-50 rounded-zen-md zen-bg-layer-3 px-4 py-2 text-zen-body_md font-zen-medium zen-object-primary shadow-zen-popover focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        {skipLabel}
      </a>

      {sidebar && !compact && (
        <div className="flex shrink-0" data-id={`${dataId}-sidebar`}>
          {slot(sidebar)}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col" data-id={`${dataId}-column`}>
        {header && <div className="shrink-0" data-id={`${dataId}-header`}>{slot(header)}</div>}
        <main ref={mainRef} id={mainId} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto" data-id={`${dataId}-main`}>
          {slot(children)}
        </main>
      </div>

      {inspector && !compact && (
        <Drawer open={inspectorOpen} onClose={closeInspector} mode="docked" size={inspectorSize} title={inspectorTitle} sheetOnMobile={false} dataId={`${dataId}-inspector`}>
          {inspector}
        </Drawer>
      )}
      {inspector && compact && (
        <Drawer open={inspectorOpen} onClose={closeInspector} contained size={inspectorSize} title={inspectorTitle} dataId={`${dataId}-inspector`}>
          {inspector}
        </Drawer>
      )}
      {sidebar && compact && (
        <Drawer open={navOpen} onClose={() => setNavOpen(false)} side="left" contained bare sheetOnMobile={false} label="Điều hướng" dataId={`${dataId}-nav`}>
          {/* Chọn 1 mục điều hướng thì đóng Drawer */}
          <div className="flex h-full" onClick={(e) => (e.target as HTMLElement).closest('[data-nav-item], a[href]') && setNavOpen(false)}>
            {slot(sidebar)}
          </div>
        </Drawer>
      )}
    </div>
  );
}
