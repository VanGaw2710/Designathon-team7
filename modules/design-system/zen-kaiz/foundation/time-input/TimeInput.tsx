'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconClockLine } from '@zen/foundation/icon/icons';
import { Field, fieldShell, FIELD_SIZE, type InputSize } from '@zen/foundation/input/Input';

const p2 = (n: number) => String(n).padStart(2, '0');

/** "HH:mm" (24h) → phút trong ngày */
const toMin = (v: string) => {
  const [h, m] = v.split(':').map(Number);
  return h * 60 + m;
};
const fromMin = (m: number) => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;

/** Hiển thị theo hour cycle: 24h giữ nguyên · 12h → giờ 1–12 + kỳ SA / CH */
function display(v: string | null, cycle: 12 | 24) {
  if (!v) return { text: '', pm: false };
  const [h, m] = v.split(':').map(Number);
  if (cycle === 24) return { text: `${p2(h)}:${p2(m)}`, pm: h >= 12 };
  return { text: `${p2(h % 12 || 12)}:${p2(m)}`, pm: h >= 12 };
}

function mask(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
}

export type TimeInputProps = {
  /** Luôn lưu 24h "HH:mm" (vd "14:30") — kể cả khi hiển thị 12h */
  value: string | null;
  onChange: (value: string | null) => void;
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  /** 24 (mặc định, chuẩn VN) · 12 = giờ 1–12 + nút SA / CH */
  hourCycle?: 12 | 24;
  /** Bước phút khi bấm ↑ ↓ trên phần phút (vd 15) */
  step?: number;
  /** Giờ sớm / muộn nhất "HH:mm" */
  min?: string;
  max?: string;
  size?: InputSize;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  className?: string;
  dataId?: string;
};

/**
 * TimeInput — gõ giờ:phút, tự chèn ":", kiểm giờ ≤ 23 / 12, phút ≤ 59, min / max.
 * ↑ ↓ đổi phần đang đặt con trỏ: trước dấu ":" = giờ (±1), sau = phút (±step); Shift + ↑ ↓ = ±10 phần đó.
 * Giá trị luôn là "HH:mm" 24h để lưu / so sánh — hourCycle chỉ đổi cách hiện.
 */
export function TimeInput({ value, onChange, label, helpText, error, hourCycle = 24, step = 1, min, max, size = 'md', required, disabled, readOnly, id, className, dataId = 'time-input' }: TimeInputProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const s = FIELD_SIZE[size];
  const ref = useRef<HTMLInputElement>(null);
  const shownNow = display(value, hourCycle);
  const [text, setText] = useState(shownNow.text);
  const [pm, setPm] = useState(shownNow.pm);
  const [own, setOwn] = useState<string>();

  useEffect(() => {
    const d = display(value, hourCycle);
    // Chỉ chạy khi value đổi (do ô tự commit hoặc từ ngoài) — lúc đang gõ dở value chưa đổi nên không đè chữ
    setText(d.text);
    setPm(d.pm);
    setOwn(undefined);
  }, [value, hourCycle]);

  /** text đang hiện + kỳ → "HH:mm" 24h hoặc lỗi */
  const commit = (t: string, isPm: boolean, final: boolean) => {
    const d = t.replace(/\D/g, '');
    if (!d) {
      setOwn(undefined);
      if (value !== null) onChange(null);
      return;
    }
    if (d.length < 4) {
      if (final) setOwn('Nhập đủ giờ và phút (hh:mm)');
      return;
    }
    let h = +d.slice(0, 2);
    const m = +d.slice(2);
    if (hourCycle === 12 ? h < 1 || h > 12 : h > 23) return setOwn(hourCycle === 12 ? 'Giờ từ 1 tới 12' : 'Giờ từ 0 tới 23');
    if (m > 59) return setOwn('Phút từ 0 tới 59');
    if (hourCycle === 12) h = (h % 12) + (isPm ? 12 : 0);
    const v = `${p2(h)}:${p2(m)}`;
    if (min && toMin(v) < toMin(min)) return setOwn(`Sớm nhất ${min}`);
    if (max && toMin(v) > toMin(max)) return setOwn(`Muộn nhất ${max}`);
    setOwn(undefined);
    if (v !== value) onChange(v);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const dir = e.key === 'ArrowUp' ? 1 : -1;
    const caret = e.currentTarget.selectionStart ?? 0;
    const onHour = caret <= 2;
    const base = value ?? '00:00';
    const delta = onHour ? 60 * (e.shiftKey ? 10 : 1) : step * (e.shiftKey ? 10 : 1);
    const next = fromMin((((toMin(base) + dir * delta) % 1440) + 1440) % 1440);
    setOwn(undefined);
    onChange(next);
    const d = display(next, hourCycle);
    setText(d.text);
    setPm(d.pm);
    requestAnimationFrame(() => ref.current?.setSelectionRange(onHour ? 0 : 3, onHour ? 2 : 5));
  };

  const shown = error ?? own;
  return (
    <Field label={label} required={required} helpText={helpText} error={shown} htmlFor={inputId} className={className} dataId={dataId} dataDs="TimeInput">
      <div className={cn(fieldShell({ error: !!shown, readOnly, disabled }), s.box)}>
        <input
          ref={ref}
          id={inputId}
          inputMode="numeric"
          autoComplete="off"
          placeholder="hh:mm"
          maxLength={5}
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={!!shown || undefined}
          aria-describedby={hourCycle === 12 ? `${inputId}-period` : undefined}
          onChange={(e) => {
            const t = mask(e.target.value);
            setText(t);
            if (t.replace(/\D/g, '').length === 4) commit(t, pm, false);
            else setOwn(undefined);
          }}
          onBlur={() => commit(text, pm, true)}
          onKeyDown={readOnly || disabled ? undefined : onKey}
          data-id={`${dataId}-input`}
          className={cn(
            'min-w-0 flex-1 bg-transparent zen-object-primary tabular-nums caret-(color:--zen-object-color-brand-primary_subtle) outline-none placeholder:zen-object-placeholder disabled:cursor-not-allowed disabled:zen-object-disabled',
            s.text,
          )}
        />
        {hourCycle === 12 && (
          <span id={`${inputId}-period`} role="group" aria-label="Buổi" className="flex shrink-0 rounded-zen-sm zen-bg-neutral_subtle p-0.5" data-id={`${dataId}-period`}>
            {(['SA', 'CH'] as const).map((k) => {
              const on = (k === 'CH') === pm;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={disabled || readOnly}
                  aria-pressed={on}
                  aria-label={k === 'SA' ? 'Sáng (SA)' : 'Chiều (CH)'}
                  onClick={() => {
                    setPm(k === 'CH');
                    commit(text, k === 'CH', false);
                  }}
                  className={cn(
                    'rounded-zen-xs px-1.5 text-zen-body_sm font-zen-medium transition-colors duration-(--transition-duration-zen-fast)',
                    on ? 'zen-bg-layer-2 zen-object-primary shadow-zen-action' : 'zen-object-tertiary hover:zen-object-primary',
                  )}
                >
                  {k}
                </button>
              );
            })}
          </span>
        )}
        <Icon glyph={IconClockLine} size={s.icon} className="shrink-0 zen-object-tertiary" />
      </div>
    </Field>
  );
}
