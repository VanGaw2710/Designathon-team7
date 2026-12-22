"use client";
import { useEffect, type ReactNode } from "react";
import { useApp, useHydrated } from "@vn/lib/store";
import { applyMotion } from "@vn/lib/motion";
import { Toaster } from "./ui";
import { DemoPanel } from "./DemoPanel";

export function Providers({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  const motion = useApp((s) => s.config.motion);

  useEffect(() => { if (ready) applyMotion(motion); }, [motion, ready]);

  return (
    <>
      {children}
      <Toaster />
      {ready && <DemoPanel />}
    </>
  );
}
