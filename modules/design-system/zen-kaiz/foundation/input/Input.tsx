'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { motionEase } from '@zen/lib/motion';
import { Label } from '@zen/foundation/label/Label';
import {
  IconAlertCircleSolid,
  IconCheckLine,
  IconChevronDownLine,
  IconEyeLine,
  IconEyeOffLine,
  IconInfoCircleSolid,
  IconLock01Line,
  IconXCircleSolid,
} from '@zen/foundation/icon/icons';

export type InputSize = 'sm' | 'md' | 'lg' | 'xl';

/* Nguồn: Input › .Primitives/Input/Field-Only — Input/Size · Input/Spacing · Corner-Radius/Input */
export const FIELD_SIZE: Record<InputSize, { box: string; text: string; icon: number }> = {
  sm: { box: 'h-(--size-zen-input_sm) px-(--spacing-zen-input-x_sm) gap-(--spacing-zen-input-gap-inner_sm) rounded-zen-input_sm', text: 'text-zen-body_sm', icon: 16 },
  md: { box: 'h-(--size-zen-input_md) px-(--spacing-zen-input-x_md) gap-(--spacing-zen-input-gap-inner_md) rounded-zen-input_md', text: 'text-zen-body_md', icon: 20 },
  lg: { box: 'h-(--size-zen-input_lg) px-(--spacing-zen-input-x_lg) gap-(--spacing-zen-input-gap-inner_lg) rounded-zen-input_lg', text: 'text-zen-body_md', icon: 20 },
  xl: { box: 'h-(--size-zen-input_xl) px-(--spacing-zen-input-x_xl) gap-(--spacing-zen-input-gap-inner_xl) rounded-zen-input_xl', text: 'text-zen-body_lg', icon: 24 },
};

/**
 * Lớp vỏ field dùng chung (Field-Only). State lấy từ CSS:
 * Default/Hover = nền Input/Background(-hover) · Focused = viền trong Focus/Neutral/Solid + vòng ngoài 3px Border/Active/Neutral/Subtle
 * Error = viền Border/Negative/Solid · Read-only = bỏ nền, viền Neutral/Subtle · Disabled = chữ Content/Disabled
 */
export function fieldShell({ error, readOnly, disabled }: { error?: boolean; readOnly?: boolean; disabled?: boolean }) {
  return cn(
    'group/field relative flex w-full items-center border transition-[background-color,border-color,box-shadow] duration-(--transition-duration-zen-fast) ease-zen-standard',
    readOnly
      ? 'zen-border-neutral_subtle bg-transparent'
      : 'shadow-zen-input border-(--zen-border-color-input) bg-(--zen-bg-color-input) hover:bg-(--zen-bg-color-input_hover)',
    !readOnly && !disabled && 'focus-within:zen-border-focus-neutral focus-within:bg-(--zen-bg-color-input_focused) focus-within:shadow-[0_0_0_3px_var(--zen-border-color-selected-neutral_subtle)]',
    error && 'zen-border-error hover:zen-border-error focus-within:zen-border-error focus-within:shadow-[0_0_0_3px_var(--zen-border-color-focus-error_subtle)]',
    disabled && 'cursor-not-allowed zen-object-disabled hover:bg-(--zen-bg-color-input)',
  );
}

/** Rung nhẹ khi chuyển sang lỗi (Web Animations API, đọc motion token từ CSS) */
function useShakeOnError(error: boolean | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(error);
  useEffect(() => {
    if (error && !prev.current && ref.current) {
      ref.current.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
        { duration: 480, easing: motionEase('standard') },
      );
    }
    prev.current = error;
  }, [error]);
  return ref;
}

export type FieldProps = {
  label?: ReactNode;
  /** Dấu * bắt buộc */
  required?: boolean;
  /** Help text (Theme=Neutral) */
  helpText?: ReactNode;
  /** Thông báo lỗi — có giá trị = state Error (Help-Text Theme=Negative) */
  error?: ReactNode;
  /** Thông báo thành công (Help-Text Theme=Positive) */
  success?: ReactNode;
  htmlFor?: string;
  counter?: ReactNode;
  className?: string;
  children: ReactNode;
  dataId?: string;
  outerGap?: string;
  /** Tên DS ghi lên gốc (data-ds) — component khác dựng trên Field truyền tên của nó */
  dataDs?: string;
};

