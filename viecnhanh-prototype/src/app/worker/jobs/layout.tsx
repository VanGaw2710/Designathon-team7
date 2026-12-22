"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type ReactNode } from "react";
import { ButtonLink, Button, Chip, FilterPicker, EmptyState } from "@vn/components/ui";
import { BellLink, LangMenu, Screen, TopBar } from "@vn/components/worker/Shell";
import { JobSection, JobSummaryCard } from "@vn/components/JobSummaryCard";
import { CITIES, JLPT_SHORT, PEERS, SKILLS, distanceKm, type Job, type SkillId, KEY_JOB_ID } from "@vn/lib/data";
import { takeHome, yen } from "@vn/lib/pay";
import { fitOf, scoreMatch, type Match } from "@vn/lib/scoring";
import { matchesQuery } from "@vn/lib/search";
import { useApp, useJobs, useNow, useViewer } from "@vn/lib/store";
import { useLang, useT } from "@vn/lib/i18n";
import { OpportunityMap } from "@vn/components/worker/OpportunityMap";

/** Home = full-width list with a right rail (page.tsx). Detail = full width, no narrow list beside it. */
export default function JobsLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const detail = path !== "/worker/jobs";
  if (detail) return <>{children}</>;
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
      <Suspense><JobList /></Suspense>
      <aside className="hidden lg:block pt-6">{children}</aside>
    </div>
  );
}

