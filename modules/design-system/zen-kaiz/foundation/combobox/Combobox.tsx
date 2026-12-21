'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { IconCheckLine, IconChevronDownLine, IconXCircleSolid } from '@zen/foundation/icon/icons';
import { Field, fieldShell, FIELD_SIZE, type InputSize, type SelectOption } from '@zen/foundation/input/Input';
import { Tag } from '@zen/foundation/tag/Tag';
import { Spinner } from '@zen/foundation/spinner/Spinner';

export type ComboboxOption = SelectOption;

type ComboboxBase = {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: InputSize;
  options: ComboboxOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  leadingIcon?: IconGlyph;
  /** Đang tải danh sách (gọi API theo từ khoá) — hiện Spinner trong danh sách */
  loading?: boolean;
  /** Chữ khi lọc không ra kết quả */
  emptyText?: ReactNode;
  /** Báo từ khoá ra ngoài để tự lọc / gọi API. Có prop này thì Combobox KHÔNG tự lọc options */
  onQueryChange?: (query: string) => void;
  className?: string;
  dataId?: string;
};
export type ComboboxProps =
  | (ComboboxBase & { multiple?: false; value?: string; onChange?: (value: string | undefined) => void })
  | (ComboboxBase & { multiple: true; value?: string[]; onChange?: (value: string[]) => void });

/** So khớp không dấu: "ha noi" khớp "Hà Nội", "d" khớp "đ" */
export const foldVi = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/**
 * Combobox — ô gõ để lọc + chọn từ danh sách dài (tỉnh, người, tag). Danh sách ngắn (≤ 7) không cần gõ → SelectField.
 * Chọn 1 hoặc nhiều (multiple → Tag trong ô, Backspace xoá tag cuối). Lọc không dấu · loading · rỗng.
 * Bàn phím: gõ / ↓ mở · ↑↓ di chuyển · Enter chọn · Esc đóng (lần 2 xoá từ khoá).
 * Animation: như SelectField — danh sách scale-in, chevron xoay, dấu check pop, tag pop / co khi xoá.
 * Gốc = Field (data-ds="Combobox" qua prop dataDs).
 */
