'use client';

import { RadialChart } from '@zen/recipes/ui/radial-chart/RadialChart';

/* DỰNG — dữ liệu mock */
/** 1 vòng tiến độ — số % ở giữa */
export function Demo() {
  return (
    <div className="w-[20rem] max-w-full" data-id="radial-chart-demo-wrap">
      <RadialChart title="Tiến độ phase Z5" data={[{ k: 'done', v: 68 }]} nameKey="k" valueKey="v" config={{ done: { label: 'Hoàn thành' } }} centerLabel="hoàn thành" size="sm" dataId="radial-chart-demo" />
    </div>
  );
}

/** Nhiều vòng đồng tâm — tiến độ từng module (ngoài → trong) */
export function Multi() {
  return (
    <div className="w-[20rem] max-w-full" data-id="radial-chart-multi-wrap">
      <RadialChart
        title="Tiến độ theo module"
        data={[
          { k: 'proto', v: 82 },
          { k: 'ds', v: 64 },
          { k: 'research', v: 40 },
        ]}
        nameKey="k"
        valueKey="v"
        config={{ proto: { label: 'Prototype' }, ds: { label: 'Design System' }, research: { label: 'Research' } }}
        centerLabel="Prototype"
        dataId="radial-chart-multi"
      />
    </div>
  );
}

/** Nửa vòng (gauge) — giá trị trên mức đầy khác 100 */
export function Half() {
  return (
    <div className="w-[20rem] max-w-full" data-id="radial-chart-half-wrap">
      <RadialChart title="Ghi chú QC đã đóng" data={[{ k: 'closed', v: 46 }]} nameKey="k" valueKey="v" max={60} shape="half" centerValue="46 / 60" centerLabel="ghi chú đã đóng" config={{ closed: { label: 'Đã đóng' } }} size="sm" dataId="radial-chart-half" />
    </div>
  );
}
