'use client';

import type { ChartConfig } from '@zen/foundation/chart/Chart';
import { PieChart } from '@zen/recipes/ui/pie-chart/PieChart';

/* DỰNG — dữ liệu mock: tài liệu dự án theo loại (phần lớn nhất đứng đầu = chart-1) */
const DOCS = [
  { type: 'prd', n: 18 },
  { type: 'note', n: 11 },
  { type: 'research', n: 7 },
  { type: 'other', n: 4 },
];
const CONFIG: ChartConfig = {
  prd: { label: 'PRD · SAS' },
  note: { label: 'Biên bản · note' },
  research: { label: 'Research' },
  other: { label: 'Khác' },
};

/** Pie cơ bản + nhãn % */
export function Demo() {
  return (
    <div className="w-[24rem] max-w-full" data-id="pie-chart-demo-wrap">
      <PieChart title="Tài liệu dự án theo loại" data={DOCS} nameKey="type" valueKey="n" config={CONFIG} labels dataId="pie-chart-demo" />
    </div>
  );
}

/** Donut có số giữa — rê / phím chọn phần thì số giữa đổi theo phần đó */
export function Donut() {
  return (
    <div className="w-[24rem] max-w-full" data-id="pie-chart-donut-wrap">
      <PieChart title="Tài liệu dự án (donut)" data={DOCS} nameKey="type" valueKey="n" config={CONFIG} innerRadius={0.62} centerLabel="tài liệu" dataId="pie-chart-donut" />
    </div>
  );
}

/** Có định nghĩa khác hẳn (Lỗi chặn) → màu kề chart-alt-1 thay vì thêm bậc Brand */
export function AltColor() {
  return (
    <div className="w-[24rem] max-w-full" data-id="pie-chart-alt-wrap">
      <PieChart
        title="Ghi chú QC theo mức"
        data={[
          { k: 'minor', n: 21 },
          { k: 'major', n: 8 },
          { k: 'blocker', n: 3 },
        ]}
        nameKey="k"
        valueKey="n"
        config={{ minor: { label: 'Nhỏ', color: 'chart-2' }, major: { label: 'Vừa', color: 'chart-1' }, blocker: { label: 'Chặn', color: 'chart-alt-1' } }}
        innerRadius={0.62}
        centerLabel="ghi chú"
        size="sm"
        dataId="pie-chart-alt"
      />
    </div>
  );
}
