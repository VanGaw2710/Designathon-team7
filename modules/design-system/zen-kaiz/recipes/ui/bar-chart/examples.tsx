'use client';

import type { ChartConfig } from '@zen/foundation/chart/Chart';
import { BarChart } from '@zen/recipes/ui/bar-chart/BarChart';

/* DỰNG — dữ liệu mock */
const MONTHS = [
  { m: 'Th7', ui: 18, fix: 6 },
  { m: 'Th8', ui: 24, fix: 9 },
  { m: 'Th9', ui: 21, fix: 12 },
  { m: 'Th10', ui: 30, fix: 8 },
  { m: 'Th11', ui: 27, fix: 14 },
  { m: 'Th12', ui: 35, fix: 10 },
];
const CONFIG: ChartConfig = { ui: { label: 'Màn dựng' }, fix: { label: 'Sửa QC' } };
const STATUS = [
  { s: 'Đang làm', n: 14 },
  { s: 'Chờ duyệt thiết kế', n: 9 },
  { s: 'Chờ Dev', n: 6 },
  { s: 'Xong', n: 31 },
  { s: 'Tạm dừng', n: 3 },
];

/** Cột đứng 1 series — tháng gần nhất nhấn (highlight), tháng khác mờ */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="bar-chart-demo-wrap">
      <BarChart title="Màn dựng theo tháng" description="Tháng 12 cao nhất: 35 màn." data={MONTHS} xKey="m" config={{ ui: CONFIG.ui }} highlight={MONTHS.length - 1} labels dataId="bar-chart-demo" />
    </div>
  );
}

/** Nhiều series cạnh nhau — legend bấm để ẩn / hiện */
export function Grouped() {
  return (
    <div className="w-[36rem] max-w-full" data-id="bar-chart-grouped-wrap">
      <BarChart title="Màn dựng và sửa QC theo tháng" data={MONTHS} xKey="m" config={CONFIG} dataId="bar-chart-grouped" />
    </div>
  );
}

/** Chồng (stacked) + nhãn tổng ở đỉnh */
export function Stacked() {
  return (
    <div className="w-[36rem] max-w-full" data-id="bar-chart-stacked-wrap">
      <BarChart title="Tổng việc theo tháng" data={MONTHS} xKey="m" config={CONFIG} stacked labels dataId="bar-chart-stacked" />
    </div>
  );
}

/** Thanh ngang — nhãn danh mục dài (số việc theo trạng thái) */
export function Horizontal() {
  return (
    <div className="w-[36rem] max-w-full" data-id="bar-chart-horizontal-wrap">
      <BarChart title="Việc theo trạng thái" data={STATUS} xKey="s" config={{ n: { label: 'Số việc' } }} orientation="horizontal" labels dataId="bar-chart-horizontal" />
    </div>
  );
}

const DELTA = [
  { w: 'T1', d: 4 },
  { w: 'T2', d: -3 },
  { w: 'T3', d: 6 },
  { w: 'T4', d: -1.5 },
  { w: 'T5', d: 2 },
];

/** Giá trị âm — cột âm mọc xuống từ đường 0 */
export function Negative() {
  return (
    <div className="w-[36rem] max-w-full" data-id="bar-chart-negative-wrap">
      <BarChart title="Chênh lệch so với kế hoạch" data={DELTA} xKey="w" config={{ d: { label: 'Chênh lệch (việc)' } }} labels size="sm" dataId="bar-chart-negative" />
    </div>
  );
}
