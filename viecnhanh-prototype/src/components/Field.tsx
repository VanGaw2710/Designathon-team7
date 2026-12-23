"use client";
import { createContext, useContext, useId, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { gsap, useGSAP } from "@vn/lib/motion";
import { Button, IconButton, type ButtonProps } from "./Button";
import { Icon, type IconBase } from "./Icon";

/* Bộ ô nhập liệu HitoGo. Tài liệu: context/other/ds-kintra-o-nhap.md · CSS: globals.css › Inputs · màu: styles/kintra-tokens.css
   Field lo nhãn, gợi ý, lỗi và nối chúng với ô bên trong. Ô (Input, Select…) tự lấy id và mô tả từ Field, màn không phải gắn tay. */

type FieldInfo = { id?: string; labelId: string; describedBy?: string; invalid?: boolean; required?: boolean; group?: boolean };
/** Bảng (Dialog) mở từ trong 1 Field bọc lại bằng value={null}, nếu không ô bên trong nhận nhầm id và lỗi của Field ngoài. */
export const FieldContext = createContext<FieldInfo | null>(null);
export const useField = () => useContext(FieldContext);
const ids = (...x: (string | false | null | undefined)[]) => x.filter(Boolean).join(" ") || undefined;

export function ErrorText({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} className="field-error" role="alert"><Icon name="alert-circle" size={16} className="mt-0.5" /><span>{children}</span></p>;
}

export type FieldProps = {
  id?: string;
  label: ReactNode;
  required?: boolean;
  /** Chữ "không bắt buộc" theo ngôn ngữ của màn. */
  optional?: ReactNode;
  hint?: ReactNode;
  /** Có nội dung = ô đang lỗi. */
  error?: ReactNode;
  /** Badge cạnh nhãn. */
  tags?: ReactNode;
  /** Phần dưới ô có nút bấm (không đọc kèm ô). Đoạn chữ cần đọc kèm thì gắn id và truyền qua describedBy. */
  footer?: ReactNode;
  describedBy?: string;
  /** Bên trong là nhóm nút (Segmented, chip), không phải 1 ô. */
  group?: boolean;
  className?: string;
  children: ReactNode;
  "data-id"?: string;
};
export function Field({ id: idProp, label, required, optional, hint, error, tags, footer, describedBy, group, className = "", children, ...rest }: FieldProps) {
  const auto = useId();
  const id = idProp ?? auto;
  const labelId = `${id}-label`;
  const described = ids(error ? `${id}-error` : null, hint ? `${id}-hint` : null, describedBy);
  const text = <>{label}{required && <span className="text-muted" aria-hidden="true"> *</span>}{optional && <span className="text-muted font-normal"> · {optional}</span>}</>;
  return (
    <div {...rest} className={`field ${className}`} {...(group ? { role: "group", "aria-labelledby": labelId, "aria-describedby": described } : {})}>
      <div className="flex flex-wrap items-center gap-2">
        {group ? <span id={labelId} className="label">{text}</span> : <label id={labelId} htmlFor={id} className="label">{text}</label>}
        {tags}
      </div>
      <FieldContext value={{ id: group ? undefined : id, labelId, describedBy: group ? undefined : described, invalid: !!error, required, group }}>{children}</FieldContext>
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
      {hint && <div id={`${id}-hint`} className="t-sm text-muted">{hint}</div>}
      {footer}
    </div>
  );
}

/** Đưa con trỏ tới ô lỗi đầu tiên sau khi bấm gửi mà chưa hợp lệ. */
export const focusFirstInvalid = () => requestAnimationFrame(() => {
  const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
  (el?.role === "radiogroup" ? el.querySelector<HTMLElement>('[tabindex="0"]') : el)?.focus();
});

type Size = { size?: "lg" | "md"; invalid?: boolean };
function useControl({ id, invalid, "aria-describedby": own }: { id?: string; invalid?: boolean; "aria-describedby"?: string }) {
  const f = useField();
  return { id: id ?? f?.id, "aria-describedby": ids(f?.describedBy, own), "aria-invalid": (invalid ?? f?.invalid) || undefined, "aria-required": f?.required || undefined };
}
const inputClass = (size: Size["size"], ...more: (string | false | undefined)[]) => ["input", size === "md" && "input-md", ...more].filter(Boolean).join(" ");

export type InputProps = Omit<ComponentProps<"input">, "size"> & Size & {
  icon?: IconBase;
  /** Đơn vị đứng sau số, vd "円/時". Nằm ngoài vùng gõ nên không đè chữ. */
  unit?: ReactNode;
};
export function Input({ size, invalid, icon, unit, className, ...rest }: InputProps) {
  // React không ghi autofocus ra HTML nên đánh dấu riêng để Dialog biết đưa con trỏ vào đâu
  const a11y = { ...useControl({ ...rest, invalid }), "data-autofocus": rest.autoFocus || undefined };
  const box = useRef<HTMLSpanElement>(null);
  const unitId = useId();
  if (!icon && !unit) return <input {...rest} {...a11y} className={inputClass(size, className)} />;
  return (
    <span ref={box} className={inputClass(size, "input-group", className)} onClick={() => box.current?.querySelector("input")?.focus()}>
      {icon && <Icon name={icon} className="text-muted" />}
      <input {...rest} {...a11y} aria-describedby={ids(unit ? unitId : null, a11y["aria-describedby"])} className="input-native" />
      {unit && <span id={unitId} className="t-sm text-muted shrink-0">{unit}</span>}
    </span>
  );
}

/** Ô chỉ nhận chữ số. Gõ số toàn khổ bằng bộ gõ tiếng Nhật (１２) vẫn ra 12. */
export type DigitInputProps = Omit<InputProps, "value" | "onChange" | "type"> & { value: string; onValue: (v: string) => void };
export function DigitInput({ value, onValue, className = "", ...rest }: DigitInputProps) {
  const [composing, setComposing] = useState<string | null>(null);
  const commit = (v: string) => { setComposing(null); onValue(v.normalize("NFKC").replace(/\D/g, "")); };
  return (
    <Input inputMode="numeric" autoComplete="off" {...rest} type="text" className={`tnum ${className}`} value={composing ?? value}
      onChange={(e) => ((e.nativeEvent as InputEvent).isComposing ? setComposing(e.target.value) : commit(e.target.value))}
      onCompositionEnd={(e) => commit(e.currentTarget.value)} />
  );
}

/** Số nguyên không âm; ô trống = null. */
export function NumberInput({ value, onValue, ...rest }: Omit<DigitInputProps, "value" | "onValue"> & { value: number | null; onValue: (v: number | null) => void }) {
  return <DigitInput {...rest} value={value === null ? "" : String(value)} onValue={(v) => onValue(v === "" ? null : Number(v))} />;
}

export function Textarea({ size, invalid, className, ...rest }: ComponentProps<"textarea"> & Size) {
  return <textarea {...rest} {...useControl({ ...rest, invalid })} className={inputClass(size, "input-area", className)} />;
}

export function Select({ size, invalid, className, ...rest }: Omit<ComponentProps<"select">, "size"> & Size) {
  return <select {...rest} {...useControl({ ...rest, invalid })} className={inputClass(size, className)} />;
}

export type CheckboxProps = Omit<ComponentProps<"input">, "type" | "size" | "onChange"> & {
  onChange: (checked: boolean) => void;
  error?: ReactNode;
  /** Chọn một phần (ô "chọn tất cả"). */
  mixed?: boolean;
  /** hideLabel: chữ chỉ dành cho trình đọc màn hình (ô chọn trong bảng). */
} & ({ label: ReactNode; hideLabel?: false } | { label: string; hideLabel: true });
export function Checkbox({ label, hideLabel, mixed = false, error, onChange, className = "", ...rest }: CheckboxProps) {
  const errId = useId();
  const box = <input {...rest} ref={(el) => { if (el) el.indeterminate = mixed; }} type="checkbox" onChange={(e) => onChange(e.target.checked)} aria-label={hideLabel ? (label as string) : undefined} aria-invalid={!!error || undefined} aria-describedby={error ? errId : undefined} className={`checkbox ${hideLabel ? className : ""}`} />;
  if (hideLabel) return box;
  return (
    <div className={`grid gap-2 ${className}`}>
      <label className="flex items-start gap-3 cursor-pointer t-sm">{box}<span>{label}</span></label>
      {error && <ErrorText id={errId}>{error}</ErrorText>}
    </div>
  );
}

/** Mã xác nhận: 1 ô thật phủ lên các ô vẽ, nên dán và tự điền từ SMS vẫn chạy. Đặt trong Field. */
export function OTPField({ length = 6, value, onValue, disabled }: { length?: number; value: string; onValue: (v: string) => void; disabled?: boolean }) {
  const a11y = useControl({});
  const cells = useRef<HTMLSpanElement>(null);
  useGSAP(() => { if (value) gsap.fromTo(cells.current?.children[value.length - 1] ?? null, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: "back.out(2.5)" }); }, { dependencies: [value] });
  return (
    <span className="relative block">
      <input {...a11y} autoFocus data-autofocus type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={length} disabled={disabled} value={value}
        onChange={(e) => onValue(e.target.value.normalize("NFKC").replace(/\D/g, "").slice(0, length))} className="peer absolute inset-0 z-10 size-full opacity-0 cursor-text" />
      <span ref={cells} className="otp" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length }, (_, i) => <span key={i} className="otp-cell t-h4 tnum" data-filled={!!value[i]} data-active={i === Math.min(value.length, length - 1)}>{value[i]}</span>)}
      </span>
    </span>
  );
}

