"use client";
// Thẻ việc: 1 kiểu cho danh sách, trang chủ, câu trả lời của AI, bản đồ và bản xem trước của HR.
// Tài liệu: context/other/ds-kintra-the-viec.md
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CERTS, CITIES, JLPT_SHORT, JOBS, SKILLS, VISAS, prefName, type Job, type SkillId } from "@vn/lib/data";
import { useLang, useT, type WLang } from "@vn/lib/i18n";
import { isHot, prefOf, stationName, useJobFacts, type JobFacts } from "@vn/lib/job-facts";
import { shiftLabel } from "@vn/lib/labels";
import { takeHome, yen } from "@vn/lib/pay";
import { visasFor } from "@vn/lib/scoring";
import { SHOWCASE } from "@vn/lib/showcase";
import { isClosed, useApp, useViewer } from "@vn/lib/store";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { IconButton } from "./Button";
import { CriteriaTags, criteriaOf } from "./Criteria";
import { Icon, type IconBase } from "./Icon";

/** Logo công ty của 1 tin; tin HR mới đăng lấy logo từ tin khác của cùng công ty. Chưa có thì hiện chữ cái đầu. */
export function CompanyLogo({ job }: { job: Job }) {
  const src = SHOWCASE.logos[job.id] ?? SHOWCASE.logos[JOBS.find((j) => j.company === job.company)?.id ?? ""];
  return <Avatar shape="square" size="md" name={job.company} src={src} className="self-start" />;
}

/* Mỗi việc 1 ảnh minh hoạ riêng (tạo bằng AI, công ty là giả lập), nằm ở kho Design System (/assets/…), khai link ở public/showcase/manifest.json. Tin HR mới đăng thì mượn ảnh cùng nghề. */
const COVER_BY_SKILL = { cnc_lathe: "mikawa-cnc", cnc_mill: "kariya-mill", welding: "okazaki-weld", forklift_op: "anjo-forklift", assembly: "toyota-assy", qc: "chiryu-qc", molding: "toyohashi-mold", painting: "toyota-paint", packing: "obu-pack", press: "toyota-press", grinding: "okazaki-grind", maintenance: "anjo-maint", wiring: "nagoya-wire", food_proc: "nagoya-bento", sewing: "ichinomiya-sew" } as const;
export const jobCover = (job: Job, small?: boolean) => {
  const src = SHOWCASE.covers[job.id] ?? SHOWCASE.covers[job.field === "food" ? "nagoya-food" : COVER_BY_SKILL[job.required[0] ?? "assembly"]];
  return src.replace(/-\d+\.webp$/, small ? "-480.webp" : "-960.webp");
};
/** Ảnh nhỏ đại diện 1 nghề, dùng ở "Tìm theo nghề". */
export const skillCover = (k: SkillId) => (SHOWCASE.covers[COVER_BY_SKILL[k]] ?? "").replace(/-\d+\.webp$/, "-480.webp");
export function JobPhoto({ job, small, className = "" }: { job: Job; /** Bản 480px cho thẻ gọn và ghim bản đồ. */ small?: boolean; className?: string }) {
  const t = useT();
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={jobCover(job, small)} loading="lazy" alt={t(`Hình minh hoạ công việc ở ${job.company}`, `${job.company}の仕事のイメージ`, `Illustration of work at ${job.company}`)} className={`block object-cover rounded-xl bg-subtle ${className}`} />;
}

/** Nhãn đẩy tin (L2-R13, R14): luôn hiện ở mọi nơi có thẻ, chỉ khi tin đang mở. Tặng Plus không bao giờ hiện ở đây (LC-09). */
export function BoostBadges({ jobId, as }: { jobId: string; as?: "li" }) {
  const t = useT();
  const post = useApp((s) => s.posts[jobId]);
  if (post?.status !== "open") return null;
  return (
    <>
      {post.boost?.sponsored && <Badge as={as} tone="outline" data-id="badge-sponsored">{t("Tài trợ", "スポンサー", "Sponsored")}</Badge>}
      {post.boost?.urgent && <Badge as={as} tone="warning" icon="zap" data-id="badge-urgent">{t("Tuyển gấp", "急募", "Urgent")}</Badge>}
    </>
  );
}

