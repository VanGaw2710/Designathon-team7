import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, MouseEvent, ReactNode } from "react";
import { Icon, type IconBase } from "./Icon";

/* Bộ nút HitoGo. Tài liệu: context/other/ds-kintra-nut.md · CSS: globals.css › Button · màu: styles/kintra-tokens.css */

type Look = {
  /** primary: việc chính, mỗi màn 1. outline: lựa chọn thứ 2 cạnh nút chính. secondary / ghost: việc phụ. destructive: chỉ cho Đăng xuất. */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  /** Ý nghĩa. danger: việc khó hoàn tác, đi với outline / ghost. inverse: nút đặt trên nền xanh .ink. */
  tone?: "default" | "danger" | "inverse";
  size?: "lg" | "md" | "sm" | "xs";
  block?: boolean;
};
type Content = { icon?: IconBase; iconRight?: IconBase; children?: ReactNode };
const ICON_SIZE = { lg: 18, md: 16, sm: 16, xs: 14 } as const;

/** Class của nút, dùng chung cho Button và ButtonLink. */
function buttonClass({ variant = "primary", tone = "default", size = "md", block }: Look, className = "") {
  return ["btn pressable", `btn-${variant}`, tone !== "default" && `btn-${tone}`, size !== "md" && `btn-${size}`, block && "btn-block", className].filter(Boolean).join(" ");
}

function Label({ size = "md", icon, iconRight, children }: Content & Pick<Look, "size">) {
  return (
    <>
      {icon && <Icon name={icon} size={ICON_SIZE[size]} />}
      <span className="inline-flex items-center gap-2 min-w-0">{children}</span>
      {iconRight && <Icon name={iconRight} size={ICON_SIZE[size]} />}
    </>
  );
}

/** Đang chạy thì giữ focus nhưng chặn bấm lại, kể cả submit. */
const guard = (loading: boolean | undefined, onClick?: (e: MouseEvent<HTMLButtonElement>) => void) =>
  loading ? (e: MouseEvent<HTMLButtonElement>) => { e.preventDefault(); e.stopPropagation(); } : onClick;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & Look & Content & { loading?: boolean };
export function Button({ variant, tone, size, block, loading, icon, iconRight, className, children, onClick, type = "button", ...rest }: ButtonProps) {
  return (
    <button {...rest} type={type} onClick={guard(loading, onClick)} aria-disabled={loading || rest["aria-disabled"]} aria-busy={loading || undefined} className={buttonClass({ variant, tone, size, block }, className)}>
      {/* Chữ và icon giữ nguyên chỗ, vòng xoay phủ lên, nên nút không đổi bề rộng */}
      <span className="btn-content"><Label size={size} icon={icon} iconRight={iconRight}>{children}</Label></span>
      {loading && <span className="btn-spinner"><Icon name="refresh-ccw-01" size={ICON_SIZE[size ?? "md"]} className="spin" /></span>}
    </button>
  );
}

/** Link trông như nút: bấm là đi trang khác. Bấm để làm việc gì đó thì dùng Button. */
export type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "children"> & Look & Content;
export function ButtonLink({ variant, tone, size, block, icon, iconRight, className, children, ...rest }: ButtonLinkProps) {
  return <Link {...rest} className={buttonClass({ variant, tone, size, block }, className)}><span className="btn-content"><Label size={size} icon={icon} iconRight={iconRight}>{children}</Label></span></Link>;
}

type IconLook = {
  /** Bắt buộc: tên đọc cho trình đọc màn hình, vì nút không có chữ. */
  label: string;
  icon?: IconBase;
  iconSize?: number;
  variant?: "ghost" | "secondary";
  tone?: "default" | "inverse";
  size?: "md" | "sm" | "xs";
  className?: string;
  /** Icon vẽ riêng (khi không có trong bộ icon) hoặc chấm báo. */
  children?: ReactNode;
};
const iconClass = ({ variant = "ghost", tone = "default", size = "md", className = "" }: Partial<IconLook>) =>
  ["icon-btn pressable", variant === "secondary" && "icon-btn-secondary", tone === "inverse" && "icon-btn-inverse", size !== "md" && size, className].filter(Boolean).join(" ");

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "aria-pressed" | "className" | "children"> & IconLook & { loading?: boolean; pressed?: boolean };
export function IconButton({ label, icon, iconSize, variant, tone, size, className, children, loading, pressed, onClick, type = "button", ...rest }: IconButtonProps) {
  return (
    <button {...rest} type={type} onClick={guard(loading, onClick)} aria-label={label} aria-pressed={pressed} aria-disabled={loading || undefined} aria-busy={loading || undefined} className={iconClass({ variant, tone, size, className })}>
      {loading ? <Icon name="refresh-ccw-01" className="spin" /> : <>{icon && <Icon name={icon} size={iconSize ?? 18} />}{children}</>}
    </button>
  );
}

export type IconButtonLinkProps = Omit<ComponentProps<typeof Link>, "aria-label" | "className" | "children"> & IconLook;
export function IconButtonLink({ label, icon, iconSize, variant, tone, size, className, children, ...rest }: IconButtonLinkProps) {
  return <Link {...rest} aria-label={label} className={iconClass({ variant, tone, size, className })}>{icon && <Icon name={icon} size={iconSize ?? 18} />}{children}</Link>;
}
