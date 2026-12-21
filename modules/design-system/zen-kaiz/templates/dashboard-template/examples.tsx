'use client';

import { useState } from 'react';
import { DashboardTemplate } from '@zen/templates/dashboard-template/DashboardTemplate';
import { Grid } from '@zen/recipes/structure/layout-grid/LayoutGrid';
import { Card } from '@zen/recipes/structure/card/Card';
import { List } from '@zen/recipes/structure/list/List';
import { MetricCard } from '@zen/recipes/ui/metric-card/MetricCard';
import { LineChart } from '@zen/recipes/ui/line-chart/LineChart';
import { BarChart } from '@zen/recipes/ui/bar-chart/BarChart';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import type { ChartConfig } from '@zen/foundation/chart/Chart';
import { IconCheckCircleLine, IconDataflow01Line, IconFileDocLine, IconMessageChatCircleLine, IconPlusLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock: tiến độ 1 dự án */
const WEEKS = [
  { week: 'T1', done: 12 },
  { week: 'T2', done: 18 },
  { week: 'T3', done: 15 },
  { week: 'T4', done: 22 },
  { week: 'T5', done: 26 },
  { week: 'T6', done: 31 },
];
const MODULES = [
  { module: 'Prototype', screens: 24 },
  { module: 'DS', screens: 18 },
  { module: 'Research', screens: 9 },
  { module: 'Tài liệu', screens: 12 },
];
const ACTIVITY = [
  { id: 'a1', title: 'Cập nhật PRD Thu cũ', subtitle: '10 phút trước' },
  { id: 'a2', title: '3 ghi chú QC mới ở luồng Mua hàng', subtitle: '1 giờ trước' },
  { id: 'a3', title: 'Thêm màn Giỏ hàng', subtitle: 'Hôm qua' },
];

/** Bảng tổng quan dự án: bộ lọc kỳ · 4 chỉ số · 2 biểu đồ · cột hoạt động gần đây (khung hẹp thì xuống dưới) */
export function Demo() {
  const [range, setRange] = useState('6w');
  return (
    <div className="w-[64rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale" data-id="dashboard-template-demo">
      <DashboardTemplate
        className="h-160"
        title="Tổng quan dự án"
        actions={[{ id: 'new', label: 'Thêm việc', icon: IconPlusLine, onSelect: () => {}, primary: true }]}
        description="Cập nhật 14/12/2026"
        filters={<Segmented size="sm" value={range} onChange={setRange} options={[{ value: '4w', label: '4 tuần' }, { value: '6w', label: '6 tuần' }, { value: 'q', label: 'Quý' }]} />}
        metrics={[
          <MetricCard key="s" label="Màn đã dựng" value={63} icon={IconDataflow01Line} tone="info" delta={{ value: '+8', trend: 'up' }} sparkline={[40, 44, 47, 52, 55, 63]} dataId="dashboard-template-demo-m-screens" />,
          <MetricCard key="d" label="Tài liệu" value={12} icon={IconFileDocLine} tone="positive" delta={{ value: '+2', trend: 'up' }} dataId="dashboard-template-demo-m-docs" />,
          <MetricCard key="q" label="Ghi chú QC mở" value={7} icon={IconMessageChatCircleLine} tone="warning" delta={{ value: '+3', trend: 'up', positiveIsGood: false }} dataId="dashboard-template-demo-m-qc" />,
          <MetricCard key="p" label="Tiến độ" value={68} unit="%" icon={IconCheckCircleLine} progress={68} tone="accent" dataId="dashboard-template-demo-m-progress" />,
        ]}
        aside={
          <Card dataId="dashboard-template-demo-activity">
            <div className="flex flex-col gap-2">
              <div className="text-zen-subheading zen-object-primary">Hoạt động gần đây</div>
              <List label="Hoạt động" items={ACTIVITY} dataId="dashboard-template-demo-activity-list" />
            </div>
          </Card>
        }
        dataId="dashboard-template-demo-page"
      >
        <Grid columns={2} gap="md" dataId="dashboard-template-demo-charts">
          <Card dataId="dashboard-template-demo-c1"><LineChart title="Việc hoàn thành" data={WEEKS} xKey="week" config={{ done: { label: 'Hoàn thành' } } satisfies ChartConfig} dataId="dashboard-template-demo-line" /></Card>
          <Card dataId="dashboard-template-demo-c2"><BarChart title="Màn theo mảng" data={MODULES} xKey="module" config={{ screens: { label: 'Số màn' } } satisfies ChartConfig} dataId="dashboard-template-demo-bar" /></Card>
        </Grid>
      </DashboardTemplate>
    </div>
  );
}
