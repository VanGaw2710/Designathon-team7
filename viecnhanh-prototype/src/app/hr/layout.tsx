"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { IconButtonLink, Avatar, Icon, Logo, Segmented, Surface, Badge } from "@vn/components/ui";
import { UiScope } from "@vn/components/UiScope";
import { hrT } from "@vn/lib/hr-i18n";
import { displayStatus, useApp, useAutoReview, useHydrated, useNow, deadlineOf } from "@vn/lib/store";
import { KEY_JOB_ID } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";

export default function HRLayout({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  useAutoReview();
  const path = usePathname();
  const s = useApp();
  const now = useNow(1000);
  const t = hrT(s.config.hrLang);
  if (!ready) return <div className="min-h-dvh bg-canvas" />;
  // Đăng ký HR (H01) chạy toàn màn, chưa có menu
  if (path.startsWith("/hr/signup")) return <UiScope role="hr" lang={s.config.hrLang} className="min-h-dvh bg-canvas">{children}</UiScope>;
  const due = s.apps.filter((a) => a.jobId === KEY_JOB_ID && ["sent", "viewed"].includes(displayStatus(a, s, now)) && deadlineOf(a, s) - now < s.config.reminderH * 36e5).length;
  const key = findJob(KEY_JOB_ID, s.customJobs)!;

  const on = (p: string) => (p === "/hr" ? path === "/hr" || path.startsWith("/hr/candidates") : path.startsWith(p));
  const nav = [
    { href: "/hr", label: t.nav.candidates, icon: "users", on: on("/hr"), badge: due },
    { href: "/hr/jobs", label: t.nav.jobs, icon: "briefcase", on: on("/hr/jobs") },
    { href: "/hr/attendance", label: t.nav.attendance, icon: "calendar", on: on("/hr/attendance") },
    { href: "/hr/plan", label: t.nav.plan, icon: "wallet-02", on: on("/hr/plan") },
    { href: "/hr/signup?view=status", label: t.nav.company, icon: "building-02", on: false },
  ] as const;
  const co = s.company;

  return (
    <UiScope role="hr" lang={s.config.hrLang} className="min-h-dvh bg-canvas lg:flex">
      <aside className="hidden lg:flex flex-col w-[248px] shrink-0 sticky top-0 h-dvh p-5 hair-b lg:border-b-0 lg:border-r lg:border-hair bg-surface">
        <Link href="/hub" className="px-2 mb-1"><Logo /></Link>
        <p className="px-2 t-sm text-muted mb-8 ml-9 -mt-1">{t.brand}</p>
        <Surface variant="inset" className="px-3 py-3 rounded-2xl mb-6">
          <p className="t-sm text-muted">{co?.nameJa ?? key.companyJa}</p>
          <p className="font-semibold">{co?.name ?? key.company}</p>
          {co && co.status !== "verified" && <p className="t-sm mt-1 font-medium">{s.config.hrLang === "ja" ? (co.status === "pending" ? "確認中" : "要追加情報") : co.status === "pending" ? "Verification pending" : "More info needed"}</p>}
        </Surface>
        <nav aria-label="HR">
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.label}>
                <Link href={n.href} aria-current={n.on ? "page" : undefined}
                  className={`flex items-center gap-3 h-10 px-3 rounded-xl ${n.on ? "bg-subtle font-semibold" : "text-muted hover:bg-pale"}`}>
                  <Icon name={n.icon} size={18} solid={n.on} />
                  <span className="flex-1">{n.label}</span>
                  {"badge" in n && n.badge > 0 && <Badge tone="solid" className="tnum">{n.badge}</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto flex items-center gap-3 px-2"><Avatar name="Sato Kenji" size="xs" /><span className="t-sm font-medium">{t.you}</span></div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-[color-mix(in_oklab,var(--color-bg-canvas)_86%,transparent)] backdrop-blur-xl border-b border-hair">
          <div className="h-16 px-4 md:px-8 flex items-center gap-4">
            <Link href="/hub" className="lg:hidden" aria-label="KINTRA"><Logo compact /></Link>
            <p className="t-sm text-muted hidden md:block flex-1">{t.hiringFor} · <b className="text-fg">{s.config.hrLang === "ja" ? key.titleJa : key.titleEn}</b> · {key.company}</p>
            <div className="flex-1 md:hidden" />
            <div className="w-[148px]"><Segmented size="sm" label="Language" value={s.config.hrLang} onChange={(v) => s.setConfig({ hrLang: v })} options={[{ value: "en", label: "EN" }, { value: "ja", label: "日本語" }]} /></div>
            <IconButtonLink size="sm" icon="bell-01" label={`${due} due soon`} className="relative" href="/hr">
              {due > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-solid ring-2 ring-[var(--color-bg-canvas)]" />}
            </IconButtonLink>
          </div>
        </header>
        <main className="px-4 md:px-8 py-6 md:py-8 max-w-[1280px]">{children}</main>
      </div>
    </UiScope>
  );
}
