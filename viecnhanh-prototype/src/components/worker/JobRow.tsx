"use client";
import Link from "next/link";
import { useState } from "react";
import { JLPT_SHORT, SKILLS, type Job, type Profile } from "@vn/lib/data";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { takeHome, yen } from "@vn/lib/pay";
import { fitLabel, type Fit } from "@vn/lib/scoring";
import { SHOWCASE } from "@vn/lib/showcase";
import { useApp } from "@vn/lib/store";
import { Icon } from "../ui";

/** Company mark: showcase logo when available, otherwise initials on brand tint. */
export function CompanyLogo({ job, size = 48 }: { job: Job; size?: number }) {
  const src = SHOWCASE.logos[job.id];
  const initials = job.company.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} className="shrink-0 self-start rounded-[14px] border border-hair bg-surface object-contain" style={{ width: size, height: size }} />
  ) : (
    <span className="shrink-0 self-start grid place-items-center rounded-[14px] bg-brand-soft text-brand font-bold" style={{ width: size, height: size, fontSize: size * 0.32 }} aria-hidden>{initials}</span>
  );
}

/** Compact TopCV-style job row: scan 4–5 per phone screen. Take-home stays the biggest number on the card. */
export function JobRow({ job, p, fit, applied, guest, sponsored, urgent }: { job: Job; p: Profile; fit: Fit; now?: number; applied?: boolean; guest?: boolean; sponsored?: boolean; urgent?: boolean }) {
  const t = useT();
  const lang = useLang();
  const title = jobTitle(job, lang);
  const saved = useApp((s) => s.saved.includes(job.id));
  const toggleSave = useApp((s) => s.toggleSave);
  const [pop, setPop] = useState(0);
  const pay = takeHome(job, p.relocate);
  return (
    // QC 2026-12-22: [logo] tên việc / công ty + xác minh → tiếng Nhật · tăng ca / ký túc xá · kỹ năng → lương thực nhận
    <article className="relative card p-4 grid gap-3 content-start pressable">
      <div className="flex items-start gap-3 pr-10">
        <CompanyLogo job={job} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">
            <Link href={`/worker/jobs/${job.id}`} className="after:absolute after:inset-0 after:rounded-[24px]">{title}</Link>
          </h3>
          <p className="t-sm text-muted flex items-center gap-1">
            <span className="truncate">{job.company}</span>
            {job.verified && <span role="img" className="shrink-0 text-brand" aria-label={t("KINTRA đã xác minh", "KINTRA確認済み")}><Icon name="check-verified" solid size={16} /></span>}
          </p>
        </div>
      </div>
      <ul className="flex flex-wrap gap-1.5 t-sm [&>li]:whitespace-nowrap">
        {/* L2-R13 / R14: nhãn đẩy tin luôn hiện rõ; Tặng Plus không bao giờ hiện ở đây (LC-09) */}
        {sponsored && <li data-id="badge-sponsored" className="rounded-full border border-hair px-2 py-0.5 font-medium">{t("Tài trợ", "スポンサー", "Sponsored")}</li>}
        {urgent && <li data-id="badge-urgent" className="rounded-full bg-brand-soft text-brand px-2 py-0.5 font-semibold">{t("Tuyển gấp", "急募", "Urgent")}</li>}
        {applied && <li className="rounded-full bg-brand-soft text-brand px-2 py-0.5 font-semibold">{t("Đã ứng tuyển", "応募済み")}</li>}
        {!guest && fit === "great" && <li className="rounded-full bg-brand-soft text-brand px-2 py-0.5 font-semibold">{fitLabel("great", lang)}</li>}
        <li className="rounded-full bg-subtle px-2 py-0.5">{job.jlptMin === 0 ? t("Không cần tiếng Nhật", "日本語不問", "No Japanese needed") : t(`Tiếng Nhật ${JLPT_SHORT[job.jlptMin]}`, `日本語${JLPT_SHORT[job.jlptMin]}`, `Japanese ${JLPT_SHORT[job.jlptMin]}`)}</li>
        <li className="rounded-full bg-subtle px-2 py-0.5">{job.otHours > 0 ? t(`Tăng ca ~${job.otHours} giờ/tháng`, `残業 月約${job.otHours}時間`, `Overtime ~${job.otHours} hrs/mo`) : t("Không tăng ca", "残業なし", "No overtime")}</li>
        {job.dorm !== null && <li className="rounded-full bg-subtle px-2 py-0.5">{t("Có ký túc xá", "寮あり")}</li>}
        {job.required.map((k) => <li key={k} className="rounded-full bg-subtle px-2 py-0.5">{SKILLS[k][lang]}</li>)}
      </ul>
      <p className="flex items-baseline gap-1 whitespace-nowrap">
        <span className="mono text-[20px] font-bold text-brand tnum">{yen(pay.net)}</span>
        <span className="t-sm text-muted">{t("/tháng", "/月")}</span>
      </p>
      <button
        className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full hover:bg-subtle pressable"
        aria-pressed={saved}
        aria-label={saved ? t(`Bỏ lưu ${title}`, `${title}の保存を解除`, `Unsave ${title}`) : t(`Lưu ${title}`, `${title}を保存`, `Save ${title}`)}
        onClick={() => { toggleSave(job.id); setPop((n) => n + 1); }}
      >
        {/* key remounts the svg so the pop replays on each save, never on page load */}
        <svg key={pop} width="20" height="20" viewBox="0 0 24 24" aria-hidden fill={saved ? "var(--color-bg-accent-solid)" : "none"} stroke={saved ? "var(--color-bg-accent-solid)" : "currentColor"} strokeWidth="2" strokeLinejoin="round" className={pop && saved ? "animate-[zen-pop_var(--motion-slower)_var(--ease-bounce)]" : undefined}>
          <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z" />
        </svg>
      </button>
    </article>
  );
}

/** Nhóm việc. Từ 1280px các thẻ việc xếp 2 cột; thẻ nổi bật (JobPass) bọc trong `.col-span-full` để trải hết bề ngang. */
export function Section({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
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
