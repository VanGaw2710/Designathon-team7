'use client';

import { useState } from 'react';
import { TimeInput } from '@zen/foundation/time-input/TimeInput';

/** Giờ họp: gõ "0930" → 09:30 · đặt con trỏ ở phút rồi ↑ ↓ đổi 15 phút */
export function Demo() {
  const [t, setT] = useState<string | null>('09:30');
  return (
    <div className="flex w-64 flex-col gap-3" data-id="time-input-demo">
      <TimeInput label="Giờ họp" value={t} onChange={setT} step={15} helpText="↑ ↓ đổi giờ hoặc phút (15 phút)" dataId="time-input-demo-field" />
      <span className="text-zen-body_sm zen-object-tertiary" data-id="time-input-demo-value">
        value: {t ?? 'null'}
      </span>
    </div>
  );
}

/** 24h / 12h (SA · CH) — cùng 1 value "HH:mm" */
export function HourCycle() {
  const [t, setT] = useState<string | null>('14:30');
  return (
    <div className="flex w-[30rem] gap-6" data-id="time-input-cycle">
      <TimeInput label="24 giờ" value={t} onChange={setT} className="flex-1" dataId="time-input-cycle-24" />
      <TimeInput label="12 giờ" value={t} onChange={setT} hourCycle={12} className="flex-1" dataId="time-input-cycle-12" />
    </div>
  );
}

/** min / max · lỗi · disabled */
export function States() {
  const [t, setT] = useState<string | null>(null);
  return (
    <div className="grid w-[30rem] grid-cols-2 gap-x-6 gap-y-5" data-id="time-input-states">
      <TimeInput label="Giờ làm việc" value={t} onChange={setT} min="08:00" max="17:30" helpText="08:00 – 17:30" />
      <TimeInput label="Size sm" size="sm" value={t} onChange={setT} />
      <TimeInput label="Lỗi từ ngoài" value="12:00" onChange={() => {}} error="Trùng giờ nghỉ trưa" />
      <TimeInput label="Disabled" value="09:00" onChange={() => {}} disabled />
    </div>
  );
}
