'use client';

import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconMenu01Line } from '@zen/foundation/icon/icons';
import { AppShell } from '@zen/recipes/structure/app-shell/AppShell';
import { CanvasViewport, type CanvasViewportApi } from '@zen/recipes/structure/canvas-viewport/CanvasViewport';

export type FlowViewerTemplateProps = {
  /** Slot cột trái — danh sách màn / trạng thái của luồng */
  panel: ReactNode;
  /** Đầu cột trái — tên luồng, ô tìm */
  panelHeader?: ReactNode;
  /** Nội dung canvas (toạ độ canvas, px) — khung màn */
  children: ReactNode;
  /** Kích thước nội dung canvas — để Vừa khung */
  contentSize?: { w: number; h: number };
  /** Toolbar nổi giữa trên canvas (mode, khổ màn) — không bị zoom; nhận camera */
  toolbar?: ReactNode | ((api: CanvasViewportApi) => ReactNode);
  /** Cụm nút nổi trên-phải (thông tin luồng, mở tab mới) */
  actions?: ReactNode;
  inspector?: ReactNode;
  inspectorTitle?: ReactNode;
  inspectorOpen?: boolean;
  onInspectorOpenChange?: (open: boolean) => void;
  compactBelow?: number;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * Flow Viewer Template — trang xem 1 luồng: cột màn trái · canvas chấm pan / zoom (CanvasViewport) với toolbar + cụm nút nổi · inspector phải.
 * Khung < compactBelow: cột màn thành Drawer (nút menu nổi góc trên-trái canvas), inspector thành Drawer phủ.
 */
export function FlowViewerTemplate({ panel, panelHeader, children, contentSize, toolbar, actions, inspector, inspectorTitle, inspectorOpen, onInspectorOpenChange, compactBelow, className, dataId = 'flow-viewer-template' }: FlowViewerTemplateProps) {
  return (
    <div data-ds="FlowViewerTemplate" data-id={dataId} className={cn('flex min-h-0 flex-col', className)}>
      <AppShell
        className="min-h-0 flex-1"
        compactBelow={compactBelow}
        sidebar={
          <aside data-id={`${dataId}-panel`} aria-label="Màn của luồng" className="flex h-full w-(--zen-size-sidebar-default-width) flex-col border-r zen-border-neutral_pale zen-bg-layer-3">
            {panelHeader && <div data-id={`${dataId}-panel-head`} className="shrink-0 border-b zen-border-neutral_pale p-3">{panelHeader}</div>}
            <div className="min-h-0 flex-1 overflow-y-auto p-2">{panel}</div>
          </aside>
        }
        header={({ compact, openNav }) =>
          compact ? (
            <div className="relative" data-id={`${dataId}-compact-bar`}>
              <div className="absolute left-3 top-3 z-10 rounded-zen-pill border zen-border-neutral_pale zen-bg-layer-3 p-1 shadow-zen-bottom_01">
                <IconButton icon={IconMenu01Line} label="Mở danh sách màn" level="flat" size="sm" onClick={openNav} dataId={`${dataId}-menu`} />
              </div>
            </div>
          ) : null
        }
        inspector={inspector}
        inspectorTitle={inspectorTitle}
        inspectorOpen={inspectorOpen}
        onInspectorOpenChange={onInspectorOpenChange}
        dataId={`${dataId}-shell`}
      >
        <CanvasViewport
          className="h-full"
          contentSize={contentSize}
          label="Canvas luồng"
          dataId={`${dataId}-canvas`}
          overlay={(api) => (
            <>
              {toolbar && (
                <div data-id={`${dataId}-toolbar`} className="absolute left-1/2 top-3 -translate-x-1/2 rounded-zen-pill border zen-border-neutral_pale zen-bg-layer-3 p-1 shadow-zen-bottom_01">
                  {typeof toolbar === 'function' ? toolbar(api) : toolbar}
                </div>
              )}
              {actions && (
                <div data-id={`${dataId}-actions`} className="absolute right-3 top-3 flex items-center gap-1 rounded-zen-pill border zen-border-neutral_pale zen-bg-layer-3 p-1 shadow-zen-bottom_01">
                  {actions}
                </div>
              )}
            </>
          )}
        >
          {children}
        </CanvasViewport>
      </AppShell>
    </div>
  );
}
