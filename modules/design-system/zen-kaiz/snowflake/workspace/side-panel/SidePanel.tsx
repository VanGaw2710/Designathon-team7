'use client';

/**
 * DỰNG — side panel kéo giãn (ZEN FREE không có SidePanel). Đầu panel (v3, 2026-11-29 — mẫu của thầy): tiêu đề = TÊN TAB (nhãn rail, src/lib/tabs.ts),
 * dòng phụ = tên dự án. Chủ dự án · ngày tạo dời sang trang Tổng quan (trước 2026-11-29: tên dự án · chủ · ngày — wireframe PLAN §1).
 * Khối nổi bo góc trong canvas (QC 2026-11-29: rail tách khỏi canvas → không ghép liền rail nữa). `data-dock` = cờ để thu panel.
 * Độ rộng đọc từ biến CSS --ws-panel-w trên <html> (script trước hydrate đặt sẵn) → đổi tab không nháy.
 * Kéo mép phải · ← → (Shift = bước lớn) · nhấp đúp = về mặc định (ResizeHandle).
 * `toolbar`: khối đứng yên giữa đầu panel và phần cuộn — vd công tắc `Thư viện | Asset` tab Design System (DsModeSwitch, PLAN §5.11 A).
 * `footer`: khối dính đáy panel, dưới phần cuộn — vd keycap ← → "chuyển màn" ở Flow viewer (v3; trước là chọn breakpoint).
 * Thu / mở (QC 2026-11-29 — nút thu nằm ở đầu chính panel, trước ở đáy rail): PanelToggle góc phải đầu panel · panel thu → ô nổi nhỏ
 *   `${dataId}-collapsed` ở mép trái canvas chứa nút mở lại (globals.css ẩn [data-dock] khi <html data-panel-collapsed>).
 */
import { useRef, type ReactNode } from 'react';
import { PanelToggle } from '@zen/snowflake/workspace/panel-toggle/PanelToggle';
import { ResizeHandle } from '@zen/snowflake/workspace/resize-handle/ResizeHandle';
import { applyPanelWidth, PANEL_WIDTH, writePrefs } from '@/lib/workspace-prefs';

export type SidePanelProps = {
  /** Dòng tiêu đề lớn — tên tab (TAB_LABEL) */
  title: ReactNode;
  /** Dòng phụ dưới tiêu đề — tên dự án */
  meta?: ReactNode;
  /** Góc phải đầu panel (vd dropdown thư viện ở tab Design System) */
  actions?: ReactNode;
  /** Dưới đầu panel, trên phần cuộn — không cuộn theo danh sách */
  toolbar?: ReactNode;
  children?: ReactNode;
  /** Dính đáy panel, không cuộn theo danh sách */
  footer?: ReactNode;
  /** QC 2026-11-29 (đợt 9): false = không có nút thu (tab Design System) — panel luôn hiện, bỏ cả `data-dock` + ô mở lại,
   *  nên cờ thu panel từ tab khác không ẩn panel ở đây */
  collapsible?: boolean;
  dataId?: string;
};

export function SidePanel({ title, meta, actions, toolbar, children, footer, collapsible = true, dataId = 'side-panel' }: SidePanelProps) {
  const panelRef = useRef<HTMLElement>(null);

  return (
    <>
    <aside
      ref={panelRef}
      data-id={dataId}
      data-dock={collapsible ? '' : undefined}
      data-chrome=""
      className="ws-float relative z-10 flex w-(--ws-panel-w) shrink-0 flex-col"
    >
      <header data-id={`${dataId}-header`} className="flex items-start gap-2 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <h1 data-id={`${dataId}-title`} className="truncate text-zen-subheading font-zen-bold zen-object-primary">
            {title}
          </h1>
          {meta && (
            <p data-id={`${dataId}-meta`} className="truncate text-zen-body_sm zen-object-secondary">
              {meta}
            </p>
          )}
        </div>
        {/* Nút thu sát actions (gap-1) — không ăn bề rộng tiêu đề */}
        <div className="flex shrink-0 items-center gap-1">
          {actions && <div data-id={`${dataId}-actions`}>{actions}</div>}
          {collapsible && <PanelToggle dataId={`${dataId}-collapse`} action="collapse" />}
        </div>
      </header>

      {toolbar && (
        <div data-id={`${dataId}-toolbar`} className="px-4 pt-3">
          {toolbar}
        </div>
      )}

      <div data-id={`${dataId}-body`} className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </div>

      {footer && (
        <div data-id={`${dataId}-footer`} className="border-t px-4 py-3">
          {footer}
        </div>
      )}

      <ResizeHandle
        edge="right"
        limits={PANEL_WIDTH}
        label="Kéo để đổi độ rộng panel"
        dataId={`${dataId}-resize`}
        getWidth={() => panelRef.current?.getBoundingClientRect().width ?? PANEL_WIDTH.default}
        onResize={(w, persist) => {
          applyPanelWidth(w);
          if (persist) writePrefs({ panelWidth: w });
        }}
      />
    </aside>
    {/* Panel đang thu → ô nổi nhỏ chứa nút mở lại (CSS: hiện khi <html data-panel-collapsed>) */}
    {collapsible && (
    <div data-id={`${dataId}-collapsed`} data-chrome="" className="ws-float relative z-10 hidden self-start p-1 panel-collapsed:flex">
      <PanelToggle dataId={`${dataId}-expand`} action="expand" />
    </div>
    )}
    </>
  );
}
