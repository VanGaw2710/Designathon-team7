'use client';

import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Button } from '@zen/foundation/button/Button';
import { IconMenu01Line, IconXSmallLine } from '@zen/foundation/icon/icons';
import { AppShell } from '@zen/recipes/structure/app-shell/AppShell';
import type { HeaderAction } from '@zen/recipes/structure/header/Header';
import { SidebarNav, type SidebarNavItem } from '@zen/recipes/structure/sidebar-nav/SidebarNav';

export type WorkspaceShellTemplateProps = {
  /** Tab của rail trái (workspace: 4 tab — không thêm ô thứ 5) */
  tabs: SidebarNavItem[];
  tab: string;
  onTabChange?: (id: string) => void;
  /** Đầu rail — logo (ZenLogo mark) */
  logo?: ReactNode;
  /** Chân rail — avatar, nút giao diện sáng / tối */
  railFooter?: ReactNode;
  /** Slot side panel cạnh rail — cây trang, danh sách màn. Không có thì chỉ rail */
  panel?: ReactNode;
  /** Tiêu đề side panel */
  panelTitle?: ReactNode;
  /** Tiêu đề vùng chính */
  title?: ReactNode;
  breadcrumb?: ReactNode;
  actions?: HeaderAction[];
  /** Phải cùng header — nút bật inspector… */
  trailing?: ReactNode;
  /** Vùng chính. `canvas`: trải toàn khung canvas, nằm SAU các khối nổi (như Flow viewer) · `plain`: khối nổi chiếm phần còn lại */
  children: ReactNode;
  /** canvas = nội dung trải sau khối nổi · plain = nội dung trong 1 khối nổi */
  surface?: 'canvas' | 'plain';
  inspector?: ReactNode;
  inspectorTitle?: ReactNode;
  inspectorOpen?: boolean;
  onInspectorOpenChange?: (open: boolean) => void;
  /** Bề rộng khung (px) dưới mức này thì rail + panel thành Drawer trái, inspector nổi phủ canvas. Mặc định 1024 */
  compactBelow?: number;
  /** Lớp bố cục — chiều cao đặt ở đây (`h-dvh` khi là cả trang) */
  className?: string;
  dataId?: string;
};

/** Khối nổi trong canvas — như `ws-float` của app (bo lg · viền · nền container · shadow-zen-container) */
const FLOAT = 'relative z-10 flex min-h-0 flex-col rounded-zen-lg border zen-border-neutral_subtle zen-bg-layer-3 shadow-zen-container';

/**
 * Workspace Shell Template — khung 1 tab của workspace, GIỐNG app đang chạy (`src/app/(workspace)/layout.tsx`):
 * rail sát mép trái nền container · khung canvas be (`bg-canvas-board`) bo góc lùi 4px trên / phải / dưới · nội dung canvas trải
 * phía sau · side panel, thanh công cụ, inspector là KHỐI NỔI trong canvas (cách mép 8px, cách nhau 12px).
 * QC 2026-12-14 (user chốt A): trước dựng kiểu AppShell (header ngang + panel dính rail + inspector docked) — không giống app.
 * AppShell chỉ còn lo chế độ gọn: khung < compactBelow → rail + panel vào Drawer trái, mở bằng nút menu nổi góc trái canvas.
 */
