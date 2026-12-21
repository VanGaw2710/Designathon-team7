'use client';

import { useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { DateInput, DateRangeInput, formatDateVN } from '@zen/foundation/date-input/DateInput';

/** Hạn chót: gõ "15122026" → tự thành 15/12/2026 · gõ 31/02 → "Ngày không có thật" */
export function Demo() {
  const [d, setD] = useState<Date | null>(null);
  return (
    <div className="flex w-80 flex-col gap-3" data-id="date-input-demo">
      <DateInput label="Hạn chót" value={d} onChange={setD} required helpText="Gõ số, dấu / tự chèn" dataId="date-input-demo-field" />
      <div className="flex items-center gap-3">
        <Button size="sm" level="tertiary" onClick={() => setD(new Date())} dataId="date-input-demo-today">
          Hôm nay
        </Button>
        <span className="text-zen-body_sm zen-object-tertiary" data-id="date-input-demo-value">
          value: {d ? formatDateVN(d) : 'null'}
        </span>
      </div>
    </div>
  );
}

/** Size · min / max · lỗi nghiệp vụ · read-only · disabled */
export function States() {
  const [a, setA] = useState<Date | null>(null);
  const year = new Date().getFullYear();
  return (
    <div className="grid w-[36rem] grid-cols-2 gap-x-6 gap-y-5" data-id="date-input-states">
      <DateInput label="Size sm" size="sm" value={a} onChange={setA} />
      <DateInput label="Size lg" size="lg" value={a} onChange={setA} />
      <DateInput label={`Trong năm ${year}`} value={null} onChange={() => {}} min={new Date(year, 0, 1)} max={new Date(year, 11, 31)} helpText={`01/01/${year} – 31/12/${year}`} />
      <DateInput label="Lỗi từ ngoài" value={new Date(year, 0, 1)} onChange={() => {}} error="Trùng ngày nghỉ lễ" />
      <DateInput label="Read-only" value={new Date(year, 5, 1)} onChange={() => {}} readOnly />
      <DateInput label="Disabled" value={null} onChange={() => {}} disabled />
    </div>
  );
}

/** Khoảng ngày: Đến ngày trước Từ ngày → báo lỗi ở ô Đến ngày */
export function Range() {
  const [r, setR] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  return (
    <div className="w-[28rem]" data-id="date-input-range">
      <DateRangeInput label="Thời gian sprint" start={r.start} end={r.end} onChange={setR} required dataId="date-input-range-field" />
    </div>
  );
}
