"use client";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useLang } from "@vn/lib/i18n";
import { APPLICATION, POST, VERIFY, hrStatus, workerStatus, type AppState, type Tone, type VerifyState } from "@vn/lib/status";
import type { PostStatus } from "@vn/lib/hr-state";
import { Icon, type IconBase } from "./Icon";

/* Nhãn HitoGo: chỉ để đọc, không bấm được (bấm được là Chip). Tài liệu: context/other/ds-kintra-nhan-trang-thai.md · CSS: globals.css › Badge
   Nằm trên nền xanh (.ink, .pass) thì tự đổi màu cho đọc được, không phải chọn tone khác. */

export type BadgeProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  as?: "span" | "li" | "p";
  tone?: Tone;
  icon?: IconBase;
  iconSolid?: boolean;
  children: ReactNode;
};
export function Badge({ as: As = "span", tone = "neutral", icon, iconSolid, className = "", children, ...rest }: BadgeProps) {
  return (
    <As {...rest} className={`badge badge-${tone} ${className}`}>
      {icon && <Icon name={icon} size={16} solid={iconSolid} />}<span className="badge-label">{children}</span>
    </As>
  );
}

type Rest = Pick<BadgeProps, "className">;
/** Trạng thái hồ sơ. Chữ theo vai đang xem, màu và icon giống nhau. */
export function ApplicationBadge({ state, role, ...rest }: Rest & { state: AppState; role: "worker" | "hr" }) {
  const lang = useLang();
  const x = APPLICATION[state];
  return <Badge tone={x.tone} icon={x.icon} iconSolid={state === "hired"} {...rest}>{role === "hr" ? hrStatus(state, lang === "ja" ? "ja" : "vi") : workerStatus(state, lang)}</Badge>;
}
export function PostStatusBadge({ status, ...rest }: Rest & { status: PostStatus }) {
  const lang = useLang();
  const x = POST[status];
  return <Badge tone={x.tone} icon={x.icon} {...rest}>{x[lang === "ja" ? "ja" : "vi"]}</Badge>;
}
/** `label` là thứ được xác minh, ví dụ "Thẻ cư trú: Đã xác minh". */
export function VerifyBadge({ state, label, ...rest }: Rest & { state: VerifyState; label?: string }) {
  const lang = useLang();
  const x = VERIFY[state];
  return <Badge tone={x.tone} icon={x.icon} {...rest}>{label && `${label}: `}{x[lang]}</Badge>;
}
