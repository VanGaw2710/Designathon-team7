"use client";
import { Badge } from "./Badge";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useT } from "@vn/lib/i18n";
import { norm } from "@vn/lib/search";
import { Dialog } from "./Dialog";
import { Input, useField } from "./Field";
import { Icon, type IconBase } from "./Icon";

/* Bộ lựa chọn KINTRA. Tài liệu: context/other/ds-kintra-lua-chon.md · CSS: globals.css › Lựa chọn
   Chọn 1: RadioGroup + Radio (thẻ), Segmented (2-4 mục ngắn), FilterGroup (lọc danh sách), Picker (danh sách dài).
   Chọn nhiều: Chip có `selected`. Bật / tắt: Toggle. */

// ---- Chọn 1 -----------------------------------------------------------------
type RadioCtx = { value: unknown; onChange: (v: never) => void; locked?: boolean };
const RadioContext = createContext<RadioCtx | null>(null);

export type RadioGroupProps<T> = {
  label: string;
  value: T | null | undefined;
  onChange: (v: T) => void;
  /** Mũi tên chỉ dời con trỏ, Space / Enter mới chọn. Dùng khi chọn xong là có hậu quả ngay (trả lời quiz). */
  manual?: boolean;
  /** Đã chốt: vẫn đọc và đi qua được nhưng không đổi được. */
  locked?: boolean;
  className?: string;
  children: ReactNode;
  "data-id"?: string;
  "data-reveal"?: boolean;
};
/** Nhóm chọn 1: Tab vào đúng 1 lần, mũi tên đi trong nhóm. */
export function RadioGroup<T>({ label, value, onChange, manual, locked, children, ...rest }: RadioGroupProps<T>) {
  const root = useRef<HTMLDivElement>(null);
  const field = useField();
  const inGroup = !!field?.group;
  const radios = () => [...(root.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)') ?? [])];
  const stopAt = (el?: HTMLElement) => radios().forEach((x) => { x.tabIndex = x === el ? 0 : -1; });
  // Điểm dừng Tab: mục đang chọn, chưa chọn gì thì mục đầu
  useLayoutEffect(() => {
    const all = radios();
    if (manual && all.some((x) => x === document.activeElement)) return;
    stopAt(all.find((x) => x.getAttribute("aria-checked") === "true") ?? all[0]);
  });
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
    const all = radios();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    e.preventDefault();
    const next = all[(at + step + all.length) % all.length];
    stopAt(next);
    next.focus();
    if (!manual && !locked) next.click();
  };
  return (
    <RadioContext value={{ value, onChange: onChange as (v: never) => void, locked }}>
      <div ref={root} role="radiogroup" aria-label={inGroup ? undefined : label} aria-labelledby={inGroup ? field?.labelId : undefined} aria-invalid={(inGroup && field?.invalid) || undefined} aria-readonly={locked || undefined} onKeyDown={onKeyDown} {...rest}>
        {children}
      </div>
    </RadioContext>
  );
}

export function Radio<T>({ value, ...rest }: Omit<ComponentProps<"button">, "value" | "type" | "role" | "onClick"> & { value: T }) {
  const g = useContext(RadioContext);
  return <button {...rest} type="button" role="radio" aria-checked={g?.value === value} aria-disabled={g?.locked || undefined} onClick={() => { if (!g?.locked) g?.onChange(value as never); }} />;
}

/** Thanh chọn 2-4 mục ngắn, có nền trượt. */
export function Segmented<T extends string | number>({ options, value, onChange, label, size = "md" }: { options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label: string; size?: "md" | "sm" }) {
  const thumbRef = useRef<HTMLSpanElement>(null);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = thumbRef.current?.parentElement?.querySelector<HTMLButtonElement>('[aria-checked="true"]');
    if (!el) { setThumb(null); return; }
    const measure = () => { if (el.offsetWidth > 0) setThumb({ left: el.offsetLeft, width: el.offsetWidth }); };
    measure();
    // Nằm trong Dialog thì lúc gắn vào chưa hiện, đo lại khi có kích thước
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, options.length]);
  return (
    <RadioGroup label={label} value={value} onChange={onChange} className={`seg ${size === "sm" ? "seg-sm" : ""}`}>
      <span ref={thumbRef} className="seg-thumb" hidden={!thumb} style={thumb ?? undefined} />
      {options.map((o) => <Radio key={String(o.value)} value={o.value}>{o.label}</Radio>)}
    </RadioGroup>
  );
}