export function WorkspaceShellTemplate({ tabs, tab, onTabChange, logo, railFooter, panel, panelTitle, title, breadcrumb, actions, trailing, children, surface = 'canvas', inspector, inspectorTitle, inspectorOpen, onInspectorOpenChange, compactBelow, className, dataId = 'workspace-shell-template' }: WorkspaceShellTemplateProps) {
  const rail = <SidebarNav layout="rail" sections={[{ id: 'tabs', items: tabs }]} value={tab} onValueChange={onTabChange} header={logo} footer={railFooter} label="Tab workspace" dataId={`${dataId}-rail`} />;
  const panelBox = (inDrawer: boolean) =>
    panel && (
      <aside data-id={`${dataId}-panel`} aria-label={typeof panelTitle === 'string' ? panelTitle : 'Side panel'} className={cn(FLOAT, 'w-(--zen-size-sidebar-default-width) shrink-0', inDrawer && 'm-2')}>
        {panelTitle && <div data-id={`${dataId}-panel-title`} className="shrink-0 border-b zen-border-neutral_subtle px-4 py-3 text-zen-subheading font-zen-bold zen-object-primary">{panelTitle}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">{panel}</div>
      </aside>
    );
  const toolbar = (title || breadcrumb || actions?.length || trailing) && (
    <div data-id={`${dataId}-header`} className={cn(FLOAT, 'ml-auto flex-row items-center gap-2 self-start py-1 pr-1 pl-3')}>
      {(title || breadcrumb) && (
        <div className="min-w-0">
          {breadcrumb}
          {title && <div data-id={`${dataId}-title`} className="truncate text-zen-body_md font-zen-medium zen-object-primary">{title}</div>}
        </div>
      )}
      {actions?.map((a) => (
        <Button key={a.id} size="sm" level={a.primary ? 'primary' : 'tertiary'} leadingIcon={a.icon} disabled={a.disabled} onClick={a.onSelect} dataId={`${dataId}-action-${a.id}`}>
          {a.label}
        </Button>
      ))}
      {trailing}
    </div>
  );
  return (
    <div data-ds="WorkspaceShellTemplate" data-id={dataId} className={cn('flex min-h-0 flex-col zen-bg-layer-3', className)}>
      <AppShell
        className="min-h-0 flex-1"
        compactBelow={compactBelow}
        sidebar={({ compact }) => (
          <div className="flex h-full zen-bg-layer-3" data-id={`${dataId}-nav`}>
            {rail}
            {compact && panelBox(true)}
          </div>
        )}
        dataId={`${dataId}-shell`}
      >
        {({ compact, openNav }) => (
          <div data-id={`${dataId}-canvas-wrap`} className={cn('flex h-full zen-bg-layer-3 py-1 pr-1', compact && 'pl-1')}>
            <div data-id={`${dataId}-canvas`} className="relative isolate flex min-w-0 flex-1 gap-3 rounded-zen-lg border zen-border-neutral_subtle zen-bg-board p-2 shadow-zen-bottom_01">
              {surface === 'canvas' ? (
                <div data-id={`${dataId}-canvas-content`} className="absolute inset-0 overflow-hidden rounded-zen-lg">
                  {children}
                </div>
              ) : null}
              {compact ? (
                <div className={cn(FLOAT, 'self-start p-1')}>
                  <IconButton icon={IconMenu01Line} label="Mở điều hướng" level="flat" size="sm" onClick={openNav} dataId={`${dataId}-menu`} />
                </div>
              ) : (
                panelBox(false)
              )}
              {surface === 'plain' ? (
                <div data-id={`${dataId}-content`} className={cn(FLOAT, 'min-w-0 flex-1 overflow-y-auto')}>
                  {children}
                </div>
              ) : (
                <div className="pointer-events-none flex min-w-0 flex-1 [&>*]:pointer-events-auto">{toolbar}</div>
              )}
              {surface === 'plain' && toolbar}
              {inspector && inspectorOpen && (
                <aside data-id={`${dataId}-inspector`} aria-label={typeof inspectorTitle === 'string' ? inspectorTitle : 'Inspector'} className={cn(FLOAT, 'w-(--zen-size-sidebar-default-width) shrink-0', compact && 'absolute top-2 right-2 bottom-2')}>
                  <div className="flex shrink-0 items-center gap-2 border-b zen-border-neutral_subtle py-2 pr-2 pl-4">
                    <div className="min-w-0 flex-1 truncate text-zen-subheading font-zen-bold zen-object-primary">{inspectorTitle}</div>
                    <IconButton icon={IconXSmallLine} label="Đóng inspector" level="flat" size="sm" onClick={() => onInspectorOpenChange?.(false)} dataId={`${dataId}-inspector-close`} />
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto p-4">{inspector}</div>
                </aside>
              )}
            </div>
          </div>
        )}
      </AppShell>
    </div>
  );
}
