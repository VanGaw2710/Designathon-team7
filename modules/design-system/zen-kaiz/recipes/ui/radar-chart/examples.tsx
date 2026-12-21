'use client';

import type { ChartConfig } from '@zen/foundation/chart/Chart';
import { RadarChart } from '@zen/recipes/ui/radar-chart/RadarChart';

/* DỰNG — dữ liệu mock: chấm UX 6 tiêu chí, thang 5 */
const UX = [
  { c: 'Dễ hiểu', now: 3.5, prev: 2.8 },
  { c: 'Tốc độ', now: 4.2, prev: 3.9 },
  { c: 'Nhất quán', now: 4.6, prev: 3.2 },
  { c: 'Truy cập', now: 3.1, prev: 2.5 },
  { c: 'Phục hồi lỗi', now: 2.8, prev: 2.9 },
  { c: 'Tin cậy', now: 4.0, prev: 3.4 },
];
const CONFIG: ChartConfig = { now: { label: 'Bản mới' }, prev: { label: 'Bản cũ' } };

/** 2 series, lưới đa giác — rê hoặc phím mũi tên đọc từng tiêu chí */
export function Demo() {
  return (
    <div className="w-[28rem] max-w-full" data-id="radar-chart-demo-wrap">
      <RadarChart title="Đánh giá UX bản mới so bản cũ" data={UX} xKey="c" config={CONFIG} max={5} valueFormat={(v) => v.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} dataId="radar-chart-demo" />
    </div>
  );
}

/** Lưới tròn + chấm điểm, 1 series */
export function CircleGrid() {
  return (
    <div className="w-[28rem] max-w-full" data-id="radar-chart-circle-wrap">
      <RadarChart title="Đánh giá UX bản mới" data={UX} xKey="c" config={{ now: CONFIG.now }} max={5} grid="circle" dots dataId="radar-chart-circle" />
    </div>
  );
}
