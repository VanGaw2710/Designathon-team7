"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CITIES, prefName, type Profile } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";
import { appState } from "@vn/lib/status";
import { displayStatus, useApp, useNow } from "@vn/lib/store";
import { isListUrl, jobsUrl, useSearchText } from "@vn/lib/jobs-url";
import { useReveal } from "@vn/lib/motion";
import { cityName, tNow, useLang, useT } from "@vn/lib/i18n";
import { Button, ButtonLink, Dialog, IconButton, IconButtonLink, Avatar, Icon, Logo, toast, Menu, MenuItem, MenuSeparator, Badge } from "../ui";

const NAV = [
  { href: "/worker/jobs", vi: "Tìm việc", en: "Jobs", ja: "求人", icon: "home-02" },
  { href: "/worker/applications", vi: "Hồ sơ đã gửi", en: "Applied", ja: "応募履歴", icon: "file-check" },
  { href: "/worker/ask", vi: "Trợ lý", en: "Assistant", ja: "相談", icon: "headphones" },
  // Ví lương (EWA) tạm ẩn khỏi điều hướng; route /worker/wallet vẫn còn để demo trực tiếp.
  { href: "/worker/profile", vi: "Tôi", en: "Me", ja: "マイページ", icon: "user-circle" },
] as const;

/** Việc đang chờ chính người lao động: lời mời nhận việc và lời mời phỏng vấn. */
function usePending() {
  const now = useNow(5000);
  const s = useApp();
  return s.apps.filter((a) => a.candidateId === "me" && ["offer", "approved"].includes(appState(a, displayStatus(a, s, now), now))).length;
}

