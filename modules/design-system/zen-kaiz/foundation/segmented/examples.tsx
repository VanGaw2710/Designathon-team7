'use client';

import { useState } from 'react';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { IconGrid01Line, IconMenu01Line, IconBarChart01Line } from '@zen/foundation/icon/icons';

// DỰNG: doanh số mẫu
const DATA: Record<string, { value: string; delta: string }> = {
  day: { value: '128.400.000đ', delta: '+4,2% so với hôm qua' },
  week: { value: '912.000.000đ', delta: '+11,8% so với tuần trước' },
  month: { value: '3,85 tỷđ', delta: '-2,1% so với tháng trước' },
};

export function Demo() {
  const [range, setRange] = useState('week');
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-zen-2xl border zen-border-neutral_pale p-4" data-id="report-sales">
      <Segmented block aria-label="Khoảng thời gian" value={range} onChange={setRange} options={[{ value: 'day', label: 'Ngày' }, { value: 'week', label: 'Tuần' }, { value: 'month', label: 'Tháng' }]} dataId="report-sales-range" />
      <div key={range} className="animate-zen-slide-up">
        <p className="text-zen-body_sm zen-object-tertiary">Doanh số</p>
        <p className="text-zen-heading_3 font-zen-semibold tabular-nums">{DATA[range].value}</p>
        <p className="text-zen-body_sm zen-object-secondary">{DATA[range].delta}</p>
      </div>
    </div>
  );
}

export function Levels() {
  const [a, setA] = useState('all');
  const [b, setB] = useState('all');
  const opts = [{ value: 'all', label: 'Tất cả' }, { value: 'new', label: 'Mới' }, { value: 'sale', label: 'Giảm giá' }];
  return (
    <div className="flex flex-col items-center gap-4">
      <Segmented level="secondary" aria-label="Secondary" value={a} onChange={setA} options={opts} />
      <Segmented level="primary" aria-label="Primary" value={b} onChange={setB} options={opts} />
    </div>
  );
}

export function Sizes() {
  const [v, setV] = useState('grid');
  const [s, setS] = useState('chart');
  return (
    <div className="flex flex-col items-center gap-4">
      <Segmented size="md" aria-label="Kiểu xem" value={v} onChange={setV} options={[{ value: 'grid', label: 'Lưới', icon: IconGrid01Line }, { value: 'list', label: 'Danh sách', icon: IconMenu01Line }]} />
      <Segmented size="sm" aria-label="Kiểu xem nhỏ" value={v} onChange={setV} options={[{ value: 'grid', label: 'Lưới' }, { value: 'list', label: 'Danh sách' }]} />
      <Segmented size="sm" aria-label="Chỉ icon" value={s} onChange={setS} options={[{ value: 'chart', icon: IconBarChart01Line }, { value: 'grid', icon: IconGrid01Line }, { value: 'list', icon: IconMenu01Line }]} />
    </div>
  );
}
