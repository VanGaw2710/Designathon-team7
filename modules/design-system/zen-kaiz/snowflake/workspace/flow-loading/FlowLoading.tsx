import { Skeleton, SkeletonText } from '@zen/foundation/skeleton/Skeleton';

/**
 * DỰNG — giữ chỗ khi đang mở Tổng quan / màn của Flow viewer (2026-11-24 user: bấm Tổng quan 5–7s không phản hồi).
 * Dùng ở `flow/loading.tsx` (đổi luồng — layout cột phải dựng lại → `withInfo` vẽ luôn khung "Thông tin luồng")
 * và `flow/[flow]/loading.tsx` (đổi màn trong luồng — cột phải giữ nguyên). Next hiện ngay khi bấm, server trả xong thì thay.
 * Server component (không state) — loading.tsx không nhận params nên khung chung cho cả Tổng quan lẫn màn.
 */
export function FlowLoading({ withInfo = false, dataId = 'flow-loading' }: { withInfo?: boolean; dataId?: string }) {
  return (
    <>
      <div data-id={dataId} role="status" aria-live="polite" className="relative flex min-w-0 flex-1 flex-col gap-6 overflow-hidden px-12 py-12">
        <span className="sr-only">Đang mở màn…</span>
        <Skeleton dataId={`${dataId}-title`} shape="pill" size="xs" className="w-48" />
        <div data-id={`${dataId}-frames`} className="grid grid-cols-4 gap-8">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton shape="pill" size="2xs" className="w-24" />
              <Skeleton block className="aspect-3/4 w-full" />
            </div>
          ))}
        </div>
      </div>
      {withInfo && (
        <div data-id={`${dataId}-info`} className="ws-float flex w-(--ws-info-w) shrink-0 flex-col gap-4 self-start p-4">
          <Skeleton shape="pill" size="xs" className="w-32" />
          <SkeletonText lines={5} />
          <SkeletonText lines={3} />
        </div>
      )}
    </>
  );
}