/** Field = Label + control + Help-Text (Input/Text-Field anatomy, outside gap 8) */
export function Field({ label, required, helpText, error, success, htmlFor, counter, className, children, dataId, dataDs }: FieldProps) {
  const msg = error || success || helpText;
  const tone = error ? 'zen-object-error_subtle' : success ? 'zen-object-success_subtle' : 'zen-object-tertiary';
  const icon = error ? IconAlertCircleSolid : success ? IconCheckLine : IconInfoCircleSolid;
  return (
    <div className={cn('flex w-full flex-col gap-(--spacing-zen-input-gap-outer_md)', className)} data-ds={dataDs ?? 'Input'} data-id={dataId}>
      {(label || counter) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <Label htmlFor={htmlFor} required={required}>
              {label}
            </Label>
          )}
          {counter && <span className="text-zen-body_sm zen-object-tertiary tabular-nums">{counter}</span>}
        </div>
      )}
      {children}
      {msg && (
        <p key={String(error ?? success ?? '')} className={cn('flex animate-zen-slide-down items-start gap-1 text-zen-body_sm [animation-duration:var(--transition-duration-zen-base)]', tone)} data-id={dataId ? `${dataId}-help` : undefined}>
          {(error || success) && <Icon glyph={icon} size={16} className="mt-px" />}
          <span>{msg}</span>
        </p>
      )}
    </div>
  );
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  size?: InputSize;
  leadingIcon?: IconGlyph;
  /** Nội dung cố định trước/sau (vd "+84", "đ") */
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Hiện nút xoá khi có giá trị */
  clearable?: boolean;
  onClear?: () => void;
  dataId?: string;
  fieldClassName?: string;
};

/**
 * TextField — ZEN Kaiz Input › Input/Text-Field. 9 state Figma: Default · Hover · Focused · Typing · Inputted · Read-Only · Disabled · Inputted-Error · Blank-Error.
 * Animation: nền/viền 200ms · vòng focus 3px nở · help text trượt xuống · rung khi lỗi · nút xoá pop · icon mắt đổi pop.
 */
export function TextField({
  label,
  helpText,
  error,
  success,
  size = 'md',
  leadingIcon,
  prefix,
  suffix,
  clearable,
  onClear,
  className,
  fieldClassName,
  dataId,
  id,
  type = 'text',
  disabled,
  readOnly,
  value,
  required,
  ...rest
}: TextFieldProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const s = FIELD_SIZE[size];
  const [show, setShow] = useState(false);
  const shakeRef = useShakeOnError(!!error);
  const isPassword = type === 'password';
  const hasValue = value != null && String(value).length > 0;
  return (
    <Field label={label} required={required} helpText={helpText} error={error} success={success} htmlFor={inputId} className={className} dataId={dataId}>
      <div ref={shakeRef} className={cn(fieldShell({ error: !!error, readOnly, disabled }), s.box, fieldClassName)}>
        {leadingIcon && <Icon glyph={leadingIcon} size={s.icon} className="zen-object-tertiary transition-colors duration-(--transition-duration-zen-fast) group-focus-within/field:zen-object-primary" />}
        {prefix && <span className={cn('shrink-0 zen-object-tertiary', s.text)}>{prefix}</span>}
        <input
          id={inputId}
          type={isPassword && show ? 'text' : type}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          required={required}
          aria-invalid={!!error || undefined}
          data-id={dataId ? `${dataId}-input` : undefined}
          className={cn(
            'peer min-w-0 flex-1 bg-transparent zen-object-primary caret-(color:--zen-object-color-brand-primary_subtle) outline-none placeholder:zen-object-placeholder disabled:cursor-not-allowed disabled:zen-object-disabled',
            s.text,
          )}
          {...rest}
        />
        {clearable && hasValue && !disabled && !readOnly && (
          <button type="button" aria-label="Xoá nội dung" onClick={onClear} className="pressable inline-flex animate-zen-pop zen-object-placeholder hover:zen-object-secondary">
            <Icon glyph={IconXCircleSolid} size={s.icon} />
          </button>
        )}
        {isPassword && (
          <button type="button" aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShow((v) => !v)} className="pressable inline-flex zen-object-tertiary hover:zen-object-primary">
            <span key={String(show)} className="inline-flex animate-zen-pop">
              <Icon glyph={show ? IconEyeOffLine : IconEyeLine} size={s.icon} />
            </span>
          </button>
        )}
        {readOnly && <Icon glyph={IconLock01Line} size={16} className="zen-object-tertiary" />}
        {suffix && <span className={cn('shrink-0 zen-object-tertiary', s.text)}>{suffix}</span>}
      </div>
    </Field>
  );
}

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> & {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Hiện bộ đếm ký tự (cần maxLength) */
  showCount?: boolean;
  /** Tự giãn cao theo nội dung, trong khoảng minRows → maxRows (quá maxRows thì cuộn) */
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  /** Cho người dùng kéo góc đổi cao. Mặc định vertical; autoResize thì none */
  resize?: 'none' | 'vertical';
  dataId?: string;
};

