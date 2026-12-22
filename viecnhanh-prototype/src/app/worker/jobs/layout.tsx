"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useMemo, useState, type ReactNode } from "react";
import { Button, Icon, Sheet } from "@vn/components/ui";
import { BellLink, LangMenu, Screen, TopBar } from "@vn/components/worker/Shell";
import { JobPass } from "@vn/components/worker/Pass";
import { JobRow, Section } from "@vn/components/worker/JobRow";
import { CITIES, JLPT_SHORT, JOBS, PEERS, SKILLS, distanceKm, type Job, type SkillId, KEY_JOB_ID } from "@vn/lib/data";
import { takeHome, yen } from "@vn/lib/pay";
import { fitOf, scoreMatch, type Match } from "@vn/lib/scoring";
import { isClosed, useApp, useNow, useViewer } from "@vn/lib/store";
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
const PICK_SKILLS = (Object.keys(SKILLS) as SkillId[]).filter((k) => JOBS.some((j) => j.required.includes(k)));
const PICK_JLPT = [...new Set(JOBS.map((j) => j.jlptMin))].sort((a, b) => a - b);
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

  const all = useMemo(() => JOBS.map((j) => ({ j, m: scoreMatch(p, j, s.config.weights) })), [p, s.config.weights]);
  // Đẩy tin (L8): Tài trợ chỉ lên đầu trong nhóm cùng mức phù hợp (L2-R13), Tuyển gấp không đổi thứ tự (L2-R14).
  const sponsoredOn = (id: string) => !!s.posts[id]?.boost?.sponsored && s.posts[id]?.status === "open";
  const urgentOn = (id: string) => !!s.posts[id]?.boost?.urgent && s.posts[id]?.status === "open";
  const RANK = { great: 2, possible: 1, not: 0 } as const;
  // Guests see every job (no visa to check yet), key client first, then by take-home — tin Tài trợ có nhãn, thứ tự giữ nguyên (L2-R13.d).
  // Người đã có hồ sơ: tin sai visa bị lọc trước khi sắp → không bao giờ thấy tin Tài trợ đó (L2-R13.c).
  const legal = guest
    ? [...all].sort((a, b) => Number(b.j.id === KEY_JOB_ID) - Number(a.j.id === KEY_JOB_ID) || takeHome(b.j, true).net - takeHome(a.j, true).net)
    : all
        .filter((r) => r.m.gate.pass)
        .sort((a, b) => RANK[fitOf(b.m, s.config.threshold)] - RANK[fitOf(a.m, s.config.threshold)] || Number(sponsoredOn(b.j.id)) - Number(sponsoredOn(a.j.id)) || b.m.total - a.m.total);
  const mine = s.apps.filter((a) => a.candidateId === "me");
  const applied = new Set(mine.filter((a) => !isClosed(a, s) || a.status === "approved").map((a) => a.jobId));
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
  const needle = q.trim().toLowerCase();
  const matches = legal.filter((r) => on.every((f) => test[f](r)) && picked(r) && (!needle || `${r.j.title} ${r.j.titleEn} ${r.j.titleJa} ${r.j.company} ${CITIES[r.j.city].vi} ${CITIES[r.j.city].ja}`.toLowerCase().includes(needle)));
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
      <JobRow job={r.j} p={p} fit={fit(r.m)} now={now} applied={applied.has(r.j.id)} guest={guest} sponsored={sponsoredOn(r.j.id)} urgent={urgentOn(r.j.id)} />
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

        <div className="-mx-2 lg:mx-0 px-2 lg:px-0 mt-3 lg:mt-0 flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Lọc nhanh", "クイック絞り込み")}>
          {FILTERS.filter((f) => !guest || (f.id !== "great" && f.id !== "near")).map((f) => {
            const active = on.includes(f.id);
            return (
              <button key={f.id} className="chip pressable !h-7 !px-3 !gap-1 t-sm shrink-0" aria-pressed={active} onClick={() => setOn((x) => (active ? x.filter((y) => y !== f.id) : [...x, f.id]))}>
                {active && <Icon name="check" size={14} />}{t(f.label, f.ja, f.en)}
              </button>
            );
          })}
        </div>

        <div data-id="job-filters" className="-mx-2 lg:mx-0 px-2 lg:px-0 mt-2 flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Bộ lọc", "絞り込み", "Filters")}>
          <FilterChip label={t("Kỹ năng đặc định", "特定技能の職種", "SSW skill")} value={picks.skill} onChange={(skill) => setPicks((x) => ({ ...x, skill }))}
            options={PICK_SKILLS.map((k) => ({ value: k, label: SKILLS[k][lang] }))} />
          <FilterChip label={t("Tiếng Nhật", "日本語")} value={picks.jlpt} onChange={(jlpt) => setPicks((x) => ({ ...x, jlpt }))}
            options={PICK_JLPT.map((n) => ({ value: n, label: n === 0 ? t("Không yêu cầu", "不問", "Not required") : t(`Từ ${JLPT_SHORT[n]}`, `${JLPT_SHORT[n]}以上`, `${JLPT_SHORT[n]} or above`) }))} />
          <FilterChip label={t("Mức lương", "給与", "Pay")} value={picks.pay} onChange={(pay) => setPicks((x) => ({ ...x, pay }))}
            options={PICK_PAY.map((n) => ({ value: n, label: t(`Thực nhận từ ${yen(n)}`, `手取り${yen(n)}以上`, `Take-home from ${yen(n)}`) }))} />
          <FilterChip label={t("Làm thêm giờ", "残業", "Overtime")} value={picks.ot} onChange={(ot) => setPicks((x) => ({ ...x, ot }))}
            options={[
              { value: "low" as const, label: t("Dưới 15 giờ/tháng", "月15時間未満", "Under 15 hrs/mo") },
              { value: "mid" as const, label: t("15–24 giờ/tháng", "月15〜24時間", "15–24 hrs/mo") },
              { value: "high" as const, label: t("Từ 25 giờ/tháng", "月25時間以上", "25+ hrs/mo") },
            ]} />
        </div>

        {searching ? (
          <Section title={t("Kết quả", "検索結果")} count={matches.length}>
            {matches.length ? matches.map(row) : (
              <div className="card-flat p-5 grid gap-3 col-span-full" role="status">
                <p className="t-sub">{t("Chưa có việc khớp bộ lọc", "条件に合う求人がありません")}</p>
                <p className="text-muted">{t("Bỏ bớt bộ lọc hoặc thử từ khác.", "条件を減らすか、別のキーワードをお試しください。")}</p>
                <Button variant="secondary" onClick={() => { setOn([]); setPicks({}); setQ(""); }}>{t("Xoá bộ lọc", "条件をクリア")}</Button>
              </div>
            )}
          </Section>
        ) : legal.length === 0 ? (
          <section className="card-flat p-5 grid gap-3 mt-6" role="status">
            <h2 className="t-sub">{t("Chưa có việc phù hợp với visa hiện tại", "現在の在留資格に合う求人はまだありません")}</h2>
            <p className="text-muted">{t("Kiểm tra lại thông tin visa và tay nghề trong hồ sơ.", "プロフィールの在留資格とスキルをご確認ください。")}</p>
            <Link href="/worker/onboarding?edit=1" className="btn btn-secondary pressable">{t("Kiểm tra hồ sơ", "プロフィールを確認")}</Link>
          </section>
        ) : (
          <>
            {!guest && s.profile && <div className="mt-6"><OpportunityMap compact /></div>}
            <Section title={guest ? t("Việc làm thu nhập tốt", "高収入の求人", "Well-paid jobs") : t("Việc phù hợp nhất với bạn", "最もあなたに合う求人")}>
              <div className="col-span-full">{(sponsoredOn(top.j.id) || urgentOn(top.j.id)) && <p className="mb-2 flex gap-1.5 t-sm">{sponsoredOn(top.j.id) && <span data-id="badge-sponsored" className="rounded-full border border-hair px-2 py-0.5 font-medium">{t("Tài trợ", "スポンサー", "Sponsored")}</span>}{urgentOn(top.j.id) && <span data-id="badge-urgent" className="rounded-full bg-brand-soft text-brand px-2 py-0.5 font-semibold">{t("Tuyển gấp", "急募", "Urgent")}</span>}</p>}<JobPass job={top.j} p={p} m={top.m} fit={fit(top.m)} now={now} applied={applied.has(top.j.id)} guest={guest} /></div>
              {best.map(row)}
            </Section>
            {nearby.length > 0 && <Section title={t(`Gần chỗ bạn ở · dưới ${NEAR_KM} km`, `自宅から${NEAR_KM}km以内`)}>{nearby.map(row)}</Section>}
            {fresh.length > 0 && <Section title={t("Nhà máy mới đang tuyển gấp", "新工場・急募")}>{fresh.map(row)}</Section>}
            {rest.length > 0 && <Section title={t("Việc khác trong ngành", "同じ分野のその他の求人")}>{rest.map(row)}</Section>}
          </>
        )}

        <p className="t-sm text-muted mt-6">{t("Lương và mốc thời gian là ước tính. Bạn luôn là người quyết định ứng tuyển.", "給与と日程は目安です。応募するかどうかはいつもあなたが決めます。")}</p>
      </div>
    </Screen>
  );
}

/** Chip mở sheet chọn 1 giá trị; chọn lại giá trị đang chọn hoặc "Tất cả" = bỏ lọc. */
function FilterChip<T extends string | number>({ label, value, options, onChange }: { label: string; value: T | undefined; options: { value: T; label: string }[]; onChange: (v: T | undefined) => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  const pick = (v: T | undefined) => { onChange(v); setOpen(false); };
  return (
    <>
      <button type="button" className="chip pressable !h-7 !px-3 !gap-1 t-sm shrink-0" aria-haspopup="dialog" aria-expanded={open} aria-pressed={!!current} aria-label={current ? `${label}: ${current.label}` : label} onClick={() => setOpen(true)}>
        {current?.label ?? label}<Icon name="chevron-down" size={14} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <div role="radiogroup" aria-label={label} className="grid gap-1">
          {[{ value: undefined, label: t("Tất cả", "すべて", "All") }, ...options].map((o) => (
            <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} className="pressable flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-pale" onClick={() => pick(o.value === value ? undefined : o.value)}>
              <span className="flex-1">{o.label}</span>
              {o.value === value && <Icon name="check" size={18} className="text-brand" />}
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}
