"use client";
import { createContext, useContext, type ReactNode } from "react";

type Scope = { "data-type"?: "base-16"; "data-density"?: "default" | "comfortable"; lang?: string };
const ScopeContext = createContext<Scope>({});

/** Cỡ chữ, độ thoáng và ngôn ngữ của vùng đang đứng. Dialog mở ra ngoài cây DOM nên phải lấy lại qua đây. */
export const useUiScope = () => useContext(ScopeContext);

/** Hợp đồng theo vai: người lao động (375) = base-16 + comfortable · HR (1440) = cỡ gốc + default. */
export function UiScope({ role, lang, className, children }: { role: "worker" | "hr"; lang: string; className?: string; children: ReactNode }) {
  const scope: Scope = role === "worker" ? { "data-type": "base-16", "data-density": "comfortable", lang } : { "data-density": "default", lang };
  return <ScopeContext value={scope}><div {...scope} className={className}>{children}</div></ScopeContext>;
}
