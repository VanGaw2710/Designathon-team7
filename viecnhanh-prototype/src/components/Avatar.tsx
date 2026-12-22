"use client";
import { useState } from "react";

/* Ảnh đại diện KINTRA. CSS: globals.css › Avatar */

const PX = { xs: 32, sm: 40, md: 48, lg: 64 };
export type AvatarProps = {
  name: string;
  src?: string;
  size?: keyof typeof PX;
  /** circle: người. square: công ty. */
  shape?: "circle" | "square";
  /** Chỉ cần khi tên không hiện ngay cạnh ảnh. */
  label?: string;
  className?: string;
};
/** Không có ảnh hoặc ảnh hỏng thì hiện chữ cái đầu. */
export function Avatar({ name, src, size = "sm", shape = "circle", label, className = "" }: AvatarProps) {
  const [broken, setBroken] = useState<string>();
  const parts = name.trim().split(/\s+/);
  // Người Việt gọi bằng tên cuối nên lấy 2 chữ cuối, công ty lấy 2 chữ đầu
  const pair = shape === "square" ? parts.slice(0, 2) : parts.slice(-2);
  const initials = (pair.length > 1 ? pair.map((w) => w[0]).join("") : name.trim().slice(0, 2)).toUpperCase();
  const cls = `avatar avatar-${size} avatar-${shape} ${className}`;
  if (src && src !== broken)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={label ?? ""} width={PX[size]} height={PX[size]} className={cls} onError={() => setBroken(src)}
        // Ảnh có thể đã hỏng trước khi React gắn onError
        ref={(el) => { if (el?.complete && el.naturalWidth === 0) setBroken(src); }} />
    );
  return <span className={cls} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>{initials}</span>;
}