export function NumberStepper({ value, onChange, min = 0, max, format = String, label, lessLabel, moreLabel }: {
  value: number; onChange: (v: number) => void; min?: number; max: number; format?: (v: number) => string; label: string; lessLabel: string; moreLabel: string;
}) {
  const num = useRef<HTMLSpanElement>(null);
  const to = (v: number) => {
    onChange(Math.min(max, Math.max(min, v)));
    gsap.fromTo(num.current, { scale: 1.3 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
  };
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <IconButton size="sm" variant="secondary" icon="minus" label={lessLabel} disabled={value <= min} onClick={() => to(value - 1)} />
      <span ref={num} className="w-16 text-center tnum font-semibold" aria-live="polite">{format(value)}</span>
      <IconButton size="sm" variant="secondary" icon="plus" label={moreLabel} disabled={value >= max} onClick={() => to(value + 1)} />
    </div>
  );
}

type FileInput = { accept: string; onPick: (f: File) => void };
/** Input file ẩn; nút bên ngoài mở nó. Xoá giá trị sau khi chọn để chọn lại đúng file cũ vẫn chạy (Thử lại). */
function fileInput({ accept, onPick }: FileInput, ref: RefObject<HTMLInputElement | null>) {
  return <input ref={ref} type="file" accept={accept} hidden tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onPick(f); }} />;
}

