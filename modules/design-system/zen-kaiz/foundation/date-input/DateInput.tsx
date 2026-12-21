'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCalendarLine } from '@zen/foundation/icon/icons';
import { Field, fieldShell, FIELD_SIZE, type InputSize } from '@zen/foundation/input/Input';

/** Date → "dd/mm/yyyy" */
export function formatDateVN(d: Date | null | undefined) {
  if (!d) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Chuỗi số → "dd/mm/yyyy" đang gõ dở (tự chèn "/") */
function mask(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
}

type Parsed = { date: Date | null; error?: string };

/** "dd/mm/yyyy" → Date; ngày không có thật (31/02) = lỗi */
function parse(text: string, min?: Date, max?: Date): Parsed {
  const digits = text.replace(/\D/g, '');
  if (!digits) return { date: null };
  if (digits.length < 8) return { date: null, error: 'Nhập đủ ngày/tháng/năm (dd/mm/yyyy)' };
  const day = +digits.slice(0, 2);
  const month = +digits.slice(2, 4);
  const year = +digits.slice(4);
  const date = new Date(year, month - 1, day);
  if (month < 1 || month > 12 || date.getDate() !== day || date.getMonth() !== month - 1 || year < 1900) return { date: null, error: 'Ngày không có thật' };
  const strip = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  if (min && strip(date) < strip(min)) return { date: null, error: `Chọn từ ngày ${formatDateVN(min)}` };
  if (max && strip(date) > strip(max)) return { date: null, error: `Chọn tới ngày ${formatDateVN(max)}` };
  return { date };
}

export type DateInputProps = {
  value: Date | null;
  /** Gọi khi gõ đủ 1 ngày hợp lệ, hoặc xoá trắng (null). Ngày sai không gọi — ô tự báo lỗi */
  onChange: (date: Date | null) => void;
  label?: ReactNode;
  helpText?: ReactNode;
  /** Lỗi từ ngoài (nghiệp vụ) — đè lỗi định dạng của ô */
  error?: ReactNode;
  min?: Date;
  max?: Date;
  size?: InputSize;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  className?: string;
  dataId?: string;
  /** Tên DS ghi lên gốc — DateRangeInput truyền tên nó */
  dataDs?: string;
};

/**
 * DateInput — gõ tay ngày dd/mm/yyyy: chỉ nhận số, tự chèn "/", kiểm ngày có thật + min / max khi đủ 8 số hoặc khi rời ô.
 * Nhanh hơn mở lịch khi người dùng đã biết ngày (ngày sinh, hạn chót). Chọn bằng lịch / xem lịch → DatePicker.
 */
export function DateInput({ value, onChange, label, helpText, error, min, max, size = 'md', required, disabled, readOnly, id, className, dataId = 'date-input', dataDs }: DateInputProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const s = FIELD_SIZE[size];
  const [text, setText] = useState(formatDateVN(value));
  const [own, setOwn] = useState<string>();

  // Giá trị đổi từ ngoài (nút "Hôm nay", reset form) → hiện lại
  useEffect(() => {
    setText((t) => (parse(t).date?.getTime() === value?.getTime() ? t : formatDateVN(value)));
    if (value) setOwn(undefined);
  }, [value]);

  const check = (t: string, final: boolean) => {
    const r = parse(t, min, max);
    const complete = t.replace(/\D/g, '').length === 8;
    if (!r.error) {
      setOwn(undefined);
      if (r.date?.getTime() !== value?.getTime()) onChange(r.date);
    } else if (complete || final) {
      setOwn(r.error);
    } else setOwn(undefined);
  };

  const shown = error ?? own;
  return (
    <Field label={label} required={required} helpText={helpText} error={shown} htmlFor={inputId} className={className} dataId={dataId} dataDs={dataDs ?? 'DateInput'}>
      <div className={cn(fieldShell({ error: !!shown, readOnly, disabled }), s.box)}>
        <input
          id={inputId}
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/yyyy"
          maxLength={10}
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={!!shown || undefined}
          onChange={(e) => {
            const t = mask(e.target.value);
            setText(t);
            check(t, false);
          }}
          onBlur={() => check(text, true)}
          data-id={`${dataId}-input`}
          className={cn(
            'min-w-0 flex-1 bg-transparent zen-object-primary tabular-nums caret-(color:--zen-object-color-brand-primary_subtle) outline-none placeholder:zen-object-placeholder disabled:cursor-not-allowed disabled:zen-object-disabled',
            s.text,
          )}
        />
        <Icon glyph={IconCalendarLine} size={s.icon} className="shrink-0 zen-object-tertiary" />
      </div>
    </Field>
  );
}

export type DateRangeInputProps = {
  start: Date | null;
  end: Date | null;
  onChange: (range: { start: Date | null; end: Date | null }) => void;
  /** Tên nhóm (legend) — vd "Thời gian sprint" */
  label: ReactNode;
  startLabel?: ReactNode;
  endLabel?: ReactNode;
  min?: Date;
  max?: Date;
  size?: InputSize;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/**
 * DateRangeInput — 2 ô DateInput "Từ ngày – Đến ngày" trong 1 fieldset. Ngày kết thúc không được trước ngày bắt đầu
 * (ô "Đến ngày" lấy min = ngày bắt đầu, báo lỗi ngay ô đó).
 */
export function DateRangeInput({ start, end, onChange, label, startLabel = 'Từ ngày', endLabel = 'Đến ngày', min, max, size, required, disabled, className, dataId = 'date-range-input' }: DateRangeInputProps) {
  const endBeforeStart = !!(start && end && end < start);
  return (
    <fieldset disabled={disabled} data-ds="DateRangeInput" data-id={dataId} className={cn('flex min-w-0 flex-col gap-2', className)}>
      <legend className="float-left mb-2 w-full text-zen-body_md font-zen-medium zen-object-primary">{label}</legend>
      <div className="clear-both flex flex-wrap items-start gap-3 [&>*]:min-w-36 [&>*]:flex-1">
        <DateInput value={start} onChange={(d) => onChange({ start: d, end })} label={startLabel} min={min} max={end ?? max} size={size} required={required} dataId={`${dataId}-start`} dataDs="DateInput" />
        <DateInput
          value={end}
          onChange={(d) => onChange({ start, end: d })}
          label={endLabel}
          min={start ?? min}
          max={max}
          size={size}
          required={required}
          error={endBeforeStart ? 'Ngày kết thúc trước ngày bắt đầu' : undefined}
          dataId={`${dataId}-end`}
          dataDs="DateInput"
        />
      </div>
    </fieldset>
  );
}
