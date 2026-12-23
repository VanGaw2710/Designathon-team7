import type { ComponentPropsWithRef, ElementType } from "react";

/* Khung nền HitoGo. Tài liệu: context/other/ds-kintra-nhan-trang-thai.md · CSS: globals.css › Surfaces */

const LOOK = { raised: "card", outline: "card-flat", inset: "well", accent: "ink" };
const PAD = { none: "", sm: "p-2.5", md: "p-3", lg: "p-3 lg:p-4", xl: "p-4 lg:p-5" };
type Own<T extends ElementType> = {
  /** Thẻ HTML hoặc Link. Mặc định div. */
  as?: T;
  /** raised: khối chính, có bóng. outline: khối phụ, chỉ viền. inset: ô chìm trong khối khác. accent: nền xanh, mỗi màn tối đa 1. */
  variant?: keyof typeof LOOK;
  pad?: keyof typeof PAD;
  className?: string;
};
export type SurfaceProps<T extends ElementType = "div"> = Own<T> & Omit<ComponentPropsWithRef<T>, keyof Own<T>>;
export function Surface<T extends ElementType = "div">({ as, variant = "raised", pad = "none", className = "", ...rest }: SurfaceProps<T>) {
  const As: ElementType = as ?? "div";
  return <As {...rest} className={[LOOK[variant], PAD[pad], className].filter(Boolean).join(" ")} />;
}