/** Nút chọn file. */
export function FilePicker({ accept, onPick, variant = "secondary", icon = "image-plus", ...rest }: Omit<ButtonProps, "onClick"> & FileInput) {
  const ref = useRef<HTMLInputElement>(null);
  const input = fileInput({ accept, onPick }, ref);
  return <><Button {...rest} variant={variant} icon={icon} onClick={() => ref.current?.click()} />{input}</>;
}

/** Ô chọn file lớn, tự báo đang tải / xong / lỗi. */
export function FileDrop({ accept, onPick, inputRef, state, title, detail, retry, className = "" }: FileInput & {
  inputRef?: RefObject<HTMLInputElement | null>; state: "idle" | "busy" | "ok" | "error"; title: string; detail: string; retry: string; className?: string;
}) {
  const own = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? own;
  const input = fileInput({ accept, onPick }, ref);
  return (
    <>
      <button type="button" className={`file-drop pressable ${className}`} data-state={state} aria-disabled={state === "busy" || undefined} onClick={() => state !== "busy" && ref.current?.click()}>
        <Icon name={state === "ok" ? "check-circle" : state === "error" ? "alert-triangle" : "image-plus"} size={24} />
        <span className="flex-1 min-w-0"><b className="block">{title}</b><span className="t-sm text-muted truncate block">{detail}</span></span>
        {state === "error" && <span className="t-sm font-semibold underline">{retry}</span>}
        {state === "busy" && <Icon name="refresh-ccw-01" className="spin" />}
      </button>
      <span className="sr-only" aria-live="polite">{state === "idle" ? "" : title}</span>
      {input}
    </>
  );
}
