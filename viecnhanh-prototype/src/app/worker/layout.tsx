"use client";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { loginThenReturn, useApp, useAutoReview, useHydrated } from "@vn/lib/store";
import { UiScope } from "@vn/components/UiScope";
import { SHOWCASE } from "@vn/lib/showcase";
import { useLang } from "@vn/lib/i18n";
import { BottomNav, SiteFooter, StatusNotifier, TopNav } from "@vn/components/worker/Shell";

// Routes that run full-screen (no nav): auth, onboarding, AI analysis, focused task flows.
const BARE = ["/worker/onboarding", "/worker/analyzing"];
const NO_BOTTOM_NAV = ["/worker/jobs/", "/worker/improve", "/worker/safety"];
// QC 2026-12-24 (đợt 2): điện thoại cũng có header và chân trang. Màn đã có TopBar riêng hoặc đang làm dở 1 việc thì không thêm.
const inSection = (p: string, list: string[]) => p !== "/worker/jobs/review" && list.some((x) => p === x || p.startsWith(x + "/"));
const MOBILE_HEADER = ["/worker/jobs", "/worker/applications", "/worker/ask"];
const MOBILE_FOOTER = ["/worker/jobs", "/worker/applications", "/worker/profile"];
// Guests can browse these; everything else asks to log in first and returns here afterwards.
const PUBLIC = ["/worker/jobs", "/worker/ask"];
const isPublic = (p: string) => p === "/worker" || PUBLIC.some((x) => p === x || p.startsWith(x + "/"));

export default function WorkerLayout({ children }: { children: ReactNode }) {
  const ready = useHydrated();
  useAutoReview();
  const path = usePathname();
  const router = useRouter();
  const lang = useLang();
  const auth = useApp((s) => s.auth);
  const profile = useApp((s) => s.profile);
  const bare = path === "/worker/login" || BARE.some((p) => path.startsWith(p));

  useEffect(() => {
    if (!ready) return;
    if (path === "/worker/login" || isPublic(path)) return;
    if (!auth) router.replace(loginThenReturn(path));
    else if (!profile && !path.startsWith("/worker/onboarding")) router.replace("/worker/onboarding");
  }, [ready, auth, profile, path, router]);

  const noNav = NO_BOTTOM_NAV.some((p) => path.startsWith(p));
  const footer = inSection(path, MOBILE_FOOTER);

  if (!ready) return <div className="min-h-dvh bg-canvas" data-type="base-16" />;
  const guarded = path !== "/worker/login" && !isPublic(path) && (!auth || (!profile && !path.startsWith("/worker/onboarding")));

  return (
    <UiScope role="worker" lang={lang} className="min-h-dvh bg-canvas text-fg lg:flex lg:flex-col">
      <StatusNotifier />
      {guarded ? null : bare ? (
        children
      ) : (
        <>
          <Suspense><TopNav mobile={inSection(path, MOBILE_HEADER)} /></Suspense>
          {/* QC 2026-12-24 (đợt 2): nền trắng có thành phố, nhà máy luôn dính đáy màn hình, gặp chân trang thì dừng (đợt 3) */}
          <div className={`page-skyline lg:flex-1 ${footer ? "" : "page-skyline-wide"} ${noNav ? "page-skyline-dock" : ""}`}>
          <div className="page-skyline-bg" aria-hidden data-id="page-skyline"><picture>
            <source media="(min-width: 744px)" srcSet={SHOWCASE.brand.skyline} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SHOWCASE.brand.skylineMobile} alt="" loading="lazy" className="w-full" />
          </picture></div>
          <div className="mx-auto w-full max-w-[1440px] lg:px-6">
          <main className={`flex-1 min-w-0 ${footer ? "pb-6" : noNav ? "pb-32" : "pb-28"} lg:pb-12`}>{children}</main>
          </div>
          </div>
          <SiteFooter mobile={footer ? (noNav ? "pb-44" : "pb-20") : undefined} />
        </>
      )}
      {!bare && !guarded && !noNav && <BottomNav />}
    </UiScope>
  );
}
