import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Button } from '@zen/foundation/button/Button';
import { IconArrowLeftLine } from '@zen/foundation/icon/icons';

export type ListDetailTemplateProps = {
  /** Đầu cột danh sách — tiêu đề, ô tìm, bộ lọc */
  listHeader?: ReactNode;
  /** Slot danh sách — List, DataTable gọn */
  list: ReactNode;
  /** Slot chi tiết của mục đang chọn */
  detail?: ReactNode;
  /** Đang có mục được chọn — khung hẹp thì chỉ hiện chi tiết + nút quay lại */
  selected: boolean;
  /** Bấm "Quay lại danh sách" (khung hẹp) — thường bỏ chọn */
  onBack?: () => void;
  backLabel?: string;
  /** Hiện khi chưa chọn mục (khung rộng) — thường EmptyState */
  empty?: ReactNode;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * List–Detail Template — danh sách trái + chi tiết phải. Đo theo khung (container query, ngưỡng @3xl ≈ 48rem):
 * rộng = 2 cột cùng lúc; hẹp = 1 cột — chưa chọn thì danh sách, đã chọn thì chi tiết kèm nút quay lại. Không cần JS đo.
 */
export function ListDetailTemplate({ listHeader, list, detail, selected, onBack, backLabel = 'Quay lại danh sách', empty, className, dataId = 'list-detail-template' }: ListDetailTemplateProps) {
  return (
    <div data-ds="ListDetailTemplate" data-id={dataId} className={cn('@container flex min-h-0 zen-bg-layer-1', className)}>
      <div className="flex min-h-0 w-full">
        <section
          data-id={`${dataId}-list`}
          aria-label="Danh sách"
          className={cn('min-h-0 w-full flex-col zen-border-neutral_pale zen-bg-layer-3 @3xl:flex @3xl:w-(--zen-size-sidebar-default-width) @3xl:shrink-0 @3xl:border-r', selected ? 'hidden' : 'flex')}
        >
          {listHeader && <div data-id={`${dataId}-list-head`} className="shrink-0 border-b zen-border-neutral_pale p-3">{listHeader}</div>}
          <div className="min-h-0 flex-1 overflow-y-auto p-2">{list}</div>
        </section>
        <section data-id={`${dataId}-detail`} aria-label="Chi tiết" className={cn('min-h-0 min-w-0 flex-1 flex-col @3xl:flex', selected ? 'flex' : 'hidden')}>
          {selected && onBack && (
            <div className="shrink-0 border-b zen-border-neutral_pale zen-bg-layer-3 p-2 @3xl:hidden">
              <Button level="flat" size="sm" leadingIcon={IconArrowLeftLine} onClick={onBack} dataId={`${dataId}-back`}>
                {backLabel}
              </Button>
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {selected ? detail : <div className="flex h-full items-center justify-center p-6">{empty}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