/** Tên việc luôn có cả 2 thứ tiếng: tiếng đang dùng to, tiếng kia nhỏ bên dưới. */
export function JobTitle({ job, as: As = "h3", className = "t-h4" }: { job: Job; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  const ja = useLang() === "ja";
  const vi = <span lang="vi">{job.title || "—"}</span>;
  const jp = <span lang="ja">{job.titleJa}</span>;
  return (
    <div className="min-w-0">
      <As className={`${className} [overflow-wrap:anywhere]`}>{ja ? jp : vi}</As>
      <p className="t-sm text-faint mt-0.5">{ja ? vi : jp}</p>
    </div>
  );
}

export function Verified({ job }: { job: Job }) {
  const t = useT();
  return job.verified
    ? <span className="inline-flex items-center gap-1 text-pos font-medium"><Icon name="check-verified" size={16} />{t("Đã xác minh", "確認済み", "Verified")}</span>
    : <span className="inline-flex items-center gap-1 text-muted font-medium"><Icon name="hourglass" size={16} />{t("Đang xác minh", "確認中", "Verifying")}</span>;
}

/** "Toyota-shi, Aichi" */
export const jobPlace = (job: Job, lang: "vi" | "ja" | "en") => (lang === "ja" ? `${prefName(CITIES[job.city].pref, true)}${CITIES[job.city].ja}` : `${CITIES[job.city].vi.replace("-shi", "")}, ${CITIES[job.city].pref}`);

export const jpNeed = (job: Job, t: ReturnType<typeof useT>) =>
  job.jlptMin === 0 ? t("Không cần tiếng Nhật", "日本語不問", "No Japanese needed") : t(`Tiếng Nhật từ ${JLPT_SHORT[job.jlptMin]}`, `日本語${JLPT_SHORT[job.jlptMin]}以上`, `Japanese ${JLPT_SHORT[job.jlptMin]}+`);

/** Hồ sơ của người đang xem cho việc này, nếu còn hiệu lực. */
export const useApplied = (jobId: string) => useApp((s) => s.apps.some((a) => a.candidateId === "me" && a.jobId === jobId && (!isClosed(a, s) || a.status === "approved")));

function useNet(job: Job, dorm: boolean) {
  // Tin nháp chưa nhập lương thì chưa có số
  return job.hourly > 0 ? yen(takeHome(job, dorm).net) : "—";
}

type Props = {
  job: Job;
  /** Có ở ký túc xá không: quyết định số tiền về tay. */
  dorm: boolean;
  /** Bản xem trước của HR: không link, không nút, không so tiêu chí. */
  readOnly?: boolean;
  /** Nằm trong thẻ khác: nền nhạt, không bóng. */
  nested?: boolean;
  /** Đang mở ở khung xem trước (màn rộng). */
  selected?: boolean;
  onSelect?: () => void;
};

/** Màn rộng có khung xem trước bên phải: bấm thẻ thì đổi khung, không rời trang. Ctrl / Cmd + bấm vẫn mở tab mới. */
const pick = (onSelect?: () => void) => onSelect && ((e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || !window.matchMedia("(min-width: 1024px)").matches) return;
  e.preventDefault();
  onSelect();
});

function Line({ icon, children }: { icon: IconBase; children: ReactNode }) {
  return <li className="flex gap-1.5"><Icon name={icon} size={14} className="mt-[3px] shrink-0" /><span className="min-w-0">{children}</span></li>;
}

/** 1 kiểu thẻ cho mọi khổ. Thứ tự theo research 2026-12-24: việc gì, lương, công ty, nơi làm và ga, ca và ngày nghỉ, chỗ ở và hợp đồng, rồi tiêu chí đạt / thiếu.
    Cả thẻ là 1 vùng bấm. */
