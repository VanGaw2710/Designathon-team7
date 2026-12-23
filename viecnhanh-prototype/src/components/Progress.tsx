"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useT } from "@vn/lib/i18n";
import { gsap, useGSAP } from "@vn/lib/motion";
import { Icon, type IconBase } from "./Icon";

/* Tiến độ HitoGo. Tài liệu: context/other/ds-kintra-phan-hoi-tien-do.md · CSS: globals.css › Progress
   Meter: đo 1 giá trị (độ khớp, thời gian còn lại). Progress: việc đang tiến tới đích. Stepper: chuỗi bước có tên. */

const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));

/** animate={false}: giá trị đổi liên tục như đồng hồ đếm ngược. */
export function Meter({ value, label, valueText, className = "", delay = 0, animate = true }: { value: number; label: string; valueText?: string; className?: string; delay?: number; animate?: boolean }) {
  const bar = useRef<HTMLElement>(null);
  const v = clamp(value, 100);
  useGSAP(() => { if (animate) gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: v / 100, duration: 1.2, delay, ease: "expo.out" }); }, { dependencies: [v, animate] });
  return (
    <span className={`track ${className}`} role="meter" aria-label={label} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={valueText}>
      <i ref={bar} style={animate ? undefined : { transform: `scaleX(${v / 100})` }} />
    </span>
  );
}

export function Progress({ value, max = 100, label, valueText, className = "" }: { value: number; max?: number; label: string; valueText?: string; className?: string }) {
  const v = clamp(value, max);
  return (
    <span className={`track track-md ${className}`} role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={max} aria-valuetext={valueText}>
      <i style={{ transform: `scaleX(${max ? v / max : 0})` }} />
    </span>
  );
}

export type StepState = "done" | "current" | "todo";
/** Bước thứ i khi đang ở bước `at`. at = số bước thì tất cả đã xong. */
export const stepAt = (i: number, at: number): StepState => (i < at ? "done" : i === at ? "current" : "todo");

export type StepperProps = {
  label: string;
  /** bar: vạch chia đều, chữ ở dưới. inline: số và chữ trên 1 hàng. list: dọc, có mô tả. */
  variant?: "bar" | "inline" | "list";
  /** Câu đọc lên khi máy tự chuyển bước. Bước do người dùng bấm thì không cần. */
  announce?: string;
  className?: string;
  children: ReactNode;
};
export function Stepper({ label, variant = "list", announce, className = "", children }: StepperProps) {
  return (
    <>
      <ol className={`stepper stepper-${variant} ${className}`} aria-label={label}>{children}</ol>
      {announce !== undefined && <p className="sr-only" role="status">{announce}</p>}
    </>
  );
}

export type StepProps = {
  state: StepState;
  label: ReactNode;
  note?: ReactNode;
  /** Thay cho số thứ tự khi bước chưa xong. */
  icon?: IconBase;
  /** Máy đang chạy bước này. */
  busy?: boolean;
  /** Chỉ còn vạch, chữ dành cho trình đọc màn hình. */
  hideLabel?: boolean;
  href?: string;
  children?: ReactNode;
};
export function Step({ state, label, note, icon, busy, hideLabel, href, children }: StepProps) {
  const t = useT();
  const word = state === "done" ? t("đã xong", "完了", "done") : state === "current" ? t("đang ở bước này", "現在のステップ", "current step") : t("chưa tới", "未完了", "not started");
  return (
    <li className="step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
      <span className="step-marker" aria-hidden>{state === "done" ? <Icon name="check" size={14} /> : icon && <Icon name={icon} size={16} className={busy ? "spin" : ""} />}</span>
      <div className={hideLabel ? "sr-only" : "step-body"}>
        <p className="step-label">{href ? <Link href={href} className="step-link">{label}</Link> : label}<span className="sr-only">, {word}</span></p>
        {note && <p className="step-note">{note}</p>}
        {children}
      </div>
      {href && <Icon name="chevron-right-01" className="self-center" />}
    </li>
  );
}