export type ChipSize = "xs" | "sm" | "md";
const chipClass = (size: ChipSize, extra = "") => `chip pressable ${size === "sm" ? "" : `chip-${size}`} ${extra}`;

/** Lọc danh sách theo 1 điều kiện. `count` hiện trong ngoặc sau nhãn, `badge` là số cần chú ý. */
export function FilterGroup<T extends string | number>({ options, value, onChange, label, size = "sm", className = "", ...rest }: {
  options: { value: T; label: ReactNode; count?: number; badge?: number }[]; value: T; onChange: (v: T) => void; label: string; size?: ChipSize; className?: string; "data-id"?: string; "data-reveal"?: boolean;
}) {
  return (
    <RadioGroup label={label} value={value} onChange={onChange} className={`flex flex-wrap items-center gap-2 ${className}`} {...rest}>
      {options.map((o) => (
        <Radio key={String(o.value)} value={o.value} className={chipClass(size)}>
          <span>{o.label}{o.count !== undefined && ` (${o.count})`}</span>{!!o.badge && <Badge tone="solid" className="tnum">{o.badge}</Badge>}
        </Radio>
      ))}
    </RadioGroup>
  );
}

// ---- Chip -------------------------------------------------------------------
/** Có `selected` = chip chọn nhiều (bấm lại để bỏ). Không có = chip hành động, bấm là chạy. `wrap` cho chữ dài xuống dòng. */
export function Chip({ selected, size = "sm", icon, wrap, className = "", children, ...rest }: Omit<ComponentProps<"button">, "type"> & { selected?: boolean; size?: ChipSize; icon?: IconBase; wrap?: boolean }) {
  return (
    <button {...rest} type="button" aria-pressed={selected} className={chipClass(size, `${wrap ? "chip-wrap" : ""} ${className}`)}>
      {icon && <Icon name={icon} size={size === "xs" ? 14 : 16} />}{children}
    </button>
  );
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className="toggle" onClick={() => onChange(!checked)} />;
}

// ---- Danh sách chọn ---------------------------------------------------------
export type Option<T> = { value: T; label: string; sub?: string };

