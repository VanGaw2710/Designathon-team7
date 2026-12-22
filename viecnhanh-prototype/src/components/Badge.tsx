"use client";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useLang } from "@vn/lib/i18n";
import { fitLabel, type Fit } from "@vn/lib/scoring";
import { APPLICATION, POST, VERIFY, hrStatus, workerStatus, type AppState, type Tone, type VerifyState } from "@vn/lib/status";
import type { PostStatus } from "@vn/lib/hr-state";
import { Icon, type IconBase } from "./Icon";

/* Nhãn KINTRA: chỉ để đọc, không bấm được (bấm được là Chip). Tài liệu: context/other/ds-kintra-nhan-trang-thai.md · CSS: globals.css › Badge
   Nằm trên nền xanh (.ink, .pass) thì tự đổi màu cho đọc được, không phải chọn tone khác. */

export type BadgeProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  as?: "span" | "li" | "p";
  tone?: Tone;
  size?: "sm" | "md";
  icon?: IconBase;
  iconSolid?: boolean;
  children: ReactNode;
};
export function Badge({ as: As = "span", tone = "neutral", size = "sm", icon, iconSolid, className = "", children, ...rest }: BadgeProps) {
  return (
    <As {...rest} className={`badge badge-${tone} ${size === "md" ? "badge-md" : ""} ${className}`}>
      {icon && <Icon name={icon} size={size === "md" ? 14 : 12} solid={iconSolid} />}<span className="badge-label">{children}</span>
    </As>
  );
}

type Rest = Pick<BadgeProps, "size" | "className">;
/** Trạng thái hồ sơ. Chữ theo vai đang xem, màu và icon giống nhau. */
export function ApplicationBadge({ state, role, ...rest }: Rest & { state: AppState; role: "worker" | "hr" }) {
  const lang = useLang();
  const x = APPLICATION[state];
  return <Badge tone={x.tone} icon={x.icon} iconSolid={state === "hired"} {...rest}>{role === "hr" ? hrStatus(state, lang === "ja" ? "ja" : "en") : workerStatus(state, lang)}</Badge>;
}
export function PostStatusBadge({ status, ...rest }: Rest & { status: PostStatus }) {
  const lang = useLang();
  const x = POST[status];
  return <Badge tone={x.tone} icon={x.icon} {...rest}>{x[lang === "ja" ? "ja" : "en"]}</Badge>;
}
/** `label` là thứ được xác minh, ví dụ "Thẻ cư trú: Đã xác minh". */
export function VerifyBadge({ state, label, ...rest }: Rest & { state: VerifyState; label?: string }) {
  const lang = useLang();
  const x = VERIFY[state];
  return <Badge tone={x.tone} icon={x.icon} {...rest}>{label && `${label}: `}{x[lang]}</Badge>;
}

const FIT_LOOK: Record<Fit, { tone: Tone; icon: IconBase; bars: number }> = {
  great: { tone: "solid", icon: "check-verified", bars: 3 },
  possible: { tone: "brand", icon: "trend-up-01", bars: 2 },
  not: { tone: "dashed", icon: "info-circle", bars: 1 },
};
/** Mức phù hợp bằng chữ. compact: trong bảng và danh sách. full: thêm 3 vạch, dùng khi mức phù hợp là tin chính. */
export function FitIndicator({ level, variant = "full", size = "md", className = "" }: { level: Fit; variant?: "compact" | "full"; size?: "md" | "lg"; className?: string }) {
  const lang = useLang();
  const x = FIT_LOOK[level];
  if (variant === "compact") return <Badge tone={x.tone} size="md" icon={x.icon} iconSolid={level === "great"} className={className}>{fitLabel(level, lang)}</Badge>;
  return (
    <span className={`badge badge-${x.tone} fit fit-${size} ${className}`}>
      <Icon name={x.icon} size={size === "lg" ? 20 : 16} solid={level === "great"} />
      <span className="badge-label">{fitLabel(level, lang)}</span>
      <span className="fit-bars" aria-hidden>{[0, 1, 2].map((i) => <i key={i} data-off={i >= x.bars || undefined} />)}</span>
    </span>
  );
}
