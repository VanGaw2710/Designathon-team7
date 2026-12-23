"use client";
import { useRef, type ReactNode } from "react";
import { Badge } from "./Badge";
import { gsap, useGSAP } from "@vn/lib/motion";
import { MARK, MARK_VIEWBOX } from "./brand/mark";

export { Icon } from "./Icon";
export { Dialog } from "./Dialog";
export { Avatar } from "./Avatar";
export { ApplicationBadge, Badge, PostStatusBadge, VerifyBadge } from "./Badge";
export { Surface } from "./Surface";
export { EmptyState, InlineNote, Toaster, toast } from "./Feedback";
export { Meter, Progress, Step, Stepper, stepAt } from "./Progress";
export { Chip, FilterGroup, FilterPicker, Picker, Radio, RadioGroup, Segmented, Toggle } from "./Choice";
export { Menu, MenuItem, MenuSeparator } from "./Menu";
export { Button, ButtonLink, IconButton, IconButtonLink } from "./Button";

/** Animated number (count-up with optional mid-flight spring interpolation). */
export function Num({ value, format = (n: number) => Math.round(n).toLocaleString("ja-JP"), className = "", duration = 1, spring }: { value: number; format?: (n: number) => string; className?: string; duration?: number; spring?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const live = useRef(value);
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current && spring) {
        first.current = false;
        live.current = value;
        if (ref.current) ref.current.textContent = format(value);
        return;
      }
      first.current = false;
      const o = { v: live.current };
      gsap.to(o, {
        v: value,
        duration: spring ? Math.min(duration, 0.55) : duration,
        ease: spring ? "power3.out" : "expo.out",
        onUpdate: () => {
          live.current = o.v;
          if (ref.current) ref.current.textContent = format(o.v);
        },
        onComplete: () => { live.current = value; },
      });
      if (spring && ref.current) {
        gsap.fromTo(ref.current, { scale: 1.03 }, { scale: 1, duration: 0.42, ease: "back.out(2)", clearProps: "transform" });
      }
    },
    { dependencies: [value] },
  );
  return <span ref={ref} className={`inline-block origin-left tnum ${className}`}>{format(value)}</span>;
}

/** Match score ring — the hero element of the AI scoring. */
export function ScoreRing({ value, size = 64, stroke = 6, label, muted, children }: { value: number; size?: number; stroke?: number; label?: string; muted?: boolean; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const arc = useRef<SVGCircleElement>(null);
  useGSAP(
    () => {
      gsap.fromTo(arc.current, { strokeDashoffset: c }, { strokeDashoffset: c * (1 - value / 100), duration: 1.4, ease: "expo.out" });
    },
    { dependencies: [value, c] },
  );
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${value}% phù hợp`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-bg-neutral-subtle)" strokeWidth={stroke} />
        <circle ref={arc} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={muted ? "var(--color-content-neutral-light)" : "var(--color-bg-neutral-solid)"} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children ?? <span className="font-semibold tnum" style={{ fontSize: size * 0.28 }}><Num value={value} />%</span>}</div>
    </div>
  );
}

/** Logo HitoGo (人GO): chữ 人 trên, G và O đội mũ bảo hộ dưới. data-k / data-step để màn mở đầu dựng từng nét. */
export function HitogoMark({ size = 28, mono, className = "" }: { size?: number; mono?: string; className?: string }) {
  const c1 = mono ?? "var(--color-brand-mark-1)", c2 = mono ?? "var(--color-brand-mark-2)";
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX} className={className} aria-hidden>
      <path data-k="stem" style={{ fill: c1 }} d={MARK.hito} />
      <path data-step="1" style={{ fill: c1 }} d={MARK.g} />
      <path data-step="2" style={{ fill: c2 }} d={MARK.ring} />
      <path data-step="3" style={{ fill: c2 }} d={MARK.helmet} />
      <path data-k="leg" style={{ fill: c1 }} d={MARK.handle} />
    </svg>
  );
}

export function Logo({ className = "", compact, inverse }: { className?: string; compact?: boolean; inverse?: boolean }) {
  return (
    <span className={`inline-flex min-h-10 items-center gap-2 ${className}`}>
      <HitogoMark size={34} mono={inverse ? "var(--color-content-on-accent)" : undefined} />
      {!compact && (
        <span className="leading-none">
          <span className="block font-extrabold tracking-[-0.02em] text-[18px]">HitoGo</span>
          <span className={`block text-[13px] font-medium tracking-[0.02em] mt-0.5 ${inverse ? "" : "text-muted"}`}>by ViệcNhanh</span>
        </span>
      )}
    </span>
  );
}

export function MatchChips({ chips, lang = "vi", max }: { chips: { ok: boolean; vi: string; en: string; ja: string }[]; lang?: "vi" | "en" | "ja"; max?: number }) {
  const list = max ? [...chips].sort((a, b) => Number(a.ok) - Number(b.ok)).slice(0, max) : chips;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={lang === "vi" ? "Tiêu chí phù hợp" : lang === "ja" ? "適合条件" : "Match criteria"}>
      {list.map((c) => (
        <Badge as="li" key={c.vi} tone={c.ok ? "brand" : "dashed"} icon={c.ok ? "check" : "x-medium"} className={c.ok ? "" : "text-muted"}>
          <span className="sr-only">{c.ok ? (lang === "vi" ? "Đạt: " : lang === "ja" ? "可: " : "Met: ") : lang === "vi" ? "Thiếu: " : lang === "ja" ? "不足: " : "Missing: "}</span>{c[lang]}
        </Badge>
      ))}
    </ul>
  );
}
