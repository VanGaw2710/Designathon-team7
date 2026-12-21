import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Header, type HeaderAction } from '@zen/recipes/structure/header/Header';
import { Grid } from '@zen/recipes/structure/layout-grid/LayoutGrid';

export type DashboardTemplateProps = {
  title: ReactNode;
  breadcrumb?: ReactNode;
  actions?: HeaderAction[];
  trailing?: ReactNode;
  /** Dòng mô tả dưới header — kỳ báo cáo, cập nhật lúc */
  description?: ReactNode;
  /** Hàng bộ lọc — Segmented kỳ, Combobox, DateRangeInput */
  filters?: ReactNode;
  /** Hàng chỉ số — mỗi phần tử 1 MetricCard, tự lấp cột theo bề rộng */
  metrics?: ReactNode[];
  /** Vùng biểu đồ + bảng — thường Grid các Card chứa chart, DataTable */
  children: ReactNode;
  /** Cột phải (khung rộng) — hoạt động gần đây, việc cần làm. Khung hẹp xuống dưới */
  aside?: ReactNode;
  /** Lớp bố cục — chiều cao đặt ở đây */
  className?: string;
  dataId?: string;
};

/**
 * Dashboard Template — bảng tổng quan dự án: Header · mô tả + bộ lọc · hàng MetricCard (Grid tự lấp) · vùng chart / bảng · cột phải tuỳ chọn.
 * Thân cuộn riêng dưới Header; cột phải đứng cạnh khi khung ≥ @5xl (64rem), hẹp hơn thì xếp dưới.
 */
export function DashboardTemplate({ title, breadcrumb, actions, trailing, description, filters, metrics, children, aside, className, dataId = 'dashboard-template' }: DashboardTemplateProps) {
  return (
    <div data-ds="DashboardTemplate" data-id={dataId} className={cn('flex min-h-0 flex-col zen-bg-layer-1', className)}>
      <Header title={title} breadcrumb={breadcrumb} actions={actions} trailing={trailing} dataId={`${dataId}-header`} />
      <div className="@container min-h-0 flex-1 overflow-y-auto" data-id={`${dataId}-body`}>
        <div className="flex flex-col gap-6 p-6">
          {(description || filters) && (
            <div data-id={`${dataId}-toolbar`} className="flex flex-wrap items-center justify-between gap-3">
              {description && <p className="text-zen-body_md zen-object-tertiary">{description}</p>}
              {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
            </div>
          )}
          {metrics && metrics.length > 0 && (
            <Grid minItemWidth="14rem" gap="md" dataId={`${dataId}-metrics`}>
              {metrics}
            </Grid>
          )}
          <div className={cn('flex flex-col gap-6', !!aside && '@5xl:flex-row @5xl:items-start')}>
            <div data-id={`${dataId}-main`} className="flex min-w-0 flex-1 flex-col gap-6">
              {children}
            </div>
            {aside && (
              <aside data-id={`${dataId}-aside`} className="flex flex-col gap-4 @5xl:w-80 @5xl:shrink-0">
                {aside}
              </aside>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