export function Combobox(props: ComboboxProps) {
  const {
    label,
    helpText,
    error,
    size = 'md',
    options,
    placeholder = 'Gõ để tìm…',
    disabled,
    required,
    leadingIcon,
    loading,
    emptyText = 'Không có kết quả',
    onQueryChange,
    className,
    dataId = 'combobox',
  } = props;
  const id = useId();
  const s = FIELD_SIZE[size];
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const selected: string[] = props.multiple ? (props.value ?? []) : props.value != null ? [props.value] : [];
  const single = props.multiple ? undefined : options.find((o) => o.value === props.value);

  const shown = useMemo(() => {
    if (onQueryChange || !query.trim()) return options;
    const q = foldVi(query.trim());
    /* Khớp tên xếp trước, chỉ khớp mô tả xếp sau — "duc" ra "Đức Lê" trước "Product Owner" */
    const byLabel = options.filter((o) => foldVi(o.label).includes(q));
    return [...byLabel, ...options.filter((o) => !byLabel.includes(o) && foldVi(o.description ?? '').includes(q))];
  }, [options, query, onQueryChange]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      setOpen(false);
      setQuery('');
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => setActive(Math.max(0, shown.findIndex((o) => !o.disabled))), [shown]);

  const changeQuery = (q: string) => {
    setQuery(q);
    setOpen(true);
    onQueryChange?.(q);
  };
  const pick = (o: ComboboxOption | undefined) => {
    if (!o || o.disabled) return;
    if (props.multiple) {
      props.onChange?.(selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
      changeQuery('');
      inputRef.current?.focus();
      return;
    }
    props.onChange?.(o.value);
    setQuery('');
    setOpen(false);
  };
  const remove = (v: string) => props.multiple && props.onChange?.(selected.filter((x) => x !== v));
  const step = (d: number) =>
    setActive((a) => {
      for (let k = 1; k <= shown.length; k++) {
        const n = a + d * k;
        if (n < 0 || n >= shown.length) return a;
        if (!shown[n].disabled) return n;
      }
      return a;
    });

  const inputValue = open || props.multiple ? query : (single?.label ?? '');

  return (
    <Field label={label} required={required} helpText={helpText} error={error} htmlFor={id} className={className} dataId={dataId} dataDs="Combobox">
      <div ref={wrapRef} className="relative">
        <div
          onClick={() => !disabled && inputRef.current?.focus()}
          className={cn(
            fieldShell({ error: !!error, disabled }),
            s.box,
            props.multiple && selected.length > 0 && 'h-auto min-h-(--size-zen-input_md) flex-wrap py-1',
          )}
        >
          {leadingIcon && <Icon glyph={leadingIcon} size={s.icon} className="zen-object-tertiary" />}
          {props.multiple &&
            selected.map((v) => {
              const o = options.find((x) => x.value === v);
              return (
                <Tag key={v} size="sm" disabled={disabled} onRemove={disabled ? undefined : () => remove(v)} dataId={`${dataId}-tag-${v}`}>
                  {o?.label ?? v}
                </Tag>
              );
            })}
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={open && shown[active] ? `${id}-opt-${active}` : undefined}
            aria-invalid={!!error || undefined}
            autoComplete="off"
            disabled={disabled}
            value={inputValue}
            placeholder={props.multiple && selected.length ? '' : single?.label && !open ? single.label : placeholder}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(e) => changeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) setOpen(true); else step(1); }
              if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
              if (e.key === 'Enter' && open) { e.preventDefault(); pick(shown[active]); }
              if (e.key === 'Escape') { if (open) setOpen(false); else changeQuery(''); }
              if (e.key === 'Tab') { setOpen(false); setQuery(''); }
              if (e.key === 'Backspace' && props.multiple && !query && selected.length) remove(selected[selected.length - 1]);
            }}
            data-id={`${dataId}-input`}
            className={cn('min-w-16 flex-1 bg-transparent zen-object-primary outline-none placeholder:zen-object-placeholder disabled:cursor-not-allowed disabled:zen-object-disabled', s.text)}
          />
          {!props.multiple && single && !disabled && (
            <button
              type="button"
              aria-label="Xoá lựa chọn"
              onClick={(e) => {
                e.stopPropagation();
                props.onChange?.(undefined);
                changeQuery('');
              }}
              className="pressable inline-flex animate-zen-pop zen-object-placeholder hover:zen-object-secondary"
              data-id={`${dataId}-clear`}
            >
              <Icon glyph={IconXCircleSolid} size={s.icon} />
            </button>
          )}
          <Icon glyph={IconChevronDownLine} size={s.icon} className={cn('zen-object-tertiary transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth', open && 'rotate-180')} />
        </div>
        {open && !disabled && (
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-multiselectable={props.multiple || undefined}
            aria-busy={loading || undefined}
            data-id={`${dataId}-list`}
            className="glass absolute top-full right-0 left-0 z-30 mt-2 max-h-72 origin-top animate-zen-scale-in overflow-auto rounded-zen-2xl border zen-border-layer-4 zen-bg-layer-4 p-1 shadow-zen-popover"
          >
            {loading ? (
              <li role="presentation" className="flex justify-center py-4">
                <Spinner size="sm" label="Đang tìm…" />
              </li>
            ) : shown.length === 0 ? (
              <li role="presentation" className="px-3 py-4 text-center text-zen-body_md zen-object-tertiary" data-id={`${dataId}-empty`}>
                {emptyText}
              </li>
            ) : (
              shown.map((o, i) => {
                const sel = selected.includes(o.value);
                const head = o.group && o.group !== shown[i - 1]?.group;
                return (
                  <li key={o.value} role="presentation">
                    {head && (
                      <div className={cn('px-3 pt-2 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary', i > 0 && 'mt-1 border-t zen-border-neutral_pale')}>{o.group}</div>
                    )}
                    <div
                      id={`${id}-opt-${i}`}
                      role="option"
                      aria-selected={sel}
                      aria-disabled={o.disabled || undefined}
                      onMouseMove={() => !o.disabled && setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(o)}
                      data-id={`${dataId}-option-${o.value}`}
                      className={cn(
                        'flex min-h-(--size-zen-select-item_md) items-center gap-2 rounded-zen-xl px-3 py-1.5 text-zen-body_md transition-colors duration-(--transition-duration-zen-fast)',
                        o.disabled ? 'cursor-not-allowed zen-object-disabled' : 'cursor-pointer',
                        i === active && !o.disabled && 'zen-bg-neutral_flat_hover',
                        !o.disabled && (sel ? 'font-zen-medium zen-object-primary' : 'zen-object-secondary'),
                      )}
                    >
                      {o.icon && <Icon glyph={o.icon} size={20} />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{o.label}</span>
                        {o.description && <span className="block truncate text-zen-body_sm zen-object-tertiary">{o.description}</span>}
                      </span>
                      {sel && <Icon glyph={IconCheckLine} size={16} className="animate-zen-pop" />}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>
    </Field>
  );
}
