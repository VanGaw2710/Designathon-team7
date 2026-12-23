"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Button, Chip, EmptyState, FilterPicker, IconButton, Segmented } from "@vn/components/ui";
import { Input, Select } from "@vn/components/Field";
import { DataScreen, useScreenState } from "@vn/components/ScreenState";
import { Screen } from "@vn/components/worker/Shell";
import { OfferBanner, OfferSheet } from "@vn/components/worker/Offer";
import { JobMap } from "@vn/components/worker/JobMap";
import { JobsHome } from "@vn/components/worker/JobsHome";
import { JobSummaryCard } from "@vn/components/JobSummaryCard";
import { JobPreview } from "@vn/components/worker/JobPreview";
import { CITIES, JLPT_SHORT, SKILLS, kmFromHome, prefName, type SkillId } from "@vn/lib/data";
import { postedDaysOf, prefOf } from "@vn/lib/job-facts";
import { isListUrl, jobsUrl, useSearchText } from "@vn/lib/jobs-url";
import { takeHome, yen } from "@vn/lib/pay";
import { NEAR_KM, matchChips } from "@vn/lib/scoring";
import { matchesQuery } from "@vn/lib/search";
import { useRankedJobs, type Ranked } from "@vn/lib/rank";
import { simNow, useApp, useJobs, useViewer } from "@vn/lib/store";
import { useLang, useT } from "@vn/lib/i18n";

/** /worker/jobs = Trang chủ. Có từ khoá, bộ lọc, danh mục hay bản đồ trên URL = Danh sách (lib/jobs-url.ts).
    Danh sách ở màn rộng: thẻ bên trái, khung xem trước bên phải. Chi tiết và màn nộp nhiều việc dùng cả bề ngang. */
export default function JobsLayout({ children }: { children: ReactNode }) {
  if (usePathname() !== "/worker/jobs") return <>{children}</>;
  return <Suspense><Jobs aside={children} /></Suspense>;
}

type ToggleId = "fit" | "visa" | "jp" | "pay" | "near" | "dorm" | "day" | "nojp";
type Sort = "fit" | "pay" | "new" | "near";
const PICK_PAY = [180000, 200000, 220000];
const PICK_OT = { low: [0, 14], mid: [15, 24], high: [25, Infinity] } as const;
/** Danh sách dài: hiện từng đợt để người dùng không phải cuộn mãi. */
const PAGE = 12;

