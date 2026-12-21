'use client';

import { useState } from 'react';
import { NumberStepper } from '@zen/foundation/number-stepper/NumberStepper';
import { RangeSlider } from '@zen/foundation/range-slider/RangeSlider';

const vnd = (v: number) => `${v.toLocaleString('vi-VN')}đ`;

export function Demo() {
  const [people, setPeople] = useState(2);
  const [radius, setRadius] = useState(5);
  const [budget, setBudget] = useState<[number, number]>([200000, 1500000]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 rounded-zen-lg zen-bg-layer-2 p-4 pt-8">
      <div className="flex items-center justify-between gap-3">
        <span className="text-zen-body_md font-zen-medium zen-object-primary">Số người</span>
        <NumberStepper value={people} onChange={setPeople} min={1} max={10} unit="người" label="Số người" dataId="ns-people" />
      </div>
      <RangeSlider label="Bán kính" value={radius} onChange={setRadius} min={1} max={20} formatValue={(v) => `${v} km`} dataId="rs-radius" />
      <RangeSlider label="Ngân sách" value={budget} onChange={setBudget} min={0} max={3000000} step={50000} formatValue={vnd} dataId="rs-budget" />
    </div>
  );
}

export function Sizes() {
  const [a, setA] = useState(12);
  const [b, setB] = useState(1);
  const [c, setC] = useState(40);
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 pt-8">
      <div className="flex flex-wrap items-center gap-3">
        <NumberStepper value={a} onChange={setA} step={6} max={48} unit="hộp" dataId="ns-md" />
        <NumberStepper size="sm" value={b} onChange={setB} min={1} max={5} dataId="ns-sm" />
        <NumberStepper value={3} onChange={() => {}} disabled dataId="ns-disabled" />
      </div>
      <RangeSlider label="Mức pin tối thiểu" value={c} onChange={setC} step={10} showTicks formatValue={(v) => `${v}%`} dataId="rs-ticks" />
      <RangeSlider label="Đã khoá" value={60} onChange={() => {}} disabled formatValue={(v) => `${v}%`} dataId="rs-disabled" />
    </div>
  );
}

/** Slider ma trận: đơn / kép × có vạch nhãn × khoảng cách tối thiểu × onChangeEnd (chỉ báo khi thả) */
export function Slider() {
  const [zoom, setZoom] = useState(100);
  const [range, setRange] = useState<[number, number]>([20, 60]);
  const [hours, setHours] = useState<[number, number]>([9, 17]);
  const [committed, setCommitted] = useState<[number, number]>([9, 17]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-8 pt-8" data-id="rs-matrix">
      <RangeSlider
        label="Thu phóng"
        value={zoom}
        onChange={setZoom}
        min={25}
        max={200}
        step={25}
        formatValue={(v) => `${v}%`}
        marks={[{ value: 25, label: '25%' }, { value: 100, label: '100%' }, { value: 200, label: '200%' }]}
        dataId="rs-marks"
      />
      <RangeSlider label="Tiến độ (khoảng)" value={range} onChange={setRange} step={5} minDistance={10} formatValue={(v) => `${v}%`} dataId="rs-min-distance" />
      <div className="flex flex-col gap-2">
        <RangeSlider
          label="Giờ làm việc"
          value={hours}
          onChange={setHours}
          onChangeEnd={setCommitted}
          min={0}
          max={24}
          minDistance={1}
          formatValue={(v) => `${v}h`}
          marks={[0, 6, 12, 18, 24].map((h) => ({ value: h, label: `${h}h` }))}
          dataId="rs-change-end"
        />
        <span className="text-zen-body_sm zen-object-tertiary" data-id="rs-change-end-log">
          onChangeEnd: {committed[0]}h – {committed[1]}h
        </span>
      </div>
    </div>
  );
}