export function JobSummaryCard({ job, dorm, readOnly, nested, selected, onSelect }: Props) {
  const t = useT();
  const lang = useLang();
  const { p, guest } = useViewer();
  const net = useNet(job, dorm);
  const applied = useApplied(job.id);
  const f = useJobFacts(job);
  const title = (lang === "ja" ? job.titleJa : job.title) || "—";
  const sep = lang === "ja" ? "・" : ", ";
  const shift = shiftLabel(job.shift, lang);
  return (
    <article className={`relative grid gap-2 p-2.5 content-start ${readOnly ? "" : "pressable"} ${nested ? "rounded-xl bg-subtle" : "card"} ${selected ? "card-on" : ""}`} data-id={readOnly ? "job-card" : "job-card-compact"}>
      {!readOnly && <Link href={`/worker/jobs/${job.id}`} onClick={pick(onSelect)} data-preview={onSelect ? "" : undefined} aria-current={selected || undefined} className="absolute inset-0 z-0 rounded-xl" aria-label={t(`Xem ${title}, ${net} mỗi tháng`, `${title}、月${net}を見る`, `View ${title}, ${net} per month`)} />}
      <div className="pointer-events-none grid grid-cols-[72px_minmax(0,1fr)] gap-2.5">
        <JobPhoto job={job} small className="size-[72px]" />
        <div className="min-w-0 grid gap-1 content-start">
          <div className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold leading-[1.3]" lang={lang === "ja" ? "ja" : "vi"}><HotBadge job={job} />{title}</h3>
              <p className="t-sm text-faint" lang={lang === "ja" ? "vi" : "ja"}>{lang === "ja" ? job.title : job.titleJa}</p>
            </div>
            {!readOnly && <span className="pointer-events-auto relative z-10 -mt-1 -mr-1"><SaveButton jobId={job.id} title={title} size="xs" /></span>}
          </div>
          <p className="flex flex-wrap items-baseline gap-x-1.5"><span className="t-num-sm text-brand">{net}</span><span className="t-sm text-muted">{t("về tay/tháng", "手取り/月", "take-home/mo")}</span>{job.hourly > 0 && <span className="t-sm font-semibold">{t(`${yen(job.hourly)}/giờ`, `時給${yen(job.hourly)}`, `${yen(job.hourly)}/hr`)}</span>}</p>
          <ul className="grid gap-0.5 t-sm text-muted">
            <Line icon="building-02"><span className="text-fg">{lang === "ja" ? job.companyJa : job.company}</span>{job.verified && <Icon name="check-verified" size={14} className="ml-1 inline-block align-[-2px] text-pos" label={t("Đã xác minh", "確認済み", "Verified")} />}</Line>
            <Line icon="marker-pin-02">{jobPlace(job, lang)}{sep}{f.walkMin === null ? stationName(job, lang) : t(`${stationName(job, "vi")} đi bộ ${f.walkMin} phút`, `${stationName(job, "ja")} 徒歩${f.walkMin}分`, `${f.walkMin} min walk from ${stationName(job, "en")}`)}</Line>
            <Line icon="clock">{shift}{job.otHours > 0 && `${sep}${t(`tăng ca ${job.otHours} giờ`, `残業${job.otHours}時間`, `${job.otHours}h OT`)}`}{f.off?.weekend && `${sep}${t("nghỉ thứ 7, CN", "土日休み", "weekends off")}`}</Line>
            <Line icon="home-02">{job.dorm !== null ? t(`Ký túc xá ${yen(job.dorm)}`, `寮${yen(job.dorm)}`, `Dorm ${yen(job.dorm)}`) : t("Không có ký túc xá", "寮なし", "No dorm")}{sep}{contractText(job, lang)}</Line>
          </ul>
        </div>
      </div>
      {readOnly
        ? <ul className="flex flex-wrap gap-1 empty:hidden">{job.required.map((k) => <Badge as="li" key={k}>{SKILLS[k][lang]}</Badge>)}<Badge as="li">{jpNeed(job, t)}</Badge></ul>
        : guest
          ? <ul className="flex flex-wrap gap-1 pointer-events-none">{[t(`Visa ${VISAS[visasFor(job.field)[0]].short}`, `在留資格 ${VISAS[visasFor(job.field)[0]].short}`), jpNeed(job, t), ...job.required.map((k) => SKILLS[k][lang]), ...job.certs.map((c) => CERTS[c][lang])].map((x) => <li key={x} className="crit">{x}</li>)}</ul>
          : <CriteriaTags job={job} p={p} metOnly className="pointer-events-none" />}
      {!readOnly && (
        <div className="pointer-events-none flex flex-wrap items-center gap-x-2 gap-y-1 t-sm text-faint">
          <span>{postedText(f, t)}{f.closesInDays !== null && `${sep}${t(`còn ${f.closesInDays} ngày`, `あと${f.closesInDays}日`, `${f.closesInDays} days left`)}`}</span>
          <BoostBadges jobId={job.id} />
          {applied && <Badge tone="positive" icon="check">{t("Đã nộp", "応募済み", "Applied")}</Badge>}
        </div>
      )}
    </article>
  );
}