const AREA_SIZE = {
  sm: 'px-(--spacing-zen-text-area-x_sm) py-(--spacing-zen-text-area-y_sm) rounded-zen-input_sm text-zen-body_sm',
  md: 'px-(--spacing-zen-text-area-x_md) py-(--spacing-zen-text-area-y_md) rounded-zen-input_md text-zen-body_md',
  lg: 'px-(--spacing-zen-text-area-x_lg) py-(--spacing-zen-text-area-y_lg) rounded-zen-input_lg text-zen-body_md',
};
/* Cao tối thiểu cố định — autoResize thì bỏ, chiều cao theo minRows */
const AREA_MIN_H = { sm: 'min-h-(--size-zen-text-area_sm)', md: 'min-h-(--size-zen-text-area_md)', lg: 'min-h-(--size-zen-text-area_lg)' };

/* Bo góc đặt ở VỎ (vỏ có viền + nền); trước đây chỉ textarea bên trong có radius nên viền ngoài vuông */
const AREA_RADIUS = { sm: 'rounded-zen-input_sm', md: 'rounded-zen-input_md', lg: 'rounded-zen-input_lg' } as const;

/** TextArea — Input/Text-Area (sm/md/lg). Animation như TextField + bộ đếm đổi màu khi gần giới hạn. */
export function TextArea({
  label,
  helpText,
  error,
  size = 'md',
  showCount,
  autoResize,
  minRows = 3,
  maxRows = 8,
  resize,
  maxLength,
  className,
  dataId,
  id,
  value,
  disabled,
  readOnly,
  required,
  onInput,
  ...rest
}: TextAreaProps) {
  const auto = useId();
  const tid = id ?? auto;
  const shakeRef = useShakeOnError(!!error);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  /* Tự giãn: đo scrollHeight rồi kẹp theo số dòng (line-height đọc từ CSS — không hardcode px) */
  const fit = () => {
    const el = areaRef.current;
    if (!el || !autoResize) return;
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 20;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    const h = Math.min(Math.max(el.scrollHeight, minRows * line + pad), maxRows * line + pad);
    el.style.height = `${h}px`;
    el.style.overflowY = el.scrollHeight > h ? 'auto' : 'hidden';
  };
  useEffect(fit);
  const len = value != null ? String(value).length : 0;
  const near = maxLength ? len / maxLength >= 0.9 : false;
  return (
    <Field
      label={label}
      required={required}
      helpText={helpText}
      error={error}
      htmlFor={tid}
      className={className}
      dataId={dataId}
      counter={showCount && maxLength ? <span className={cn('transition-colors duration-(--transition-duration-zen-base)', near && 'zen-object-warning')}>{len}/{maxLength}</span> : undefined}
    >
      <div ref={shakeRef} className={cn(fieldShell({ error: !!error, readOnly, disabled }), 'items-stretch p-0', AREA_RADIUS[size])}>
        <textarea
          id={tid}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={!!error || undefined}
          ref={areaRef}
          rows={autoResize ? minRows : undefined}
          onInput={(e) => {
            fit();
            onInput?.(e);
          }}
          data-id={dataId ? `${dataId}-input` : undefined}
          className={cn(
            'w-full bg-transparent zen-object-primary outline-none placeholder:zen-object-placeholder disabled:cursor-not-allowed disabled:zen-object-disabled',
            (resize ?? (autoResize ? 'none' : 'vertical')) === 'none' ? 'resize-none' : 'resize-y',
            AREA_SIZE[size],
            !autoResize && AREA_MIN_H[size],
          )}
          {...rest}
        />
      </div>
    </Field>
  );
}

export type SelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: IconGlyph;
  disabled?: boolean;
  /** Tên nhóm — các option liền nhau cùng group hiện dưới 1 tiêu đề nhóm */
  group?: string;
};

type SelectBase = {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: InputSize;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  leadingIcon?: IconGlyph;
  className?: string;
  dataId?: string;
  /** Tên DS ghi lên gốc — dùng nội bộ */
  dataDs?: string;
};
export type SelectFieldProps =
  | (SelectBase & { multiple?: false; value?: string; onChange?: (value: string) => void })
  | (SelectBase & {
      /** Chọn nhiều: danh sách giữ mở, mỗi dòng có dấu check; trigger hiện "A, B" hoặc "n mục đã chọn" */
      multiple: true;
      value?: string[];
      onChange?: (value: string[]) => void;
    });

/**
 * SelectField — Input/Select-Field. Listbox tự dựng (không dùng <select> native để giữ đúng style ZEN).
 * Chọn 1 (mặc định) hoặc nhiều (`multiple`) · nhóm option theo `group`.
 * Bàn phím: Enter/Space/↓ mở · ↑↓ di chuyển (bỏ qua mục disabled) · Enter chọn · Esc đóng.
 * Animation: chevron xoay 180° · danh sách scale-in từ trên (ease-zen-smooth) · item hover nền trượt · dấu check pop.
 */
