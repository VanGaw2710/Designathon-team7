'use client';

import type { ChartConfig } from '@zen/foundation/chart/Chart';
import { AreaChart } from '@zen/recipes/ui/area-chart/AreaChart';

/* DỰNG — dữ liệu mock: ghi chú QC theo tuần */
const WEEKS = [
  { w: 'T1', open: 8, fixed: 4, closed: 2 },
  { w: 'T2', open: 12, fixed: 6, closed: 5 },
  { w: 'T3', open: 9, fixed: 10, closed: 7 },
  { w: 'T4', open: 6, fixed: 12, closed: 11 },
  { w: 'T5', open: 4, fixed: 9, closed: 15 },
  { w: 'T6', open: 3, fixed: 6, closed: 19 },
];
const CONFIG: ChartConfig = { closed: { label: 'Đã đóng' }, fixed: { label: 'Đã sửa' }, open: { label: 'Còn mở' } };

/** 1 series — tổng ghi chú đã đóng */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="area-chart-demo-wrap">
      <AreaChart title="Ghi chú QC đã đóng theo tuần" data={WEEKS} xKey="w" config={{ closed: CONFIG.closed }} dataId="area-chart-demo" />
    </div>
  );
}

/** Chồng — 3 trạng thái cộng thành tổng ghi chú mỗi tuần */
export function Stacked() {
  return (
    <div className="w-[36rem] max-w-full" data-id="area-chart-stacked-wrap">
      <AreaChart title="Ghi chú QC theo trạng thái" data={WEEKS} xKey="w" config={CONFIG} stacked dataId="area-chart-stacked" />
    </div>
  );
}

/** Expand 100% — tỉ trọng trạng thái; tooltip ghi cả số và % */
export function Expand() {
  return (
    <div className="w-[36rem] max-w-full" data-id="area-chart-expand-wrap">
      <AreaChart title="Tỉ trọng trạng thái ghi chú QC" data={WEEKS} xKey="w" config={CONFIG} expand curve="linear" dataId="area-chart-expand" />
    </div>
  );
}
