"use client";
// Thẻ tóm tắt 1 tin tuyển dụng, dùng chung cho người lao động và phần xem trước của HR.
// Tài liệu: context/other/ds-kintra-the-viec.md
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { JLPT_SHORT, JOBS, PEERS, SKILLS, distanceKm, type Job, type Profile } from "@vn/lib/data";
import { cityName, jobTitle, useLang, useT } from "@vn/lib/i18n";
import { shiftLabel } from "@vn/lib/labels";
import { withViewTransition } from "@vn/lib/motion";
import { takeHome, yen } from "@vn/lib/pay";
import { fitLabel, type Fit } from "@vn/lib/scoring";
import { SHOWCASE } from "@vn/lib/showcase";
import { earliestStart, fmtDate } from "@vn/lib/start";
import { isClosed, useApp } from "@vn/lib/store";
import { Avatar } from "./Avatar";
import { Badge, FitIndicator } from "./Badge";
import { Surface } from "./Surface";
import { IconButton, Icon } from "./ui";
import { FlightPath } from "./worker/FlightPath";

/** Logo công ty của 1 tin; tin HR mới đăng lấy logo từ tin khác của cùng công ty. Chưa có thì hiện chữ cái đầu. */
export function CompanyLogo({ job }: { job: Job }) {
  const src = SHOWCASE.logos[job.id] ?? SHOWCASE.logos[JOBS.find((j) => j.company === job.company)?.id ?? ""];
  return <Avatar shape="square" size="md" name={job.company} src={src} className="self-start" />;
}

/** Nhãn đẩy tin (L2-R13, R14): luôn hiện ở mọi nơi có thẻ, chỉ khi tin đang mở. Tặng Plus không bao giờ hiện ở đây (LC-09). */
export function BoostBadges({ jobId, as }: { jobId: string; as?: "li" }) {
  const t = useT();
  const post = useApp((s) => s.posts[jobId]);
  if (post?.status !== "open") return null;
  return (
    <>
      {post.boost?.sponsored && <Badge as={as} size="md" tone="outline" data-id="badge-sponsored">{t("Tài trợ", "スポンサー", "Sponsored")}</Badge>}
      {post.boost?.urgent && <Badge as={as} size="md" tone="brand" data-id="badge-urgent">{t("Tuyển gấp", "急募", "Urgent")}</Badge>}
    </>
  );
}

/** Dữ liệu chung của mọi hình thức thẻ: đổi ở đây là đổi ở tất cả. */
function useJobSummary(job: Job, dorm: boolean) {
  const t = useT();
  const lang = useLang();
  const applied = useApp((s) => s.apps.some((a) => a.candidateId === "me" && a.jobId === job.id && (!isClosed(a, s) || a.status === "approved")));
  return {
    title: jobTitle(job, lang) || "—",
    href: `/worker/jobs/${job.id}`,
    // Tin nháp chưa nhập lương thì chưa có số
    net: job.hourly > 0 ? yen(takeHome(job, dorm).net, lang) : "—",
    applied,
    housing: job.dorm !== null && dorm ? t("Đã trừ ký túc xá và điện nước", "寮費・水道光熱費を控除済み", "Dorm & utilities deducted") : t("Chưa trừ chi phí chỗ ở", "住居費は含まれていません", "Housing not deducted"),
    tags: [
      job.jlptMin === 0 ? t("Không cần tiếng Nhật", "日本語不問", "No Japanese needed") : t(`Tiếng Nhật ${JLPT_SHORT[job.jlptMin]}`, `日本語${JLPT_SHORT[job.jlptMin]}`, `Japanese ${JLPT_SHORT[job.jlptMin]}`),
      job.otHours > 0 ? t(`Tăng ca ~${job.otHours} giờ/tháng`, `残業 月約${job.otHours}時間`, `Overtime ~${job.otHours} hrs/mo`) : t("Không tăng ca", "残業なし", "No overtime"),
      ...(job.dorm !== null ? [t("Có ký túc xá", "寮あり")] : []),
      ...job.required.map((k) => SKILLS[k][lang]),
    ],
  };
}

type Base = {
  job: Job;
  /** Có ở ký túc xá không: quyết định số thực nhận. */
  dorm: boolean;
  /** Bỏ trống khi người xem chưa có hồ sơ: thẻ không nói gì về mức phù hợp. */
  fit?: Fit;
};
type Props =
  | (Base & { variant?: "row"; /** Bản xem trước của HR: không link, không nút lưu. */ readOnly?: boolean })
  | (Base & { variant: "compact"; /** Nằm trong một thẻ khác. */ nested?: boolean })
  | (Base & { variant: "featured"; viewer: Profile; now: number });

