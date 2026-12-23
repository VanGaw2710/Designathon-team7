"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar, Icon, Logo, Menu, MenuItem, Segmented } from "@vn/components/ui";
import { UiScope } from "@vn/components/UiScope";
import { hrT } from "@vn/lib/hr-i18n";
import { useApp, useAutoReview, useHydrated } from "@vn/lib/store";

export default function HRLayout({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  useAutoReview();
  const path = usePathname();
  const router = useRouter();
  const s = useApp();
  const lang = s.config.hrLang;
  const t = hrT(lang);
  if (!ready) return <div className="min-h-dvh bg-canvas" />;
  // Đăng ký công ty chạy toàn màn, chưa có menu
  if (path.startsWith("/hr/signup")) return <UiScope role="hr" lang={lang} className="min-h-dvh bg-canvas">{children}</UiScope>;
  const at = path === "/hr" || path.startsWith("/hr/candidates") ? "/hr" : path.startsWith("/hr/jobs") ? "/hr/jobs" : "";
  const co = s.company;
  const status = co && co.status !== "verified" && (co.status === "pending" ? (lang === "ja" ? "確認中" : "Đang xác minh") : lang === "ja" ? "要追加情報" : "Cần bổ sung");

  return (
    <UiScope role="hr" lang={lang} className="min-h-dvh bg-canvas">
      <header className="lg:sticky top-0 z-20 bg-canvas border-b border-hair">
        <div className="hr-head">
          <Link href="/hub" aria-label="HitoGo" className="inline-flex min-h-10 items-center"><Logo /></Link>
          <p className="t-sm text-muted hr-head-co"><span lang="ja">{co?.nameJa ?? (lang === "ja" ? "会社未登録" : "Chưa đăng ký công ty")}</span>{status && `, ${status}`}</p>
          <div className="hr-head-nav"><Segmented label={t.nav.main} value={at} onChange={(v) => router.push(v)} options={[{ value: "/hr", label: t.nav.candidates }, { value: "/hr/jobs", label: t.nav.jobs }]} /></div>
          <div className="hr-head-lang"><Segmented label="言語 / Ngôn ngữ" value={lang} onChange={(v) => s.setConfig({ hrLang: v })} options={[{ value: "ja", label: <span lang="ja">日本語</span> }, { value: "vi", label: <span lang="vi">Tiếng Việt</span> }]} /></div>
          <Menu label={t.nav.menu} triggerLabel={t.nav.menu} triggerClassName="icon-btn icon-btn-secondary pressable" trigger={() => <Icon name="menu-01" />}
            header={<div className="flex items-center gap-3"><Avatar name="Sato Kenji" size="xs" /><span className="t-label">{t.you}</span></div>}>
            <MenuItem href="/hr/attendance" icon="calendar">{t.nav.attendance}</MenuItem>
            <MenuItem href="/hr/plan" icon="wallet-02">{t.nav.plan}</MenuItem>
            <MenuItem href="/hr/signup?view=status" icon="building-02">{t.nav.company}</MenuItem>
          </Menu>
        </div>
      </header>
      <main className="mx-auto px-3 md:px-6 py-3 md:py-4 max-w-[1440px]">{children}</main>
    </UiScope>
  );
}
