import { createElement } from "react";
import { ICONS, type IconName } from "./icons.data";

export type IconBase = IconName;

/** Icon Lucide, nét 1.9. Cỡ mặc định 20, trong dòng chữ dùng 16. `solid`: tô nền nhạt bên trong nét, dùng cho dấu đã xác minh và mục đang mở. */
export function Icon({ name, size = 20, solid, className = "", label }: { name: IconBase; size?: number; solid?: boolean; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={solid ? "color-mix(in oklab, currentColor 18%, transparent)" : "none"} stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}>
      {ICONS[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
