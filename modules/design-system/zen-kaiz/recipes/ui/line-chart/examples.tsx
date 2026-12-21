'use client';

import type { ChartConfig, ChartCurve } from '@zen/foundation/chart/Chart';
import { LineChart } from '@zen/recipes/ui/line-chart/LineChart';

/* DỰNG — dữ liệu mock: việc hoàn thành theo tuần */
const WEEKS = [
  { week: 'T1', done: 12, plan: 14 },
  { week: 'T2', done: 18, plan: 16 },
  { week: 'T3', done: 15, plan: 18 },
  { week: 'T4', done: 22, plan: 20 },
  { week: 'T5', done: 26, plan: 22 },
  { week: 'T6', done: 24, plan: 24 },
  { week: 'T7', done: 31, plan: 26 },
  { week: 'T8', done: 29, plan: 28 },
];
const CONFIG: ChartConfig = { done: { label: 'Hoàn thành' }, plan: { label: 'Kế hoạch' } };

/** 2 series: Hoàn thành (chart-1 nhấn) so Kế hoạch (chart-2 mờ) — rê / Tab + phím mũi tên để đọc từng tuần */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="line-chart-demo-wrap">
      <LineChart title="Việc hoàn thành theo tuần" description="Hoàn thành vượt kế hoạch từ tuần 4, đỉnh 31 việc ở tuần 7." data={WEEKS} xKey="week" config={CONFIG} dataId="line-chart-demo" />
    </div>
  );
}

/** Đường cong: monotone (mặc định, không vọt quá điểm) · linear · step (giá trị giữ tới kỳ sau) */
export function Curves() {
  return (
    <div className="grid w-[36rem] max-w-full gap-6" data-id="line-chart-curves">
      {(['monotone', 'linear', 'step'] as ChartCurve[]).map((c) => (
        <div key={c} className="flex flex-col gap-1">
          <span className="text-zen-body_sm zen-object-tertiary">curve=&quot;{c}&quot;</span>
          <LineChart title={`Việc hoàn thành — ${c}`} data={WEEKS} xKey="week" config={{ done: CONFIG.done }} curve={c} size="sm" tableToggle={false} dataId={`line-chart-curve-${c}`} />
        </div>
      ))}
    </div>
  );
}

/** Chấm mọi điểm + nhãn giá trị — ít điểm, cần đọc số chính xác */
export function DotsLabels() {
  return (
    <div className="w-[36rem] max-w-full" data-id="line-chart-dots-wrap">
      <LineChart title="Việc hoàn thành có nhãn" data={WEEKS.slice(0, 6)} xKey="week" config={{ done: CONFIG.done }} dots labels dataId="line-chart-dots" />
    </div>
  );
}

/* Biên lợi nhuận có tháng thiếu số (null) và tháng âm */
const MARGIN = [
  { m: 'Th1', v: 1.2e6 },
  { m: 'Th2', v: 0.8e6 },
  { m: 'Th3', v: -0.45e6 },
  { m: 'Th4', v: null },
  { m: 'Th5', v: 0.6e6 },
  { m: 'Th6', v: 1.45e6 },
];

/** Biên: null = đứt đoạn (tháng 4 thiếu số) · giá trị âm (đường 0 đậm) · trục rút gọn "tr" */
export function EdgeCases() {
  return (
    <div className="w-[36rem] max-w-full" data-id="line-chart-edge-wrap">
      <LineChart title="Chênh lệch thu chi theo tháng" data={MARGIN} xKey="m" config={{ v: { label: 'Chênh lệch (đ)' } }} dots defaultTableOpen dataId="line-chart-edge" />
    </div>
  );
}

/** Trạng thái: đang tải · rỗng · lỗi có nút Thử lại */
export function States() {
  return (
    <div className="grid w-[36rem] max-w-full gap-4" data-id="line-chart-states">
      <LineChart title="Đang tải" data={[]} xKey="week" config={CONFIG} state="loading" size="sm" dataId="line-chart-loading" />
      <LineChart title="Rỗng" data={[]} xKey="week" config={CONFIG} state="empty" emptyText="Chưa có việc nào trong kỳ này" size="sm" dataId="line-chart-empty" />
      <LineChart title="Lỗi" data={[]} xKey="week" config={CONFIG} state="error" onRetry={() => {}} size="sm" dataId="line-chart-error" />
    </div>
  );
}