function Jobs({ aside }: { aside: ReactNode }) {
  const t = useT();
  const lang = useLang();
  const params = useSearchParams();
  const router = useRouter();
  const { p, guest } = useViewer();
  const jobs = useJobs();
  const ranked = useRankedJobs();
  const screen = useScreenState();
  const posts = useApp((s) => s.posts);
  const clock = useApp((s) => s.clock);
  const speed = useApp((s) => s.config.speed);
  const [shown, setShown] = useState(PAGE);
  const [openId, setOpenId] = useState<string>();

  const list = isListUrl(params);
  const go = (patch: Parameters<typeof jobsUrl>[0]) => (list ? router.replace : router.push)(jobsUrl(patch, params), { scroll: false });
  const q = params.get("q") ?? "";
  const [text, setText] = useSearchText(q, (v) => go({ q: v || undefined, list: "1" }));
  const on = (params.get("f") ?? "").split(",").filter(Boolean) as ToggleId[];
  const skill = (params.get("skill") ?? undefined) as SkillId | undefined;
  const jlpt = params.get("jlpt") ? Number(params.get("jlpt")) : undefined;
  const pay = Number(params.get("pay")) || undefined;
  const ot = (params.get("ot") ?? undefined) as keyof typeof PICK_OT | undefined;
  const pref = params.get("pref") ?? undefined;
  const view = params.get("view") === "map" ? "map" : "list";
  const sort = (params.get("sort") ?? (guest ? "pay" : "fit")) as Sort;
  const rescored = params.get("rescored");
  const ssw = p.visa.startsWith("ssw");

  const chips: { id: ToggleId; label: string; hide?: boolean; test: (r: Ranked) => boolean }[] = [
    { id: "fit", label: t("Đủ điều kiện", "条件を満たす", "I qualify"), hide: guest, test: (r) => matchChips(p, r.j, r.m).every((c) => c.ok) },
    { id: "visa", label: ssw ? t("Hợp visa Tokutei", "特定技能で就労可", "Fits SSW visa") : t("Hợp visa của bạn", "在留資格に適合", "Fits your visa"), hide: guest, test: (r) => r.m.gate.pass },
    { id: "jp", label: t(`Hợp tiếng Nhật ${JLPT_SHORT[p.jlpt]}`, `日本語${JLPT_SHORT[p.jlpt]}で応募可`, `Fits Japanese ${JLPT_SHORT[p.jlpt]}`), hide: guest || p.jlpt === 0, test: (r) => r.j.jlptMin <= p.jlpt },
    { id: "dorm", label: t("Có ký túc xá", "寮あり", "Dorm available"), test: (r) => r.j.dorm !== null },
    { id: "day", label: t("Ca ngày", "日勤", "Day shift"), test: (r) => r.j.shift === "day" },
    { id: "pay", label: t(`Về tay từ ${yen(200000)}`, `手取り${yen(200000)}以上`, `Take-home from ${yen(200000)}`), test: (r) => takeHome(r.j, p.relocate).net >= 200000 },
    { id: "near", label: t("Gần tôi", "近い", "Near me"), hide: guest || !p.city, test: (r) => (kmFromHome(p, r.j) ?? Infinity) <= NEAR_KM },
    { id: "nojp", label: t("Tiếng Nhật N5 trở xuống", "日本語N5以下", "Japanese N5 or less"), test: (r) => r.j.jlptMin <= 1 },
  ];
  const visible = chips.filter((c) => !c.hide);
  // Hàng chip ở trang chủ: khách thấy điều kiện phổ biến, đã đăng nhập thì thấy tiêu chí lấy từ hồ sơ (QC 2026-12-24)
  const chipLink = (c: { id: ToggleId; label: string }) => ({ id: c.id, label: c.label, href: jobsUrl({ f: c.id }) });
  const mine: ToggleId[] = ["visa", "jp", "near", ...(p.relocate ? ["dorm" as const] : [])];
  const quick = guest ? visible.map(chipLink) : [
    ...(Object.keys(p.skills) as SkillId[]).map((k) => ({ id: k as string, label: t(`${SKILLS[k].vi} ${p.skills[k] || "<1"} năm`, `${SKILLS[k].ja} ${p.skills[k] || "1未満"}年`, `${SKILLS[k].en} ${p.skills[k] || "<1"} yr`), href: jobsUrl({ skill: k }) })),
    ...visible.filter((c) => mine.includes(c.id)).map((c) => chipLink(c.id === "near" && p.city ? { ...c, label: t(`Gần ${CITIES[p.city].vi.replace("-shi", "")}`, `${CITIES[p.city].ja}の近く`, `Near ${CITIES[p.city].vi.replace("-shi", "")}`) } : c)),
  ];
  const key = params.toString();
  const rows = useMemo(() => {
    const needle = q.trim();
    const now = simNow(clock, speed);
    const out = ranked.filter((r) =>
      chips.every((c) => !on.includes(c.id) || c.test(r)) &&
      (!skill || r.j.required.includes(skill)) &&
      (jlpt === undefined || r.j.jlptMin === jlpt) &&
      (!pay || takeHome(r.j, p.relocate).net >= pay) &&
      (!ot || (r.j.otHours >= PICK_OT[ot][0] && r.j.otHours <= PICK_OT[ot][1])) &&
      (!pref || prefOf(r.j) === pref) &&
      (!needle || matchesQuery(`${r.j.title} ${r.j.titleEn} ${r.j.titleJa} ${r.j.company} ${CITIES[r.j.city].vi} ${CITIES[r.j.city].ja} ${CITIES[r.j.city].pref}`, needle)));
    const by: Record<Sort, ((r: Ranked) => number) | null> = {
      fit: null,
      pay: (r) => -takeHome(r.j, p.relocate).net,
      new: (r) => postedDaysOf(r.j, now, posts[r.j.id]?.createdAt),
      near: (r) => kmFromHome(p, r.j) ?? Infinity,
    };
    const f = by[sort];
    return f ? out.sort((a, b) => f(a) - f(b) || 0) : out;
  }, [ranked, key, guest, p, posts, clock, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setShown(PAGE); setOpenId(undefined); }, [key]);
  const nFilters = on.length + [skill, jlpt, pay, ot, pref].filter((v) => v !== undefined).length;
  const current = rows.find((r) => r.j.id === openId) ?? rows[0];
  const clear = () => go({ q: undefined, f: undefined, skill: undefined, jlpt: undefined, pay: undefined, ot: undefined, pref: undefined, list: "1" });

  const jlpts = [...new Set(jobs.map((j) => j.jlptMin))].sort((a, b) => a - b);
  const skills = (Object.keys(SKILLS) as SkillId[]).filter((k) => jobs.some((j) => j.required.includes(k)));
  const prefs = [...new Set(jobs.map(prefOf))];
  const given = p.name.split(" ").at(-1) ?? "";
  const heading = q.trim() ? t(`Kết quả cho “${q.trim()}”`, `「${q.trim()}」の検索結果`, `Results for “${q.trim()}”`)
    : skill && SKILLS[skill] ? t(`Việc ${/^[A-ZĐ]{2}/.test(SKILLS[skill].vi) ? SKILLS[skill].vi : SKILLS[skill].vi.charAt(0).toLowerCase() + SKILLS[skill].vi.slice(1)}`, `${SKILLS[skill].ja}の求人`, `${SKILLS[skill].en} jobs`)
    : pref ? t(`Việc ở ${prefName(pref, false)}`, `${prefName(pref, true)}の求人`, `Jobs in ${prefName(pref, false)}`)
    : t("Danh sách việc làm", "求人一覧", "All jobs");
  const nothing = (
    <EmptyState live icon="search-md" title={t("Chưa có việc khớp bộ lọc", "条件に合う求人がありません", "No jobs match your filters")} action={<Button variant="secondary" onClick={clear}>{t("Xoá bộ lọc", "条件をクリア", "Clear filters")}</Button>}>
      {t("Bỏ bớt bộ lọc hoặc thử từ khác.", "条件を減らすか、別のキーワードをお試しください。", "Remove a filter or try another word.")}
    </EmptyState>
  );

  return (
    <Screen className="px-3 lg:px-0 pt-2.5 lg:pt-4 pb-4 grid grid-cols-1 gap-2.5">
      <OfferSheet />
      {!list && (
        <header className="flex items-center justify-between gap-3">
          <h1 className="t-h3 min-w-0">
            {guest
              ? <>{t("Tìm ", "あなたに合う", "Find a ")}<span className="t-key">{t("việc tốt", "仕事", "good job")}</span>{t(" ở Nhật", "を探そう", " in Japan")}</>
              : lang === "ja"
                ? <><span className="t-key" lang="vi">{given}</span>さん、今日もいい仕事を</>
                : <>{t("Chào ", "", "Hi ")}<span className="t-key">{given},</span> {t("tìm việc tốt hôm nay", "", "find a good job today")}</>}
          </h1>
        </header>
      )}
      {!list && <div className="hidden lg:block">{aside}</div>}
      <form className="lg:hidden flex items-center gap-1.5" role="search" onSubmit={(e) => e.preventDefault()}>
        {list && <IconButton icon="arrow-left" className="-ml-2" label={t("Về trang chủ", "ホームへ戻る", "Back to home")} onClick={() => router.push("/worker/jobs")} />}
        <div className="flex-1 min-w-0"><Input icon="search-md" aria-label={t("Tìm việc", "求人を検索", "Search jobs")} placeholder={t("Nghề, công ty, thành phố", "職種・会社・市町村", "Job, company, city")} value={text} onChange={(e) => setText(e.target.value)} /></div>
      </form>
      <OfferBanner />

      {!list ? (
        <DataScreen state={screen} isEmpty={!ranked.length} empty={nothing} rowClass="h-40"><JobsHome ranked={ranked} quick={quick} /></DataScreen>
      ) : (
        <>
          {/* QC 2026-12-24: bộ lọc nằm dưới tiêu đề */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="min-w-0"><h1 className="t-sub">{heading}</h1><p className="t-sm text-muted" role="status">{t(`${rows.length} việc`, `${rows.length}件`, `${rows.length} jobs`)}</p></div>
            <div className="flex items-center gap-2">
              <Select size="md" className="!w-auto t-sm" aria-label={t("Sắp xếp", "並び順", "Sort")} value={sort} onChange={(e) => go({ sort: e.target.value, list: "1" })} data-id="job-sort">
                {!guest && <option value="fit">{t("Hợp nhất", "条件に合う順", "Best match")}</option>}
                <option value="pay">{t("Lương cao", "給与が高い順", "Highest pay")}</option>
                <option value="new">{t("Mới đăng", "新着順", "Newest")}</option>
                {!guest && !!p.city && <option value="near">{t("Gần nhất", "近い順", "Nearest")}</option>}
              </Select>
              <div className="w-[184px]"><Segmented label={t("Cách xem", "表示方法", "View")} value={view} onChange={(v) => go({ view: v === "map" ? "map" : undefined, list: "1" })} options={[
                { value: "list", label: t("Danh sách", "リスト", "List") },
                { value: "map", label: t("Bản đồ", "地図", "Map") },
              ]} /></div>
            </div>
          </div>
          <div data-id="job-filters" className="-mx-3 lg:mx-0 px-3 lg:px-0 py-1.5 -my-1.5 flex gap-x-2 gap-y-3 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar" role="group" aria-label={t("Bộ lọc", "絞り込み", "Filters")}>
            {nFilters > 0 && <Chip className="shrink-0 text-brand font-semibold" icon="x-medium" onClick={clear} data-id="btn-clear-filters">{t(`Xoá lọc (${nFilters})`, `条件をクリア（${nFilters}）`, `Clear (${nFilters})`)}</Chip>}
            {visible.map((c) => {
              const sel = on.includes(c.id);
              return <Chip key={c.id} className="shrink-0" selected={sel} icon={sel ? "check" : undefined} onClick={() => go({ f: (sel ? on.filter((y) => y !== c.id) : [...on, c.id]).join(",") || undefined, list: "1" })}>{c.label}</Chip>;
            })}
            <FilterPicker label={t("Kỹ năng", "職種", "Skill")} value={skill} onChange={(v) => go({ skill: v, list: "1" })} options={skills.map((k) => ({ value: k, label: SKILLS[k][lang] }))} />
            <FilterPicker label={t("Tỉnh", "エリア", "Prefecture")} value={pref} onChange={(v) => go({ pref: v, list: "1" })} options={prefs.map((k) => ({ value: k, label: prefName(k, lang === "ja") }))} />
            <FilterPicker label={t("Tiếng Nhật", "日本語", "Japanese")} value={jlpt} onChange={(v) => go({ jlpt: v?.toString(), list: "1" })}
              options={jlpts.map((n) => ({ value: n, label: n === 0 ? t("Không yêu cầu", "不問", "Not required") : t(`Từ ${JLPT_SHORT[n]}`, `${JLPT_SHORT[n]}以上`, `${JLPT_SHORT[n]} or above`) }))} />
            <FilterPicker label={t("Mức lương", "給与", "Pay")} value={pay} onChange={(v) => go({ pay: v?.toString(), list: "1" })}
              options={PICK_PAY.map((n) => ({ value: n, label: t(`Về tay từ ${yen(n)}`, `手取り${yen(n)}以上`, `Take-home from ${yen(n)}`) }))} />
            <FilterPicker label={t("Làm thêm giờ", "残業", "Overtime")} value={ot} onChange={(v) => go({ ot: v, list: "1" })}
              options={[
                { value: "low" as const, label: t("Dưới 15 giờ/tháng", "月15時間未満", "Under 15 hrs/mo") },
                { value: "mid" as const, label: t("15 đến 24 giờ/tháng", "月15〜24時間", "15 to 24 hrs/mo") },
                { value: "high" as const, label: t("Từ 25 giờ/tháng", "月25時間以上", "25+ hrs/mo") },
              ]} />
          </div>

          <DataScreen state={screen} isEmpty={!rows.length} empty={nothing} rowClass="h-40">
            {view === "map" ? <JobMap rows={rows} dorm={p.relocate} /> : (
              <div className="job-split">
                <div className="grid grid-cols-1 gap-2 content-start min-w-0">
                  {rows.slice(0, shown).map((r) => (
                    <div key={r.j.id} className={`min-w-0 ${rescored === r.j.id ? "rounded-2xl ring-3 ring-[var(--color-border-accent-solid)]" : ""}`}>
                      <JobSummaryCard job={r.j} dorm={p.relocate} selected={r.j.id === current?.j.id} onSelect={() => setOpenId(r.j.id)} />
                    </div>
                  ))}
                  {rows.length > shown && <Button block variant="secondary" onClick={() => setShown((n) => n + PAGE)}>{t(`Xem thêm ${Math.min(PAGE, rows.length - shown)} việc`, `さらに${Math.min(PAGE, rows.length - shown)}件を見る`, `Show ${Math.min(PAGE, rows.length - shown)} more`)}</Button>}
                  <p className="t-sm text-muted">{t("Lương là số ước tính. Bạn luôn là người quyết định nộp việc nào.", "給与は目安です。応募するかどうかはあなたが決めます。", "Pay is an estimate. You always decide where to apply.")}</p>
                </div>
                {current && <aside className="job-dock" aria-live="polite"><JobPreview key={current.j.id} r={current} dorm={p.relocate && current.j.dorm !== null} /></aside>}
              </div>
            )}
          </DataScreen>
        </>
      )}
    </Screen>
  );
}