/** Nhãn HOT đứng trước tên việc. */
function HotBadge({ job }: { job: Job }) {
  return isHot(job) ? <><Badge tone="hot" className="mr-1.5 align-[1px]" data-id="badge-hot">HOT</Badge>{" "}</> : null;
}

/** 1 hàng nhãn, không xuống dòng: vừa bao nhiêu hiện bấy nhiêu, còn lại gộp thành "+x". Đo bằng 1 hàng ẩn cùng nội dung. */
function OneLineTags({ items, more }: { items: { key: string; label: string; ok?: boolean }[]; more: (n: number) => string }) {
  const row = useRef<HTMLUListElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(items.length);
  const id = items.map((x) => x.label).join("|");
  useLayoutEffect(() => {
    const box = row.current, all = ghost.current;
    if (!box || !all) return;
    const measure = () => {
      const w = [...all.children].map((x) => (x as HTMLElement).offsetWidth + 4);
      const plus = w.pop()!, room = box.clientWidth + 4;
      let used = 0, fit = 0;
      while (fit < w.length && used + w[fit] + (fit + 1 < w.length ? plus : 0) <= room) used += w[fit++];
      setN(Math.max(1, fit));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box); ro.observe(all);
    return () => ro.disconnect();
  }, [id]);
  if (!items.length) return null;
  const tag = (x: (typeof items)[number]) => <>{x.ok && <Icon name="check" size={12} />}{x.label}</>;
  const cls = (ok?: boolean) => `crit shrink-0 whitespace-nowrap ${ok ? "crit-ok" : ""}`;
  return (
    <div className="relative min-w-0 overflow-hidden">
      <ul ref={row} className="flex gap-1" data-id="job-criteria">
        {items.slice(0, n).map((x) => <li key={x.key} className={cls(x.ok)}>{tag(x)}</li>)}
        {n < items.length && <li className={cls()}>{more(items.length - n)}</li>}
      </ul>
      <span ref={ghost} aria-hidden className="invisible absolute left-0 top-0 flex w-max gap-1">{items.map((x) => <span key={x.key} className={cls(x.ok)}>{tag(x)}</span>)}<span className={cls()}>{more(items.length)}</span></span>
    </div>
  );
}