/** Thanh nổi đáy màn. Mục đang mở nở rộng và có chữ, các mục khác chỉ icon. */
export function BottomNav() {
  const t = useT();
  const lang = useLang();
  const path = usePathname();
  const pending = usePending();
  return (
    <nav className="bottom-nav lg:hidden" aria-label={t("Điều hướng chính", "メインナビゲーション")}>
      <ul className="flex gap-1">
        {NAV.map((n) => {
          const on = path.startsWith(n.href);
          const dot = n.href === "/worker/applications" && pending > 0;
          return (
            <li key={n.href} className={`min-w-0 transition-[flex-grow] duration-[var(--motion-state)] ${on ? "grow-[2.5]" : "grow"} basis-0`}>
              <Link href={n.href} aria-current={on ? "page" : undefined} aria-label={dot ? `${n[lang]}, ${t(`${pending} việc chờ bạn trả lời`, `返答待ち${pending}件`, `${pending} waiting for you`)}` : n[lang]} className="bottom-nav-item pressable">
                <span className="relative"><Icon name={n.icon} />{dot && <span className="nav-dot" />}</span>
                {on && <span className="t-sm font-semibold whitespace-nowrap">{n[lang]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Desktop header (≥1024px) — replaces the old left column.
 * [logo → /worker/jobs] [search — fills the row] [language] [avatar + name → popover: Hồ sơ của tôi · Thông báo · …]
 * "Hồ sơ đã gửi" now lives inside "Hồ sơ của tôi" (avatar popover → /worker/profile);
 * on phones the BottomNav keeps both tabs.
 */
export function TopNav({ mobile }: { mobile: boolean }) {
  const t = useT();
  return (
    <header data-id="worker-topnav" className={`${mobile ? "" : "hidden lg:block"} sticky top-0 z-40 border-b border-hair bg-canvas`}>
      {/* QC 2026-12-24 (đợt 2): điện thoại cũng có header: logo, đổi tiếng, tài khoản. Ô tìm nằm trong trang */}
      {mobile && (
        <div className="flex h-12 items-center justify-between gap-2 px-3 lg:hidden" data-id="worker-topnav-mobile">
          <Link href="/worker/jobs" className="shrink-0 rounded-xl pressable" aria-label={t("Việc làm", "求人")}><Logo /></Link>
          <div className="flex shrink-0 items-center gap-1.5"><LangMenu compact /><MobileAccount /></div>
        </div>
      )}
      <div className="mx-auto hidden lg:flex h-14 max-w-[1440px] items-center gap-4 px-6">
        {/* Logo = về trang Việc làm; tab "Việc làm" riêng đã bỏ. */}
        <Link href="/worker/jobs" className="shrink-0 rounded-xl pressable" aria-label={t("Việc làm", "求人")}><Logo /></Link>
        <HeaderSearch />
        <LangMenu />
        <AccountMenu />
      </div>
    </header>
  );
}

/** Góc phải header điện thoại: khách thấy Đăng nhập, có hồ sơ thì chuông và ảnh. */
function MobileAccount() {
  const t = useT();
  const auth = useApp((s) => s.auth);
  const p = useApp((s) => s.profile);
  if (!auth) return <ButtonLink href="/worker/login">{t("Đăng nhập", "ログイン", "Sign in")}</ButtonLink>;
  if (!p) return <ButtonLink href="/worker/onboarding" variant="outline">{t("Tạo hồ sơ", "プロフィール作成", "Create profile")}</ButtonLink>;
  return <><BellLink /><Link href="/worker/profile" className="pressable" aria-label={t("Hồ sơ của tôi", "マイページ", "My profile")}><Avatar name={p.name} size="sm" /></Link></>;
}

/** Header search: on the jobs page it filters the list live (URL ?q=); elsewhere Enter opens the jobs page with the query. */
function HeaderSearch() {
  const t = useT();
  const path = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const onJobs = path === "/worker/jobs";
  const go = (v: string) => (onJobs && isListUrl(params) ? router.replace : router.push)(jobsUrl({ q: v || undefined, list: "1" }, onJobs ? params : undefined), { scroll: false });
  const [q, setQ] = useSearchText(params.get("q") ?? "", (v) => { if (onJobs) go(v); });
  return (
    <form role="search" className="flex flex-1 min-w-0 items-center gap-2 rounded-full border border-[var(--c-input-border)] bg-surface pl-3 pr-1.5 h-9 focus-within:ring-2 focus-within:ring-[var(--color-border-accent-solid)]"
      onSubmit={(e) => { e.preventDefault(); go(q); }}>
      <Icon name="search-md" size={18} className="text-muted" />
      <label htmlFor="top-q" className="sr-only">{t("Tìm việc", "求人を検索")}</label>
      <input id="top-q" className="h-full flex-1 min-w-0 bg-transparent outline-none t-sm" placeholder={t("Tìm theo nghề, công ty, thành phố…", "職種・会社・市町村で検索…")} value={q}
        onChange={(e) => setQ(e.target.value)} />
      {q && <IconButton size="xs" icon="x-medium" label={t("Xoá từ khoá", "キーワードを消去")} className="text-muted" onClick={() => setQ("")} />}
    </form>
  );
}

const LANGS = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "ja", label: "日本語" },
] as const;

/** Language dropdown: Tiếng Việt (default) and 日本語 — QC 2026-12-22 bỏ English. `compact` = nút icon trên TopBar mobile (desktop đã có ở TopNav). */
export function LangMenu({ compact }: { compact?: boolean }) {
  const t = useT();
  const lang = useLang();
  const setConfig = useApp((s) => s.setConfig);
  const current = LANGS.find((l) => l.id === lang)?.label ?? "Tiếng Việt";
  return (
    <Menu data-id={compact ? "lang-menu-mobile" : "lang-menu"} className={compact ? "lg:hidden" : ""} size="sm" hover={!compact} label={t("Ngôn ngữ", "言語")} triggerLabel={compact ? `${t("Ngôn ngữ", "言語")}: ${current}` : undefined}
      triggerClassName={`pressable flex items-center rounded-full t-sm hover:bg-pale ${compact ? "size-10 justify-center" : "h-9 gap-2 px-3"}`}
      trigger={(open) => <><Icon name="globe-02" size={18} />{!compact && <>{current}<Icon name="chevron-down" size={16} className={`transition-transform duration-[var(--motion-base)] ${open ? "rotate-180" : ""}`} /></>}</>}>
      {LANGS.map((l) => <MenuItem key={l.id} checked={l.id === lang} onSelect={() => setConfig({ workerLang: l.id })}>{l.label}</MenuItem>)}
    </Menu>
  );
}

/** Avatar + name. Popover: personal info, manage profile, display mode, sign out. */
function AccountMenu() {
  const t = useT();
  const lang = useLang();
  const p = useApp((s) => s.profile);
  const pending = usePending();
  const auth = useApp((s) => s.auth);
  const [leaving, setLeaving] = useState(false);
  // QC 2026-12-24: chưa đăng nhập thì chỗ này là nút Đăng nhập, bấm mới sang màn đăng nhập
  if (!auth) return <ButtonLink href="/worker/login" icon="user-circle" data-id="btn-header-login">{t("Đăng nhập", "ログイン", "Sign in")}</ButtonLink>;
  if (!p) return <ButtonLink href="/worker/onboarding" variant="outline" data-id="btn-header-profile">{t("Tạo hồ sơ", "プロフィール作成", "Create profile")}</ButtonLink>;
  const home = homeText(p, lang);
  return (
    <>
    <Menu hover label={t("Tài khoản", "アカウント")} triggerClassName="pressable flex h-10 items-center gap-2.5 rounded-full pl-1 pr-3 hover:bg-pale"
      trigger={(open) => <>
        <span className="relative"><Avatar name={p.name} size="xs" />{pending > 0 && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-notify ring-2 ring-[var(--color-bg-canvas)]" />}</span>
        <span className="flex min-w-0 flex-col items-start text-left leading-tight">
          <span className="max-w-[160px] truncate t-sm font-semibold">{p.name}</span>
          <span className="max-w-[160px] truncate t-sm text-muted">{home}</span>
        </span>
        <Icon name="chevron-down" size={16} className={`text-muted transition-transform duration-[var(--motion-base)] ${open ? "rotate-180" : ""}`} />
      </>}
      header={<div className="flex items-center gap-3">
            <Avatar name={p.name} size="md" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{p.name}</span>
              <span className="block truncate t-sm text-muted">{home}</span>
            </span>
      </div>}>
      <MenuItem icon="user-circle" href="/worker/profile">{t("Hồ sơ của tôi", "マイページ")}</MenuItem>
      <MenuItem icon="bell-01" href="/worker/applications" end={pending > 0 && <Badge tone="solid" className="tnum" aria-label={t(`${pending} việc chờ bạn trả lời`, `返答待ち${pending}件`)}>{pending}</Badge>}>{t("Thông báo", "お知らせ")}</MenuItem>
      <MenuItem icon="file-check" href="/worker/onboarding?edit=1">{t("Quản lý hồ sơ", "プロフィール管理")}</MenuItem>
      <MenuSeparator />
      <MenuItem danger icon="log-out-01" onSelect={() => setLeaving(true)}>{t("Đăng xuất", "ログアウト")}</MenuItem>
    </Menu>
    <SignOutSheet open={leaving} onClose={() => setLeaving(false)} />
    </>
  );
}

/** "Chiryu-shi, Aichi"; hồ sơ chỉ ghi tỉnh thì chỉ hiện tỉnh. */
const homeText = (p: Profile, lang: "vi" | "ja" | "en") => {
  const pref = prefName(p.city ? CITIES[p.city].pref : p.prefecture, lang === "ja");
  return p.city ? (lang === "ja" ? `${pref}${cityName(p.city, lang)}` : `${cityName(p.city, lang)}, ${pref}`) : pref;
};

/** Đăng xuất luôn hỏi lại 1 lần. */
export function SignOutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const router = useRouter();
  const logout = useApp((s) => s.logout);
  return (
    <Dialog open={open} onClose={onClose} title={t("Đăng xuất khỏi HitoGo?", "ログアウトしますか？", "Sign out of HitoGo?")}
      footer={<div className="dialog-actions">
        <Button size="lg" block variant="destructive" icon="log-out-01" onClick={() => { onClose(); logout(); router.replace("/worker/jobs"); toast(t("Đã đăng xuất", "ログアウトしました", "Signed out"), "log-out-01"); }}>{t("Đăng xuất", "ログアウト", "Sign out")}</Button>
        <Button block variant="secondary" onClick={onClose}>{t("Ở lại", "キャンセル", "Stay")}</Button>
      </div>}>
      <p className="text-muted">{t("Hồ sơ của bạn vẫn được lưu. Tin mới vẫn báo qua Zalo.", "プロフィールは保存されます。お知らせは引き続きZaloに届きます。", "Your profile stays saved. Updates still reach you on Zalo.")}</p>
    </Dialog>
  );
}

/** Chân trang. QC 2026-12-24 (đợt 2): điện thoại cũng có; `mobile` là lề đáy để thanh cố định không che, bỏ trống thì chỉ hiện ở màn rộng. */
export function SiteFooter({ mobile }: { mobile?: string }) {
  const t = useT();
  const cols: [string, [string, string][]][] = [
    [t("Người tìm việc", "求職者の方", "Job seekers"), [
      [t("Danh sách việc làm", "求人一覧", "All jobs"), jobsUrl({})],
      [t("Bản đồ việc", "地図で探す", "Job map"), jobsUrl({ view: "map" })],
      [t("Hồ sơ đã gửi", "応募履歴", "Applications"), "/worker/applications"],
      [t("Hỏi trợ lý AI", "AIに相談", "Ask the AI assistant"), "/worker/ask"],
    ]],
    [t("Nhà máy", "企業の方", "Plants"), [
      [t("Trang nhà tuyển dụng", "採用担当者ページ", "Employer site"), "/hr"],
      [t("Đăng ký công ty", "企業登録", "Register a company"), "/hr/signup"],
    ]],
    ["HitoGo", [[t("Giới thiệu", "HitoGoについて", "About"), "/hub"]]],
  ];
  return (
    <footer className={`${mobile ?? "hidden"} lg:block lg:pb-0 border-t border-hair bg-surface`} data-id="site-footer">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-x-4 gap-y-5 lg:gap-8 px-3 lg:px-6 py-6 lg:py-8">
        <div className="grid content-start gap-3 max-lg:col-span-2">
          <Logo />
          <p className="text-muted">{t("Tìm việc nhà máy ở Nhật đúng visa, đúng tay nghề. Miễn phí cho người lao động.", "在留資格とスキルに合う日本の工場の仕事探し。求職者は無料です。", "Plant jobs in Japan that fit your visa and skills. Free for workers.")}</p>
          <p className="t-sm text-muted">{t("Hỗ trợ tiếng Việt 7:00 đến 22:00 mỗi ngày", "ベトナム語サポート 毎日7:00〜22:00", "Vietnamese support daily, 7:00 to 22:00")}</p>
        </div>
        {cols.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="t-label mb-1">{title}</p>
            <ul>{links.map(([label, href]) => <li key={href}><Link href={href} className="link-hit text-muted hover:text-brand hover:underline underline-offset-4">{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto max-w-[1440px] border-t border-hair px-3 lg:px-6 py-3 t-sm text-muted">{t("© 2026 HitoGo, Nagoya. Công ty và số liệu trong bản demo là giả lập.", "© 2026 HitoGo、名古屋。デモ内の企業と数値は架空のものです。", "© 2026 HitoGo, Nagoya. Companies and figures in this demo are fictional.")}</p>
    </footer>
  );
}

/** `titleAs="p"` khi trong trang đã có tiêu đề h1 riêng: mỗi màn chỉ 1 h1. */
export function TopBar({ title, titleAs: Title = "h1", back, right, sub }: { title?: ReactNode; titleAs?: "h1" | "p"; back?: string | true; right?: ReactNode; sub?: ReactNode }) {
  const t = useT();
  const router = useRouter();
  return (
    <header className="sticky top-0 lg:top-14 z-20 bg-canvas mb-1">
      <div className="h-12 flex items-center gap-2 px-3 lg:px-0">
        {back ? (
          <IconButton variant="secondary" icon="arrow-left" label={t("Quay lại", "戻る")} onClick={() => (back === true ? router.back() : router.push(back))} />
        ) : (
          <Link href="/worker/jobs" className="grid size-10 shrink-0 place-items-center lg:hidden" aria-label={t("Việc làm", "求人")}><Logo compact /></Link>
        )}
        <div className="flex-1 min-w-0 px-1">
          {title && <Title className="t-sub">{title}</Title>}
          {sub && <p className="t-sm text-muted">{sub}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}

/** Chuông thông báo (mobile). Trên desktop "Thông báo" nằm trong menu avatar, nên chuông ẩn từ 1024px. */
export function BellLink() {
  const t = useT();
  const pending = usePending();
  return (
    <IconButtonLink variant="secondary" icon="bell-01" label={t(`Thông báo${pending ? `, ${pending} việc chờ bạn trả lời` : ""}`, `お知らせ${pending ? `、返答待ち${pending}件` : ""}`)} className="relative lg:hidden" href="/worker/applications">
      {pending > 0 && <span className="bell-count tnum">{pending}</span>}
    </IconButtonLink>
  );
}

/** Page wrapper: staggers [data-reveal] children on mount. */
export function Screen({ children, className = "", deps = [] }: { children: ReactNode; className?: string; deps?: unknown[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, deps);
  return <div ref={ref} className={className}>{children}</div>;
}

/**
 * Turns status changes made in the HR tab (or by the clock) into worker toasts.
 * Tracks what this tab has already shown in memory, so cross-tab rehydration can never double-fire.
 */
export function StatusNotifier() {
  const now = useNow(1000);
  const s = useApp();
  const shown = useRef<Record<string, string> | null>(null);
  useEffect(() => {
    const mine = s.apps.filter((a) => a.candidateId === "me");
    if (!shown.current) { shown.current = Object.fromEntries(mine.map((a) => [a.id, appState(a, displayStatus(a, s, now), now)])); return; }
    for (const a of mine) {
      const st = appState(a, displayStatus(a, s, now), now);
      const prev = shown.current[a.id];
      if (prev === st) continue;
      shown.current[a.id] = st;
      if (!prev) continue; // just applied — no toast
      const co = findJob(a.jobId, s.customJobs)?.company ?? tNow("Nhà máy", "工場");
      if (st === "viewed") toast(tNow(`${co} đang xem hồ sơ của bạn`, `${co}があなたの応募を確認中です`), "eye");
      if (st === "approved") toast(tNow(`${co} mời bạn phỏng vấn, đã gửi qua Zalo OA`, `${co}から面接の案内 · Zalo OAにも送信しました`), "check-verified");
      if (st === "offer") toast(tNow(`${co} muốn nhận bạn. Trả lời trong 48 giờ`, `${co}から内定が届きました。48時間以内にご回答ください`, `${co} wants to hire you. Reply within 48 hours`), "check-verified");
      if (st === "rejected") toast(tNow(`${co} đã trả lời · xem lý do và gợi ý`, `${co}から返信がありました · 理由と提案を確認`), "info-circle");
      if (st === "expired") toast(tNow(`${co} chưa trả lời sau 24h · có 3 việc gợi ý`, `${co}から24時間返信なし · おすすめの求人が3件あります`), "hourglass");
    }
  }, [now, s]);
  return null;
}
