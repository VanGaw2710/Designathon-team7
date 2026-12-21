'use client';

/**
 * DỰNG — gốc trang `/ds-preview/{lib}/{slug}` (iframe preview của trang component DS — PLAN §5.11 D, D14 2026-11-29).
 * Phần chép mode / báo cao / báo ready ở `src/lib/use-preview-root.ts` (dùng chung với preview ĐMX).
 *   - Gốc gắn `data-ds="<Tên>"` (comp DS của Inspect — quy ước modules/prototype/CLAUDE.md)
 *   - Mode token: theo dõi <html> trang cha (SettingsPanel · ThemeToggle) → chép sang iframe → báo `mode` để Inspect quét lại
 *   - Báo chiều cao nội dung (`size`) → trang cha đặt cao iframe (không cuộn kép)
 *   - Chỉ `next dev`: gắn thêm `data-ds` cho comp ZEN LỒNG bên trong (dò React fiber — tên hàm chỉ còn ở dev, build bị rút gọn).
 *     Build: chỉ gốc có `data-ds` (giới hạn ghi ở PLAN §5.11 › Ghi chú Gói 2)
 *   - Xong lần đầu (đã hydrate + gắn) → báo `ready` → trang cha quét DOM
 */
import { useRef, type ReactNode } from 'react';
import { usePreviewRoot } from '@/lib/use-preview-root';

export function DsPreviewRoot({ name, components, children }: { name: string; components: string[]; children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  usePreviewRoot(outerRef, rootRef, components);

  return (
    <div ref={outerRef} data-id="ds-preview" className="flex min-h-dvh items-center justify-center zen-bg-layer-1_alt p-8">
      {/* QC 2026-12-14: gốc w-full — trước co theo nội dung → demo `w-full max-w-sm` (Bottom Navigation) chỉ còn ~215px */}
      <div ref={rootRef} data-id="ds-preview-root" data-ds={name} className="flex w-full max-w-full flex-col items-center">
        {children}
      </div>
    </div>
  );
}
