'use client';

/**
 * DỰNG — cột phải của Flow viewer, nằm ở flow/[flow]/layout.tsx (v2, 2026-11-23) → đổi màn trong luồng KHÔNG dựng lại panel
 * (giữ cuộn + mục accordion). Cột luôn chiếm chỗ (toolbar / zoom ở mép canvas không xê dịch khi đổi mode), trong suốt — chuột xuyên
 * xuống canvas. Rộng --ws-info-w (kéo mép trái panel).
 * v3 (2026-11-29, D13 — Điều hướng · Sân khấu · Inspect):
 *   - Trang Tổng quan ảnh (không có DOM sống): cột = "Thông tin luồng" như cũ (thu / mở bằng nút của chính panel).
 *   - Trang màn: trang gọi `useInfoOverlay()` → cột = `dock` (Inspect, trang cắm vào bằng createPortal); "Thông tin luồng" chỉ hiện khi
 *     `infoOpen` (nút trên-phải canvas), NỔI ĐÈ lên Inspect — bấm lại / Esc / nút đóng của panel → về Inspect.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { FlowInfoPanel, type FlowInfoPanelProps } from '@zen/snowflake/workspace/flow-info-panel/FlowInfoPanel';
import { isTypingTarget } from '@/lib/keys';

type Ctx = {
  dock: HTMLElement | null;
  /** Trang màn: Thông tin luồng đang mở đè Inspect */
  infoOpen: boolean;
  setInfoOpen: (open: boolean | ((v: boolean) => boolean)) => void;
  setOverlay: (overlay: boolean) => void;
};
const RightCtx = createContext<Ctx | null>(null);

export function useFlowRight() {
  const c = useContext(RightCtx);
  if (!c) throw new Error('useFlowRight phải nằm trong <FlowRightColumn>');
  return c;
}

/** Trang màn: chuyển cột phải sang kiểu Inspect + Thông tin luồng nổi (trang Tổng quan không gọi) */
export function useInfoOverlay() {
  const c = useFlowRight();
  const { setOverlay, setInfoOpen } = c;
  useEffect(() => {
    setOverlay(true);
    return () => setOverlay(false);
  }, [setOverlay]);
  useEffect(() => {
    if (!c.infoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || isTypingTarget(e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setInfoOpen(false);
    };
    // capture — đóng Thông tin luồng trước khi Esc tới FlowViewer (bỏ chọn element)
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [c.infoOpen, setInfoOpen]);
  return c;
}

export type FlowRightColumnProps = {
  info: Omit<FlowInfoPanelProps, 'dataId' | 'onClose'>;
  children: ReactNode;
  dataId?: string;
};

export function FlowRightColumn({ info, children, dataId = 'flow-right' }: FlowRightColumnProps) {
  const [dock, setDock] = useState<HTMLElement | null>(null);
  const [overlay, setOverlay] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  // Rời trang màn (sang Tổng quan) → bỏ trạng thái mở nổi
  useEffect(() => {
    if (!overlay) setInfoOpen(false);
  }, [overlay]);
  return (
    <RightCtx.Provider value={{ dock, infoOpen, setInfoOpen, setOverlay }}>
      {children}
      {/* QC 2026-11-30: trang Tổng quan — cột chỉ chừa chỗ nút "Ghi chú UI" của UI Annotate (120px, góc dưới phải) → zoom ở mép phải canvas
          luôn dạt hẳn sang phải, sát trái nút đó; "Thông tin luồng" là lớp nổi rộng --ws-info-w neo mép phải, mở thì ĐÈ lên zoom (user chốt).
          Trang màn (overlay) giữ nguyên bề rộng cho Inspect */}
      <div
        data-id={dataId}
        data-chrome=""
        className={cn('pointer-events-none relative z-10 flex shrink-0 flex-col gap-3', overlay ? 'w-(--ws-info-w)' : 'w-30')}
      >
        <div
          data-id={`${dataId}-info`}
          className={cn(
            'flex min-h-0 flex-col [&>*]:pointer-events-auto',
            overlay ? 'absolute inset-0 z-20' : 'absolute inset-y-0 right-0 w-(--ws-info-w)',
            overlay && !infoOpen && 'hidden',
          )}
        >
          <FlowInfoPanel dataId="flow-info" {...info} onClose={overlay ? () => setInfoOpen(false) : undefined} />
        </div>
        <div ref={setDock} data-id={`${dataId}-dock`} className="flex min-h-0 flex-1 flex-col gap-3" />
      </div>
    </RightCtx.Provider>
  );
}