const FILTERS = [
  { id: "great", label: "Rất phù hợp", en: "Great fit", ja: "高い適合" },
  { id: "dorm", label: "Có ký túc xá", en: "Dorm available", ja: "寮あり" },
  { id: "day", label: "Ca ngày", en: "Day shift", ja: "日勤" },
  { id: "near", label: "Gần tôi", en: "Near me", ja: "近い" },
  { id: "peers", label: "Có người Việt", en: "Vietnamese staff", ja: "ベトナム人在籍" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];
const NEAR_KM = 15;

/** QC 2026-12-22: 4 bộ lọc chọn giá trị, đặt ngay trên nhóm việc đầu tiên. Giá trị kỹ năng / tiếng Nhật lấy từ tin đang có để không ra lựa chọn rỗng. */
const PICK_PAY = [180000, 200000, 220000];
const PICK_OT = { low: [0, 14], mid: [15, 24], high: [25, Infinity] } as const;
type Picks = { skill?: SkillId; jlpt?: number; pay?: number; ot?: keyof typeof PICK_OT };

function JobList() {
  const t = useT();
  const lang = useLang();
  const params = useSearchParams();
  const s = useApp();
  const { p, guest } = useViewer();
  const now = useNow(60000);
  const router = useRouter();
  const [picks, setPicks] = useState<Picks>({});
  // Từ khoá nằm trên URL (?q=) để ô tìm ở header (desktop) và ô tìm trong trang (mobile) dùng chung.
  const q = params.get("q") ?? "";
  const setQ = (v: string) => router.replace(`/worker/jobs${v.trim() ? `?q=${encodeURIComponent(v)}` : ""}`, { scroll: false });
  const [on, setOn] = useState<FilterId[]>([]);
  const rescored = params.get("rescored");

  const jobs = useJobs();
  const PICK_SKILLS = (Object.keys(SKILLS) as SkillId[]).filter((k) => jobs.some((j) => j.required.includes(k)));
  const PICK_JLPT = [...new Set(jobs.map((j) => j.jlptMin))].sort((a, b) => a - b);
  const all = useMemo(() => jobs.map((j) => ({ j, m: scoreMatch(p, j, s.config.weights) })), [jobs, p, s.config.weights]);
  // Đẩy tin (L8): Tài trợ chỉ lên đầu trong nhóm cùng mức phù hợp (L2-R13), Tuyển gấp không đổi thứ tự (L2-R14).
  const sponsoredOn = (id: string) => !!s.posts[id]?.boost?.sponsored && s.posts[id]?.status === "open";
  const RANK = { great: 2, possible: 1, not: 0 } as const;
  // Guests see every job (no visa to check yet), key client first, then by take-home — tin Tài trợ có nhãn, thứ tự giữ nguyên (L2-R13.d).
  // Người đã có hồ sơ: tin sai visa bị lọc trước khi sắp → không bao giờ thấy tin Tài trợ đó (L2-R13.c).
  const legal = guest
    ? [...all].sort((a, b) => Number(b.j.id === KEY_JOB_ID) - Number(a.j.id === KEY_JOB_ID) || takeHome(b.j, true).net - takeHome(a.j, true).net)
    : all
        .filter((r) => r.m.gate.pass)
        .sort((a, b) => RANK[fitOf(b.m, s.config.threshold)] - RANK[fitOf(a.m, s.config.threshold)] || Number(sponsoredOn(b.j.id)) - Number(sponsoredOn(a.j.id)) || b.m.total - a.m.total);
  const fit = (m: Match) => fitOf(m, s.config.threshold);
  const near = (j: Job) => distanceKm(p.city, j.city) <= NEAR_KM;

  const test: Record<FilterId, (r: { j: Job; m: Match }) => boolean> = {
    great: (r) => fit(r.m) === "great",
    dorm: (r) => r.j.dorm !== null,
    day: (r) => r.j.shift === "day",
    near: (r) => near(r.j),
    peers: (r) => !!PEERS[r.j.id],
  };
  const picked = (r: { j: Job }) =>
    (!picks.skill || r.j.required.includes(picks.skill)) &&
    (picks.jlpt === undefined || r.j.jlptMin === picks.jlpt) &&
    (!picks.pay || takeHome(r.j, p.relocate).net >= picks.pay) &&
    (!picks.ot || (r.j.otHours >= PICK_OT[picks.ot][0] && r.j.otHours <= PICK_OT[picks.ot][1]));
  const needle = q.trim();
  const matches = legal.filter((r) => on.every((f) => test[f](r)) && picked(r) && (!needle || matchesQuery(`${r.j.title} ${r.j.titleEn} ${r.j.titleJa} ${r.j.company} ${CITIES[r.j.city].vi} ${CITIES[r.j.city].ja}`, needle)));
  const searching = !!needle || on.length > 0 || Object.values(picks).some((v) => v !== undefined);

  // Sections: each job appears once, in the first group it fits.
  const top = legal[0];
  const used = new Set<string>(top ? [top.j.id] : []);
  const take = (pred: (r: (typeof legal)[number]) => boolean) => legal.filter((r) => !used.has(r.j.id) && pred(r)).map((r) => (used.add(r.j.id), r));
  const best = guest ? [] : take((r) => fit(r.m) === "great");
  const nearby = guest ? [] : take((r) => near(r.j));
  const fresh = take((r) => !!r.j.isNewPlant);
  const rest = take(() => true);

  const row = (r: (typeof legal)[number]) => (
    <div key={r.j.id} className={rescored === r.j.id ? "rounded-[26px] ring-4 ring-[var(--color-border-accent-solid)]" : ""}>
      <JobSummaryCard job={r.j} dorm={p.relocate} fit={guest ? undefined : fit(r.m)} />
    </div>
  );

  return (
    <Screen>
      <TopBar title={guest ? t("Việc làm tại Aichi", "愛知県の求人") : t("Việc phù hợp với bạn", "あなたに合う求人")} sub={guest ? t("Lương thực nhận rõ ràng", "手取りが明確") : t(`Chào ${p.name.split(" ").slice(-2).join(" ")} · ${CITIES[p.city].vi}, Aichi`, `こんにちは、${p.name.split(" ").slice(-2).join(" ")}さん · 愛知県${CITIES[p.city].ja}`)} right={<><LangMenu compact />{!guest && <BellLink />}</>} />
      <div className="px-2 lg:px-0 pb-6">
        {/* QC 2026-12-22: bỏ khối mời đăng nhập ở đầu danh sách — khách đăng nhập ở tab Tôi, cột phải (desktop) và nút ứng tuyển */}
        <form className="lg:hidden flex items-center gap-2 rounded-full border border-[var(--c-input-border)] bg-surface px-4 h-12 focus-within:ring-2 focus-within:ring-[var(--color-border-accent-solid)]" role="search" onSubmit={(e) => e.preventDefault()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted shrink-0" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>
          <label htmlFor="job-q" className="sr-only">{t("Tìm việc", "求人を検索")}</label>
          <input id="job-q" className="flex-1 min-w-0 bg-transparent outline-none text-[16px]" placeholder={t("Tìm theo nghề, công ty, thành phố…", "職種・会社・市町村で検索…")} value={q} onChange={(e) => setQ(e.target.value)} />
        </form>

        <div className="-mx-2 lg:mx-0 px-2 lg:px-0 mt-2 py-1 lg:mt-0 lg:py-0 flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Lọc nhanh", "クイック絞り込み")}>
          {FILTERS.filter((f) => !guest || (f.id !== "great" && f.id !== "near")).map((f) => {
            const active = on.includes(f.id);
            return (
              <Chip key={f.id} size="xs" className="shrink-0" selected={active} icon={active ? "check" : undefined} onClick={() => setOn((x) => (active ? x.filter((y) => y !== f.id) : [...x, f.id]))}>
                {t(f.label, f.ja, f.en)}
              </Chip>
            );
          })}
        </div>

        <div data-id="job-filters" className="-mx-2 lg:mx-0 px-2 lg:px-0 -mb-1 py-1 lg:mt-2 lg:mb-0 lg:py-0 flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Bộ lọc", "絞り込み", "Filters")}>
          <FilterPicker label={t("Kỹ năng đặc định", "特定技能の職種", "SSW skill")} value={picks.skill} onChange={(skill) => setPicks((x) => ({ ...x, skill }))}
            options={PICK_SKILLS.map((k) => ({ value: k, label: SKILLS[k][lang] }))} />
          <FilterPicker label={t("Tiếng Nhật", "日本語")} value={picks.jlpt} onChange={(jlpt) => setPicks((x) => ({ ...x, jlpt }))}
            options={PICK_JLPT.map((n) => ({ value: n, label: n === 0 ? t("Không yêu cầu", "不問", "Not required") : t(`Từ ${JLPT_SHORT[n]}`, `${JLPT_SHORT[n]}以上`, `${JLPT_SHORT[n]} or above`) }))} />
          <FilterPicker label={t("Mức lương", "給与", "Pay")} value={picks.pay} onChange={(pay) => setPicks((x) => ({ ...x, pay }))}
            options={PICK_PAY.map((n) => ({ value: n, label: t(`Thực nhận từ ${yen(n)}`, `手取り${yen(n)}以上`, `Take-home from ${yen(n)}`) }))} />
          <FilterPicker label={t("Làm thêm giờ", "残業", "Overtime")} value={picks.ot} onChange={(ot) => setPicks((x) => ({ ...x, ot }))}
            options={[
              { value: "low" as const, label: t("Dưới 15 giờ/tháng", "月15時間未満", "Under 15 hrs/mo") },
              { value: "mid" as const, label: t("15–24 giờ/tháng", "月15〜24時間", "15–24 hrs/mo") },
              { value: "high" as const, label: t("Từ 25 giờ/tháng", "月25時間以上", "25+ hrs/mo") },
            ]} />
        </div>

        {searching ? (
          <JobSection title={t("Kết quả", "検索結果")} count={matches.length}>
            {matches.length ? matches.map(row) : (
              <EmptyState live className="col-span-full" icon="search-md" title={t("Chưa có việc khớp bộ lọc", "条件に合う求人がありません")} action={<Button variant="secondary" onClick={() => { setOn([]); setPicks({}); setQ(""); }}>{t("Xoá bộ lọc", "条件をクリア")}</Button>}>
                {t("Bỏ bớt bộ lọc hoặc thử từ khác.", "条件を減らすか、別のキーワードをお試しください。")}
              </EmptyState>
            )}
          </JobSection>
        ) : legal.length === 0 ? (
          <EmptyState as="section" titleAs="h2" className="mt-6" icon="passport" title={t("Chưa có việc phù hợp với visa hiện tại", "現在の在留資格に合う求人はまだありません")} action={<ButtonLink variant="secondary" href="/worker/onboarding?edit=1">{t("Kiểm tra hồ sơ", "プロフィールを確認")}</ButtonLink>}>
            {t("Kiểm tra lại thông tin visa và tay nghề trong hồ sơ.", "プロフィールの在留資格とスキルをご確認ください。")}
          </EmptyState>
        ) : (
          <>
            {!guest && s.profile && <div className="mt-6"><OpportunityMap compact /></div>}
            <JobSection title={guest ? t("Việc làm thu nhập tốt", "高収入の求人", "Well-paid jobs") : t("Việc phù hợp nhất với bạn", "最もあなたに合う求人")}>
              <div className="col-span-full"><JobSummaryCard variant="featured" job={top.j} dorm={p.relocate} viewer={p} fit={guest ? undefined : fit(top.m)} now={now} /></div>
              {best.map(row)}
            </JobSection>
            {nearby.length > 0 && <JobSection title={t(`Gần chỗ bạn ở · dưới ${NEAR_KM} km`, `自宅から${NEAR_KM}km以内`)}>{nearby.map(row)}</JobSection>}
            {fresh.length > 0 && <JobSection title={t("Nhà máy mới đang tuyển gấp", "新工場・急募")}>{fresh.map(row)}</JobSection>}
            {rest.length > 0 && <JobSection title={t("Việc khác trong ngành", "同じ分野のその他の求人")}>{rest.map(row)}</JobSection>}
          </>
        )}

        <p className="t-sm text-muted mt-6">{t("Lương và mốc thời gian là ước tính. Bạn luôn là người quyết định ứng tuyển.", "給与と日程は目安です。応募するかどうかはいつもあなたが決めます。")}</p>
      </div>
    </Screen>
  );
}
