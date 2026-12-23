"use client";
import { useRouter } from "next/navigation";
import { Button, ButtonLink, Surface } from "@vn/components/ui";
import { BoostBadges, JobPhoto, JobTitle, SaveButton, Verified, contractText, jobPlace, jpNeed, useApplied } from "@vn/components/JobSummaryCard";
import { CriteriaRows, criteriaOf } from "@vn/components/Criteria";
import { PaySummary } from "@vn/components/worker/Blocks";
import { kmFromHome } from "@vn/lib/data";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { stationName, useJobFacts } from "@vn/lib/job-facts";
import { shiftLabel } from "@vn/lib/labels";
import { yen } from "@vn/lib/pay";
import type { Ranked } from "@vn/lib/rank";
import { loginThenReturn, useViewer } from "@vn/lib/store";

/** Khung xem trước bên phải danh sách và bản đồ (từ 1024px, chia cột theo bề rộng khung): đủ để quyết định có nộp không. Nút chính duy nhất của trang nằm ở đây. */
export function JobPreview({ r, dorm }: { r: Ranked; dorm: boolean }) {
  const t = useT();
  const router = useRouter();
  const lang = useLang();
  const { p, guest } = useViewer();
  const { j: job } = r;
  const applied = useApplied(job.id);
  const crit = criteriaOf(job, p, r.m);
  const f = useJobFacts(job);
  const km = guest ? null : kmFromHome(p, job);
  const facts: [string, string][] = [
    [t("Lương giờ", "時給", "Hourly pay"), yen(job.hourly)],
    [t("Nơi làm", "勤務地", "Location"), `${jobPlace(job, lang)}${km !== null ? t(`, cách bạn ${Math.round(km)} km`, `、自宅から約${Math.round(km)}km`, `, ${Math.round(km)} km from you`) : ""}`],
    [t("Ga", "最寄駅", "Station"), `${stationName(job, lang)}${f.walkMin === null ? "" : t(`, đi bộ ${f.walkMin} phút`, ` 徒歩${f.walkMin}分`, `, ${f.walkMin} min walk`)}`],
    [t("Giờ làm", "勤務時間", "Hours"), `${shiftLabel(job.shift, lang)}${f.hours ? `, ${f.hours.join(" / ")}` : ""}`],
    [t("Tăng ca", "残業", "Overtime"), job.otHours > 0 ? t(`${job.otHours} giờ/tháng`, `月約${job.otHours}時間`, `${job.otHours} hrs/mo`) : t("Không", "なし", "None")],
    ...(f.off ? [[t("Ngày nghỉ", "休日", "Days off"), `${f.off.weekend ? t("Thứ 7, Chủ nhật", "土日", "Weekends") : t("Theo lịch ca", "シフト制", "By rota")}, ${t(`${f.off.days} ngày/năm`, `年間${f.off.days}日`, `${f.off.days} days a year`)}`] as [string, string]] : []),
    [t("Hợp đồng", "雇用形態", "Contract"), contractText(job, lang)],
    [t("Ký túc xá", "寮", "Dorm"), job.dorm !== null ? t(`${yen(job.dorm)}/tháng`, `${yen(job.dorm)}/月`, `${yen(job.dorm)}/mo`) : t("Không có", "なし", "None")],
    [t("Tiếng Nhật", "日本語", "Japanese"), jpNeed(job, t)],
    [t("Cần tuyển", "募集人数", "Openings"), t(`${job.headcount} người`, `${job.headcount}名`, String(job.headcount))],
  ];
  return (
    <Surface as="section" className="job-preview" data-id="job-preview" aria-label={t(`Xem trước ${job.title}`, `${job.titleJa}の概要`, `Preview of ${job.titleEn}`)}>
      <div className="@container min-h-0 flex-1 overflow-y-auto p-2">
        <div className="grid gap-3 @min-[720px]:grid-cols-[minmax(0,1fr)_336px] @min-[720px]:grid-rows-[auto_1fr]">
          <div className="grid gap-3 content-start">
            <div className="hidden @min-[720px]:block"><JobPhoto job={job} className="w-full aspect-[5/2] object-[50%_30%]" /></div>
            <div className="grid gap-2 px-3 pt-3 @min-[720px]:pt-0">
              <JobTitle job={job} as="h2" className="t-h2" />
              <p className="flex flex-wrap items-center gap-x-2"><span className="font-medium">{job.company}</span><span className="t-sm"><Verified job={job} /></span></p>
              <div className="flex flex-wrap gap-2 empty:hidden"><BoostBadges jobId={job.id} /></div>
            </div>
          </div>
          <div className="grid gap-2 content-start @min-[720px]:col-start-2 @min-[720px]:row-span-2 @min-[720px]:row-start-1">
            <PaySummary job={job} dorm={dorm} />
            <div className="grid gap-2 p-2">
              {applied
                ? <ButtonLink variant="secondary" size="lg" block icon="check" href="/worker/applications">{t("Đã nộp, xem tiến độ", "応募済み・状況を見る", "Applied, see progress")}</ButtonLink>
                : guest ? <Button size="lg" block onClick={() => router.push(loginThenReturn(`/worker/jobs/${job.id}`))}>{t("Đăng nhập để nộp", "ログインして応募", "Sign in to apply")}</Button>
                : <ButtonLink size="lg" block href={`/worker/jobs/${job.id}?sheet=apply`} data-id="btn-preview-apply">{t("Nộp hồ sơ", "応募する", "Apply")}</ButtonLink>}
              <div className="flex items-center gap-2">
                <div className="flex-1"><ButtonLink variant="secondary" block href={`/worker/jobs/${job.id}`} data-id="btn-preview-open">{t("Xem đầy đủ", "詳細を見る", "Full details")}</ButtonLink></div>
                <SaveButton jobId={job.id} title={jobTitle(job, lang)} />
              </div>
            </div>
            {!guest && (
              <section aria-labelledby="pv-why" className="grid gap-3 px-3 pb-4 pt-2">
                <h3 id="pv-why" className="t-sub">{t(`Bạn đạt ${crit.met}/${crit.total} tiêu chí`, `条件 ${crit.met}/${crit.total} を満たしています`, `You meet ${crit.met} of ${crit.total} requirements`)}</h3>
                <CriteriaRows job={job} p={p} m={r.m} />
              </section>
            )}
          </div>
          <dl className="content-start px-3 pb-4">
            {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-1.5 hair-b last:border-0"><dt className="t-sm text-muted">{k}</dt><dd className="font-medium">{v.charAt(0).toUpperCase() + v.slice(1)}</dd></div>)}
          </dl>
        </div>
      </div>
    </Surface>
  );
}
