'use client';

import {
  CHART_TEXT,
  CartesianFrame,
  ChartContainer,
  ChartTooltipContent,
  buildChartTable,
  chartColor,
  formatChartCompact,
  formatChartNumber,
  type ChartConfig,
} from '@zen/foundation/chart/Chart';
import { Card } from '@zen/recipes/structure/card/Card';
import { AreaChart } from '@zen/recipes/ui/area-chart/AreaChart';
import { BarChart } from '@zen/recipes/ui/bar-chart/BarChart';
import { LineChart } from '@zen/recipes/ui/line-chart/LineChart';
import { MetricCard } from '@zen/recipes/ui/metric-card/MetricCard';
import { PieChart } from '@zen/recipes/ui/pie-chart/PieChart';
import { RadialChart } from '@zen/recipes/ui/radial-chart/RadialChart';

/* DỰNG — dữ liệu mock */
const WEEKS = [
  { w: 'T1', done: 12, plan: 14 },
  { w: 'T2', done: 18, plan: 16 },
  { w: 'T3', done: 15, plan: 18 },
  { w: 'T4', done: 22, plan: 20 },
  { w: 'T5', done: 26, plan: 22 },
  { w: 'T6', done: 24, plan: 24 },
];
const CONFIG: ChartConfig = { done: { label: 'Hoàn thành' }, plan: { label: 'Kế hoạch' } };

/** Tự ghép: ChartContainer + CartesianFrame + mark tự vẽ (cột chấm tròn) — cách dựng dạng chưa có sẵn */
export function Demo() {
  return (
    <div className="w-[36rem] max-w-full" data-id="chart-demo-wrap">
      <ChartContainer title="Việc hoàn thành (dạng tự ghép)" config={CONFIG} legendKeys={['done']} legend={false} table={buildChartTable(CONFIG, WEEKS, 'w', ['done'], formatChartNumber, 'Tuần')} dataId="chart-demo">
        {({ width, height }) => (
          <CartesianFrame
            width={width}
            height={height}
            data={WEEKS}
            xKey="w"
            keys={['done']}
            domain={[0, 30]}
            scale="band"
            marks={(s) => (
              <g className={CHART_TEXT[chartColor(CONFIG, 'done')]}>
                {WEEKS.map((r, i) => (
                  <g key={r.w}>
                    <line x1={s.cat(i)} x2={s.cat(i)} y1={s.zero} y2={s.val(r.done)} stroke="currentColor" strokeWidth={2} />
                    <circle cx={s.cat(i)} cy={s.val(r.done)} r={s.active === i ? 7 : 5} className="fill-current" />
                  </g>
                ))}
              </g>
            )}
          />
        )}
      </ChartContainer>
    </div>
  );
}

/** Nội dung tooltip — chỉ dấu dot · line · none */
export function Tooltips() {
  const items = [
    { key: 'done', label: 'Hoàn thành', value: '26', color: chartColor(CONFIG, 'done') },
    { key: 'plan', label: 'Kế hoạch', value: '22', color: chartColor(CONFIG, 'plan') },
  ];
  return (
    <div className="flex flex-wrap gap-4" data-id="chart-tooltips">
      <ChartTooltipContent title="Tuần 5 · dot" items={items} indicator="dot" />
      <ChartTooltipContent title="Tuần 5 · line" items={items} indicator="line" />
      <ChartTooltipContent title="Tuần 5 · none" items={items} indicator="none" />
    </div>
  );
}

/** Legend trên · bảng dữ liệu mở sẵn — người không xem được biểu đồ vẫn đọc đủ số */
export function LegendTable() {
  return (
    <div className="w-[36rem] max-w-full" data-id="chart-legend-wrap">
      <LineChart title="Hoàn thành so kế hoạch" data={WEEKS} xKey="w" config={CONFIG} legend="top" defaultTableOpen size="sm" dataId="chart-legend-table" />
    </div>
  );
}

/** Màu: 1 màu chính Brand chart-1 → chart-4 nhạt dần · màu kề chart-alt-1 / alt-2 chỉ khi buộc khác nghĩa */
export function Colors() {
  const keys = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-alt-1', 'chart-alt-2'] as const;
  const cfg: ChartConfig = Object.fromEntries(keys.map((k) => [k, { label: k, color: k }]));
  return (
    <div className="w-[36rem] max-w-full" data-id="chart-colors">
      <BarChart
        title="Bảng màu chart"
        data={[Object.fromEntries([['x', 'Màu'], ...keys.map((k, i) => [k, 6 - i])])]}
        xKey="x"
        config={cfg}
        size="sm"
        legendToggle={false}
        tableToggle={false}
        dataId="chart-colors-bar"
      />
    </div>
  );
}