export function SelectField(props: SelectFieldProps) {
  const { label, helpText, error, size = 'md', options, placeholder = 'Chọn…', disabled, readOnly, required, leadingIcon, className, dataId, dataDs } = props;
  const auto = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const shakeRef = useShakeOnError(!!error);
  const s = FIELD_SIZE[size];
  const selected: string[] = props.multiple ? (props.value ?? []) : props.value != null ? [props.value] : [];
  const current = props.multiple ? undefined : options.find((o) => o.value === props.value);
  const picked = options.filter((o) => selected.includes(o.value));
  const display = props.multiple
    ? picked.length === 0 ? undefined : picked.length <= 2 ? picked.map((o) => o.label).join(', ') : `${picked.length} mục đã chọn`
    : current?.label;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !wrapRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const pick = (o: SelectOption | undefined) => {
    if (!o || o.disabled) return;
    if (props.multiple) {
      const next = selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value];
      props.onChange?.(next);
      return;
    }
    props.onChange?.(o.value);
    setOpen(false);
  };
  const step = (from: number, d: number) => {
    for (let k = 1; k <= options.length; k++) {
      const n = from + d * k;
      if (n < 0 || n >= options.length) return from;
      if (!options[n].disabled) return n;
    }
    return from;
  };
  const openList = () => {
    if (disabled || readOnly) return;
    const first = options.findIndex((o) => selected.includes(o.value));
    setActive(first >= 0 ? first : step(-1, 1));
    setOpen(true);
  };

  return (
    <Field label={label} required={required} helpText={helpText} error={error} htmlFor={auto} className={className} dataId={dataId} dataDs={dataDs}>
      <div ref={wrapRef} className="relative">
        <div ref={shakeRef}>
          <button
            id={auto}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={`${auto}-list`}
            aria-activedescendant={open ? `${auto}-opt-${active}` : undefined}
            aria-invalid={!!error || undefined}
            disabled={disabled}
            data-id={dataId ? `${dataId}-trigger` : undefined}
            onClick={() => (open ? setOpen(false) : openList())}
            onKeyDown={(e) => {
              if (!open && ['ArrowDown', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openList(); return; }
              if (!open) return;
              if (e.key === 'Escape' || e.key === 'Tab') setOpen(false);
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => step(a, 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => step(a, -1)); }
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[active]); }
            }}
            className={cn(fieldShell({ error: !!error, readOnly, disabled }), s.box, 'text-left', open && 'zen-border-focus-neutral shadow-[0_0_0_3px_var(--zen-border-color-selected-neutral_subtle)]')}
          >
            {(current?.icon ?? leadingIcon) && <Icon glyph={(current?.icon ?? leadingIcon)!} size={s.icon} className="zen-object-tertiary" />}
            <span className={cn('min-w-0 flex-1 truncate', s.text, display ? 'zen-object-primary' : 'zen-object-placeholder', disabled && 'zen-object-disabled')}>
              {display ?? placeholder}
            </span>
            <Icon glyph={IconChevronDownLine} size={s.icon} className={cn('zen-object-tertiary transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth', open && 'rotate-180')} />
          </button>
        </div>
        {open && (
          <ul
            id={`${auto}-list`}
            role="listbox"
            aria-multiselectable={props.multiple || undefined}
            className="glass absolute top-full right-0 left-0 z-30 mt-2 max-h-72 origin-top animate-zen-scale-in overflow-auto rounded-zen-2xl border zen-border-layer-4 zen-bg-layer-4 p-1 shadow-zen-popover"
            data-id={dataId ? `${dataId}-list` : undefined}
          >
            {options.map((o, i) => {
              const sel = selected.includes(o.value);
              const head = o.group && o.group !== options[i - 1]?.group;
              return (
                <li key={o.value} role="presentation">
                  {head && (
                    <div role="presentation" className={cn('px-3 pt-2 pb-1 text-zen-body_sm font-zen-medium zen-object-tertiary', i > 0 && 'mt-1 border-t zen-border-neutral_pale')}>
                      {o.group}
                    </div>
                  )}
                  <div
                    id={`${auto}-opt-${i}`}
                    role="option"
                    aria-selected={sel}
                    aria-disabled={o.disabled || undefined}
                    onMouseMove={() => !o.disabled && setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(o)}
                    data-id={dataId ? `${dataId}-option-${o.value}` : undefined}
                    className={cn(
                      'flex min-h-(--size-zen-select-item_md) w-full items-center gap-2 rounded-zen-xl px-3 py-1.5 text-left text-zen-body_md transition-colors duration-(--transition-duration-zen-fast)',
                      o.disabled ? 'cursor-not-allowed zen-object-disabled' : 'cursor-pointer',
                      i === active && !o.disabled ? 'zen-bg-neutral_flat_hover' : '',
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
            })}
          </ul>
        )}
      </div>
    </Field>
  );
}
