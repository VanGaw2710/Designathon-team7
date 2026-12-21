'use client';

import { useState } from 'react';
import { DatePicker, type DateRange } from '@zen/recipes/ui/date-picker/DatePicker';

/* DỰNG — ngày neo cố định cho demo (không dùng new Date() để SSR khớp client) */
const BASE = new Date(2026, 10, 14);
const plus = (n: number) => new Date(2026, 10, 14 + n);

export function Demo() {
  const [date, setDate] = useState<Date | null>(BASE);
  const [time, setTime] = useState('09:00');
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <DatePicker
        value={date}
        onChange={setDate}
        startDate={BASE}
        minDate={BASE}
        quickPresets={[
          { label: 'Hôm nay', date: BASE },
          { label: 'Ngày mai', date: plus(1) },
          { label: '+7 ngày', date: plus(7) },
        ]}
        highlightDates={[{ date: plus(2) }, { date: plus(5), status: 'warning' }]}
        showTimeSlots
        timeSlots={['08:00', '09:00', '14:00', '16:30', '19:00']}
        selectedTime={time}
        onTimeChange={setTime}
        dataId="dp-demo"
      />
      {date && (
        <p key={`${date.getTime()}-${time}`} className="animate-zen-fade-in text-zen-body_sm zen-object-tertiary" data-id="dp-demo-result">
          Lịch hẹn: <span className="font-zen-medium zen-object-primary">{time} · {date.getDate()}/{date.getMonth() + 1}/{date.getFullYear()}</span>
        </p>
      )}
    </div>
  );
}

export function Calendar() {
  const [date, setDate] = useState<Date | null>(plus(3));
  return (
    <div className="w-full max-w-sm rounded-zen-lg zen-bg-layer-2 p-4">
      <DatePicker
        mode="calendar"
        value={date}
        onChange={setDate}
        minDate={BASE}
        maxDate={plus(60)}
        highlightDates={[{ date: plus(5), status: 'warning' }, { date: plus(9), status: 'negative' }, { date: plus(20) }]}
        dataId="dp-calendar"
      />
    </div>
  );
}

/** Khoảng ngày cho báo cáo: bấm ngày đầu → rê chuột xem trước → bấm ngày cuối. Chủ nhật bị khoá, có chọn nhanh + nút Xoá */
export function Range() {
  const [range, setRange] = useState<DateRange>({ start: plus(2), end: plus(8) });
  return (
    <div className="w-full max-w-sm rounded-zen-lg zen-bg-layer-2 p-4" data-id="dp-range-wrap">
      <DatePicker
        mode="calendar"
        selection="range"
        range={range}
        onRangeChange={setRange}
        startDate={BASE}
        minDate={plus(-60)}
        maxDate={plus(60)}
        isDateDisabled={(d) => d.getDay() === 0}
        rangePresets={[
          { label: '7 ngày tới', start: BASE, end: plus(6) },
          { label: '30 ngày tới', start: BASE, end: plus(29) },
        ]}
        onClear={() => setRange({ start: null, end: null })}
        dataId="dp-range"
      />
    </div>
  );
}