const STATUS = [
  { s: 'Đang làm', n: 14 },
  { s: 'Chờ duyệt', n: 9 },
  { s: 'Chờ Dev', n: 6 },
  { s: 'Xong', n: 31 },
];
const QC = [
  { w: 'T1', closed: 2 },
  { w: 'T2', closed: 5 },
  { w: 'T3', closed: 7 },
  { w: 'T4', closed: 11 },
  { w: 'T5', closed: 15 },
  { w: 'T6', closed: 19 },
];

/** Dashboard mẫu dựng bằng chart ZEN — KPI (MetricCard) + Line + Bar ngang + Donut + Area + Radial trong Card */
export function Dashboard() {
  return (
    <div className="@container w-[60rem] max-w-full" data-id="chart-dashboard">
    <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-6">
      <div className="@2xl:col-span-2">
        <MetricCard label="Việc xong tuần này" value={24} delta={{ value: '-8%', trend: 'down' }} sparkline={WEEKS.map((r) => r.done)} dataId="chart-dashboard-kpi-done" />
      </div>
      <div className="@2xl:col-span-2">
        <MetricCard label="Ghi chú QC đã đóng" value={19} delta={{ value: '+27%', trend: 'up' }} sparkline={QC.map((r) => r.closed)} chart="bar" dataId="chart-dashboard-kpi-qc" />
      </div>
      <div className="@2xl:col-span-2">
        <MetricCard label="Tiến độ phase" value={68} unit="%" progress={68} dataId="chart-dashboard-kpi-progress" />
      </div>
      <Card className="flex @2xl:col-span-4 flex-col gap-3" dataId="chart-dashboard-trend">
        <span className="text-zen-body_md font-zen-semibold zen-object-primary">Hoàn thành so kế hoạch</span>
        <LineChart title="Hoàn thành so kế hoạch theo tuần" data={WEEKS} xKey="w" config={CONFIG} size="sm" dataId="chart-dashboard-line" />
      </Card>
      <Card className="flex @2xl:col-span-2 flex-col gap-3" dataId="chart-dashboard-docs">
        <span className="text-zen-body_md font-zen-semibold zen-object-primary">Tài liệu</span>
        <PieChart
          title="Tài liệu theo loại"
          data={[
            { t: 'prd', n: 18 },
            { t: 'note', n: 11 },
            { t: 'other', n: 7 },
          ]}
          nameKey="t"
          valueKey="n"
          config={{ prd: { label: 'PRD' }, note: { label: 'Note' }, other: { label: 'Khác' } }}
          innerRadius={0.62}
          centerLabel="tài liệu"
          size="sm"
          tableToggle={false}
          dataId="chart-dashboard-pie"
        />
      </Card>
      <Card className="flex @2xl:col-span-2 flex-col gap-3" dataId="chart-dashboard-status">
        <span className="text-zen-body_md font-zen-semibold zen-object-primary">Việc theo trạng thái</span>
        <BarChart title="Việc theo trạng thái" data={STATUS} xKey="s" config={{ n: { label: 'Số việc' } }} orientation="horizontal" labels size="sm" tableToggle={false} dataId="chart-dashboard-bar" />
      </Card>
      <Card className="flex @2xl:col-span-2 flex-col gap-3" dataId="chart-dashboard-qc">
        <span className="text-zen-body_md font-zen-semibold zen-object-primary">QC đã đóng</span>
        <AreaChart title="Ghi chú QC đã đóng theo tuần" data={QC} xKey="w" config={{ closed: { label: 'Đã đóng' } }} size="sm" tickFormat={formatChartCompact} tableToggle={false} dataId="chart-dashboard-area" />
      </Card>
      <Card className="flex @2xl:col-span-2 flex-col gap-3" dataId="chart-dashboard-goal">
        <span className="text-zen-body_md font-zen-semibold zen-object-primary">Mục tiêu</span>
        <RadialChart title="Mục tiêu phase" data={[{ k: 'p', v: 68 }]} nameKey="k" valueKey="v" config={{ p: { label: 'Tiến độ' } }} size="sm" tableToggle={false} dataId="chart-dashboard-radial" />
      </Card>
    </div>
    </div>
  );
}