export function JobSummaryCard(props: Props) {
  if (props.variant === "featured") return <Featured {...props} />;
  if (props.variant === "compact") return <Compact {...props} />;
  return <Row {...props} />;
}

function Row({ job, dorm, fit, readOnly }: Extract<Props, { variant?: "row" }>) {
  const t = useT();
  const lang = useLang();
  const s = useJobSummary(job, dorm);
  return (
    // QC 2026-12-22: [logo] tên việc / công ty + xác minh → tiếng Nhật · tăng ca / ký túc xá · kỹ năng → lương thực nhận
    <Surface as="article" pad="sm" className={`relative grid gap-3 content-start ${readOnly ? "" : "pressable"}`} data-id="job-card">
      <div className={`flex items-start gap-3 ${readOnly ? "" : "pr-10"}`}>
        <CompanyLogo job={job} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">
            {readOnly ? s.title : <Link href={s.href} className="after:absolute after:inset-0 after:rounded-[24px]">{s.title}</Link>}
          </h3>
          <p className="t-sm text-muted flex items-center gap-1">
            <span className="truncate">{job.company}</span>
            {job.verified && <span role="img" className="shrink-0 text-brand" aria-label={t("KINTRA đã xác minh", "KINTRA確認済み")}><Icon name="check-verified" solid size={16} /></span>}
          </p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-1.5">
        <BoostBadges jobId={job.id} as="li" />
        {s.applied && <Badge as="li" size="md" tone="brand">{t("Đã ứng tuyển", "応募済み")}</Badge>}
        {fit === "great" && <Badge as="li" size="md" tone="brand">{fitLabel(fit, lang)}</Badge>}
        {s.tags.map((x) => <Badge as="li" size="md" key={x}>{x}</Badge>)}
      </ul>
      <p className="flex items-baseline gap-1 whitespace-nowrap">
        <span className="mono text-[20px] font-bold text-brand tnum">{s.net}</span>
        <span className="t-sm text-muted">{t("/tháng", "/月")}</span>
      </p>
      {!readOnly && <SaveButton jobId={job.id} title={s.title} />}
    </Surface>
  );
}

function SaveButton({ jobId, title }: { jobId: string; title: string }) {
  const t = useT();
  const saved = useApp((s) => s.saved.includes(jobId));
  const toggleSave = useApp((s) => s.toggleSave);
  const [pop, setPop] = useState(0);
  return (
    <IconButton
      className="absolute right-1.5 top-1.5 z-10"
      pressed={saved}
      label={saved ? t(`Bỏ lưu ${title}`, `${title}の保存を解除`, `Unsave ${title}`) : t(`Lưu ${title}`, `${title}を保存`, `Save ${title}`)}
      onClick={() => { toggleSave(jobId); setPop((n) => n + 1); }}
    >
      {/* key remounts the svg so the pop replays on each save, never on page load */}
      <svg key={pop} width="20" height="20" viewBox="0 0 24 24" aria-hidden fill={saved ? "var(--color-bg-accent-solid)" : "none"} stroke={saved ? "var(--color-bg-accent-solid)" : "currentColor"} strokeWidth="2" strokeLinejoin="round" className={pop && saved ? "animate-[zen-pop_var(--motion-slower)_var(--ease-bounce)]" : undefined}>
        <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z" />
      </svg>
    </IconButton>
  );
}

/** Dòng gọn để so nhanh vài việc: kết quả AI chấm, gợi ý việc khác. Cả thẻ là 1 link. */
function Compact({ job, dorm, fit, nested }: Extract<Props, { variant: "compact" }>) {
  const t = useT();
  const lang = useLang();
  const s = useJobSummary(job, dorm);
  return (
    <Surface as={Link} variant={nested ? "inset" : undefined} pad="sm" href={s.href} data-id="job-card-compact" className="pressable flex items-center gap-3">
      <CompanyLogo job={job} />
      <span className="flex-1 min-w-0">
        <b className="line-clamp-2 font-semibold leading-snug">{s.title}</b>
        <span className="t-sm text-muted block truncate">{job.company} · {cityName(job.city, lang)}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <BoostBadges jobId={job.id} />
          {fit && <FitIndicator level={fit} />}
          <span className="t-sm font-semibold tnum">{s.net}<span className="text-muted font-normal">{t("/tháng ước tính", "/月（推定）", "/mo est.")}</span></span>
        </span>
        <span className="t-sm text-muted block mt-1">{s.housing}</span>
      </span>
      <Icon name="chevron-right-01" className="text-faint" />
    </Surface>
  );
}