/** Thẻ gọn ở trang chủ (QC 2026-12-24): ảnh, tên việc, công ty, lương về tay, tỉnh, 1 hàng tiêu chí. Ngày đăng, ca làm, lương giờ xem ở chi tiết. */
export function JobMiniCard({ job, dorm }: { job: Job; dorm: boolean }) {
  const t = useT();
  const lang = useLang();
  const { p, guest } = useViewer();
  const net = useNet(job, dorm);
  const title = (lang === "ja" ? job.titleJa : job.title) || "—";
  const items = guest
    ? [{ key: "visa", label: `Visa ${VISAS[visasFor(job.field)[0]].short}` }, { key: "jp", label: jpNeed(job, t) }, ...job.required.map((k) => ({ key: k as string, label: SKILLS[k][lang] })), ...job.certs.map((c) => ({ key: c as string, label: CERTS[c][lang] }))]
    : criteriaOf(job, p).list.filter((c) => c.ok).map((c) => ({ key: c.key, label: c[lang], ok: true }));
  return (
    <article className="job-mini card pressable relative grid grid-cols-1 gap-2 p-2.5 content-start" data-id="job-card-mini">
      <Link href={`/worker/jobs/${job.id}`} className="absolute inset-0 z-0 rounded-xl" aria-label={t(`Xem ${title}, ${net} mỗi tháng`, `${title}、月${net}を見る`, `View ${title}, ${net} per month`)} />
      <div className="pointer-events-none grid grid-cols-[72px_minmax(0,1fr)] gap-2.5">
        <span className="size-[72px] overflow-hidden rounded-xl"><JobPhoto job={job} small className="size-full" /></span>
        <div className="min-w-0 grid gap-0.5 content-center">
          <h3 className="font-bold leading-[1.3] line-clamp-2" lang={lang === "ja" ? "ja" : "vi"}><HotBadge job={job} />{title}</h3>
          <p className="t-sm text-muted truncate">{lang === "ja" ? job.companyJa : job.company}</p>
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0"><span className="t-num-sm text-brand">{net}</span> <span className="t-sm text-muted">{t("về tay/tháng", "手取り/月", "take-home/mo")}</span></p>
            <Badge tone="brand" className="shrink-0" data-id="badge-pref">{prefName(prefOf(job), lang === "ja")}</Badge>
          </div>
        </div>
      </div>
      <div className="pointer-events-none"><OneLineTags items={items} more={(n) => (guest ? t(`+${n} tiêu chí`, `他${n}件`, `+${n} more`) : t(`+${n} tiêu chí phù hợp`, `他${n}件が適合`, `+${n} more matched`))} /></div>
    </article>
  );
}

export const postedText = (f: JobFacts, t: ReturnType<typeof useT>) => (f.postedDays === 0 ? t("Đăng hôm nay", "本日掲載", "Posted today") : t(`Đăng ${f.postedDays} ngày trước`, `${f.postedDays}日前に掲載`, `Posted ${f.postedDays} days ago`));
/** contractMonths là thời hạn hợp đồng HR nhập. Bỏ trống = không thời hạn. */
export const contractText = (job: Job, lang: WLang) =>
  job.contractMonths
    ? lang === "ja" ? `有期${job.contractMonths}か月${job.renewable ? "（更新可）" : ""}` : lang === "en" ? `${job.contractMonths}-month contract` : `hợp đồng ${job.contractMonths} tháng`
    : lang === "ja" ? "無期雇用" : lang === "en" ? "permanent contract" : "hợp đồng không thời hạn";

export function SaveButton({ jobId, title, size }: { jobId: string; title: string; /** xs: nút trần trên thẻ. */ size?: "xs" }) {
  const t = useT();
  const saved = useApp((s) => s.saved.includes(jobId));
  const toggleSave = useApp((s) => s.toggleSave);
  const [pop, setPop] = useState(0);
  return (
    <IconButton variant={size ? "ghost" : "secondary"} size={size} pressed={saved} label={saved ? t(`Bỏ lưu ${title}`, `${title}の保存を解除`, `Unsave ${title}`) : t(`Lưu ${title}`, `${title}を保存`, `Save ${title}`)} onClick={() => { toggleSave(jobId); setPop((n) => n + 1); }}>
      {/* key dựng lại icon để nhịp nảy chạy mỗi lần lưu, không chạy lúc mở trang */}
      <Icon key={pop} name="heart" size={18} solid={saved} className={pop && saved ? "animate-[zen-pop_var(--motion-sheet)_var(--ease-sheet)]" : ""} />
    </IconButton>
  );
}

/** Nhóm việc. Màn rộng thì các thẻ xếp 2 cột. */
export function JobSection({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  const t = useT();
  return (
    <section className="mt-4" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="t-sub">{title}</h2>
        {count !== undefined && <span className="t-sm text-faint tnum">{t(`${count} việc`, `${count}件`)}</span>}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-start">{children}</div>
    </section>
  );
}