/** Danh sách trong Dialog. Con trỏ ở ô tìm (hoặc cả danh sách), mũi tên dời mục đang trỏ, Enter chọn. */
function OptionList<T extends string | number | undefined>({ label, value, options, onPick, searchable }: { label: string; value: T; options: Option<T>[]; onPick: (v: T) => void; searchable?: boolean }) {
  const t = useT();
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [q, setQ] = useState("");
  const shown = q ? options.filter((o) => norm(`${o.label} ${o.sub ?? ""}`).includes(norm(q))) : options;
  const [at, setAt] = useState(() => options.findIndex((o) => o.value === value));
  const active = at >= 0 && at < shown.length ? at : -1;
  useLayoutEffect(() => { list.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" }); }, [active]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return; // đang gõ dở bằng bộ gõ Nhật
    const last = shown.length - 1;
    const go = (i: number) => { e.preventDefault(); if (last >= 0) setAt(i); };
    if (e.key === "ArrowDown") go(active >= last ? 0 : active + 1);
    else if (e.key === "ArrowUp") go(active <= 0 ? last : active - 1);
    else if (e.key === "Enter" || (e.key === " " && !searchable)) { e.preventDefault(); if (active >= 0) onPick(shown[active].value); }
    else if (searchable) return; // Home / End và chữ thuộc về ô tìm
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else if (e.key.length === 1) { // gõ chữ đầu để nhảy tới mục
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + norm(e.key), at: now };
      const hit = shown.findIndex((o) => norm(o.label).startsWith(typed.current.text));
      if (hit >= 0) setAt(hit);
    }
  };
  const nav = { "aria-activedescendant": active >= 0 ? `${id}-${active}` : undefined, onKeyDown };
  return (
    <>
      {searchable && (
        <Input autoFocus icon="search-md" className="mb-3" role="combobox" aria-expanded aria-autocomplete="list" aria-controls={id} autoComplete="off" placeholder={t("Tìm kiếm…", "検索…", "Search…")} aria-label={t(`Tìm ${label}`, `${label}を検索`, `Search ${label}`)}
          value={q} onChange={(e) => { setQ(e.target.value); setAt(e.target.value ? 0 : options.findIndex((o) => o.value === value)); }} {...nav} />
      )}
      <ul ref={list} id={id} role="listbox" aria-label={label} className="listbox no-scrollbar" {...(searchable ? {} : { tabIndex: 0, "data-autofocus": "", ...nav })}>
        {shown.map((o, i) => {
          const on = o.value === value;
          return (
            <li key={String(o.value)} id={`${id}-${i}`} role="option" aria-selected={on} data-active={i === active ? "" : undefined} className="option pressable" onClick={() => onPick(o.value)}>
              <span className="flex-1 min-w-0"><span className="block">{o.label}</span>{o.sub && <span className="t-sm text-muted">{o.sub}</span>}</span>
              {on && <Icon name="check" className="text-brand" />}
            </li>
          );
        })}
      </ul>
      {searchable && <p role="status" className={shown.length ? "sr-only" : "px-4 py-6 text-center text-muted"}>{shown.length ? (q ? t(`${shown.length} kết quả`, `${shown.length}件`, `${shown.length} results`) : "") : t(`Không tìm thấy “${q}”`, `「${q}」が見つかりません`, `No results for “${q}”`)}</p>}
    </>
  );
}

/** Ô chọn 1 trong danh sách dài: nút trông như ô nhập, danh sách mở trong Dialog. */
export function Picker<T extends string>({ id, label, value, options, onChange, searchable, placeholder }: { id?: string; label: string; value: T | ""; options: Option<T>[]; onChange: (v: T) => void; searchable?: boolean; placeholder?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.value === value);
  const f = useField();
  const valueId = useId();
  const ph = placeholder ?? t("Chọn…", "選択…", "Select…");
  return (
    <>
      <button id={id ?? f?.id} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={f ? undefined : `${label}: ${cur?.label ?? ph}`} aria-labelledby={f ? `${f.labelId} ${valueId}` : undefined} aria-describedby={f?.describedBy} aria-invalid={f?.invalid || undefined} onClick={() => setOpen(true)}
        className="input pressable flex items-center gap-3 text-left !pr-4 min-w-0 [contain:inline-size]">
        <span id={valueId} className="flex-1 min-w-0 truncate">{cur ? <>{cur.label}{cur.sub && <span className="text-muted t-base"> · {cur.sub}</span>}</> : <span className="text-faint">{ph}</span>}</span>
        <Icon name="chevron-down" className="text-muted" />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={label}>
        <OptionList<T | ""> label={label} value={value} options={options} searchable={searchable} onPick={(v) => { if (v) onChange(v); setOpen(false); }} />
      </Dialog>
    </>
  );
}

/** Bộ lọc dạng chip mở danh sách. Chọn lại mục đang chọn hoặc "Tất cả" = bỏ lọc. */
export function FilterPicker<T extends string | number>({ label, value, options, onChange }: { label: string; value: T | undefined; options: Option<T>[]; onChange: (v: T | undefined) => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Chip size="xs" className="shrink-0" selected={!!current} aria-haspopup="dialog" aria-expanded={open} aria-label={current ? `${label}: ${current.label}` : label} onClick={() => setOpen(true)}>
        {current?.label ?? label}<Icon name="chevron-down" size={14} />
      </Chip>
      <Dialog open={open} onClose={() => setOpen(false)} title={label}>
        <OptionList<T | undefined> label={label} value={value} options={[{ value: undefined, label: t("Tất cả", "すべて", "All") }, ...options]} onPick={(v) => { onChange(v === value ? undefined : v); setOpen(false); }} />
      </Dialog>
    </>
  );
}