/** Thẻ nổi bật đầu danh sách, mỗi màn 1 thẻ: lương thực nhận là thứ to nhất. */
function Featured({ job, dorm, fit, viewer, now }: Extract<Props, { variant: "featured" }>) {
  const lang = useLang();
  const t = useT();
  const router = useRouter();
  const s = useJobSummary(job, dorm);
  const from = now + 864e5; // HR trả lời trong 24h
  const start = fmtDate(earliestStart(viewer, from).date);
  const peers = PEERS[job.id];
  const km = Math.round(distanceKm(viewer.city, job.city));
  const [path, setPath] = useState(false);
  const vt = (part: string) => ({ viewTransitionName: `pass-${part}-${job.id}` }) as CSSProperties;
  const go = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    withViewTransition(() => router.push(s.href), { asyncRoute: true });
  };
  // Link phủ cả thẻ; nút ngày bắt đầu nằm trên link nên bấm riêng được.
  return (
    <article className="pass relative rounded-[26px] p-5 text-white pressable" style={vt("card")} data-id="job-card-featured">
      <Link
        href={s.href}
        onClick={go}
        aria-label={t(
          `${s.title}, ${job.company}, thực nhận ${s.net} mỗi tháng, bắt đầu sớm nhất ${start}, dự kiến`,
          `${s.title}、${job.company}、手取り月${s.net}、最短開始 ${start}（予定）`,
          `${s.title}, ${job.company}, ${s.net}/mo est. take-home, earliest start ${start} (est.)`,
        )}
        className="absolute inset-0 rounded-[26px] z-0"
      />
      <div className="relative pointer-events-none">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="t-sm font-semibold truncate">{job.company}</p>
            <p className="t-sm text-[var(--c-pass-fg-muted)] flex items-center gap-1">
              <Icon name={job.verified ? "check-verified" : "hourglass"} size={14} solid={job.verified} />
              {job.verified ? t("KINTRA đã xác minh", "KINTRA確認済み") : t("Đang xác minh", "確認中")}
            </p>
          </div>
          <Badge size="md" className="shrink-0">{fit ? fitLabel(fit, lang) : t("Đang tuyển", "募集中")}</Badge>
        </div>
        <h3 className="text-[20px] leading-tight font-semibold tracking-[-0.025em] mt-3" style={vt("title")}>{s.title}</h3>
        <p className="mt-3">
          <span className="led block text-[44px] leading-none" style={vt("net")} aria-hidden>{s.net}</span>
          <span className="t-sm text-[var(--c-pass-fg-muted)] block mt-1.5">{t("thực nhận mỗi tháng · ước tính", "月の手取り · 目安")}</span>
        </p>
        <button type="button" className="pointer-events-auto mt-3 t-sm font-semibold flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 -ml-1" onClick={() => setPath(true)} aria-label={t(`Bắt đầu sớm nhất ${start}, dự kiến. Xem lộ trình pháp lý`, `最短開始 ${start}（予定）。手続きの流れを見る`)}>
          <Icon name="calendar" size={16} />{t(`Bắt đầu ${start} · dự kiến`, `最短開始 ${start}（予定）`)}<Icon name="chevron-right-01" size={14} />
        </button>
        <p className="mt-1 t-sm text-[var(--c-pass-fg-muted)]">{shiftLabel(job.shift, lang)} · {cityName(job.city, lang)}{!fit ? "" : km < 1 ? t(" · cùng thành phố với bạn", " · 同じ市内") : t(` · cách ~${km} km`, ` · 約${km}km`)}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <BoostBadges jobId={job.id} />
          {job.contractMonths && <Badge size="md">{t(`Thử việc ${job.contractMonths} tháng${job.renewable ? " · có thể gia hạn" : ""}`, `試用${job.contractMonths}か月${job.renewable ? " · 更新可" : ""}`)}</Badge>}
          {peers && <Badge size="md">{t(`${peers.count} người Việt đang làm ở đây`, `ベトナム人${peers.count}名が在籍`)}</Badge>}
          {s.applied && <Badge size="md" tone="solid">{t("Đã ứng tuyển", "応募済み")}</Badge>}
        </div>
      </div>
      <FlightPath p={viewer} job={job} from={from} open={path} onClose={() => setPath(false)} />
    </article>
  );
}

/** Nhóm việc. Từ 1280px các thẻ xếp 2 cột; thẻ nổi bật bọc trong `.col-span-full` để trải hết bề ngang. */
export function JobSection({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  const t = useT();
  return (
    <section className="mt-6" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="t-lg font-semibold">{title}</h2>
        {count !== undefined && <span className="t-sm text-muted tnum">{t(`${count} việc`, `${count}件`)}</span>}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">{children}</div>
    </section>
  );
}
