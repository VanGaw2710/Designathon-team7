import { ICONS, type IconName } from "./icons.data";

export type IconBase = IconName extends `${infer B}-${"line" | "solid"}` ? B : never;

export function Icon({ name, size = 20, solid, className = "", label }: { name: IconBase; size?: number; solid?: boolean; className?: string; label?: string }) {
  const g = (ICONS as Record<string, { d: string; eo?: boolean }>)[`${name}-${solid ? "solid" : "line"}`] ?? (ICONS as Record<string, { d: string; eo?: boolean }>)[`${name}-line`];
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="currentColor" className={`shrink-0 ${className}`} aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}>
      <path d={g.d} fillRule={g.eo ? "evenodd" : undefined} clipRule={g.eo ? "evenodd" : undefined} />
    </svg>
  );
}
