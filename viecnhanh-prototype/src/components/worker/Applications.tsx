"use client";
import { ButtonLink, Button, Icon, Surface, ApplicationBadge, Step, Stepper, stepAt, toast } from "@vn/components/ui";
import { JobPhoto, JobSummaryCard, JobTitle, jobPlace } from "@vn/components/JobSummaryCard";
import { PayCard } from "@vn/components/worker/Blocks";
import { CriteriaRows, criteriaOf } from "@vn/components/Criteria";
import { JobOverview } from "@vn/components/worker/JobOverview";
import { findJob } from "@vn/lib/hr-state";
import { REJECT_REASONS } from "@vn/lib/labels";
import { appState, type AppState } from "@vn/lib/status";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { fitOf, scoreMatch, suggestImprovements } from "@vn/lib/scoring";
import { deadlineOf, displayStatus, fmtLeft, fmtSlot, useApp, useJobs, useNow, type Application } from "@vn/lib/store";
import { senpaiFor } from "@vn/lib/senpai";
import { OFFER_MS } from "@vn/lib/status";
import { earliestStart, fmtDate } from "@vn/lib/start";

/** Hồ sơ của chính người dùng, chia theo việc cần làm trước: lời mời nhận việc, phỏng vấn, việc đã nhận, đang chờ, kết quả khác. */
export function useMyApps() {
  const s = useApp();
  const now = useNow(1000);
  const mine = s.apps.filter((a) => a.candidateId === "me").sort((a, b) => b.appliedAt - a.appliedAt).map((a) => ({ a, st: appState(a, displayStatus(a, s, now), now) }));
  const pick = (...st: AppState[]) => mine.filter((x) => st.includes(x.st)).map((x) => x.a);
  return { now, mine: mine.map((x) => x.a), offers: pick("offer"), invites: pick("approved"), accepted: pick("hired"), open: pick("sent", "viewed"), closed: pick("rejected", "expired", "declined", "lapsed") };
}

/** Thanh tiến độ: mỗi hồ sơ là 1 phần, chú thích có chữ và số nên không phải đoán theo màu. */
export function ProgressSummary() {
  const t = useT();
  const { mine, offers, invites, accepted, open, closed } = useMyApps();
  const parts = [
    { n: open.length, cls: "bg-[var(--color-bg-data-secondary)]", label: t("Chờ HR trả lời", "HRの返信待ち", "Waiting for HR") },
    { n: invites.length, cls: "bg-pop", label: t("Mời phỏng vấn", "面接の案内", "Interview invites") },
    { n: offers.length, cls: "bg-solid", label: t("Mời nhận việc", "内定", "Job offers") },
    { n: accepted.length, cls: "bg-[var(--color-hitogo-green-700)]", label: t("Đã nhận việc", "入社承諾済み", "Accepted") },
    { n: closed.length, cls: "bg-[var(--color-bg-data-track)]", label: t("Đã đóng", "終了", "Closed") },
  ].filter((x) => x.n);
  return (
    <div className="grid gap-3">
      <p><b className="t-num">{mine.length}</b> <span className="text-muted">{t("hồ sơ đã gửi", "件に応募済み", "applications sent")}</span></p>
      <div className="flex h-3.5 gap-[3px]" aria-hidden>{parts.map((x) => <span key={x.label} className={`rounded-full ${x.cls}`} style={{ flexGrow: x.n, flexBasis: 0 }} />)}</div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 t-sm text-muted">{parts.map((x) => <li key={x.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${x.cls}`} aria-hidden />{x.label}: <b className="tnum">{x.n}</b></li>)}</ul>
    </div>
  );
}

/** Lịch phỏng vấn của 1 hồ sơ: giờ, cách gặp, việc cần mang. Dùng ở "Hồ sơ đã gửi" và "Lịch phỏng vấn". */
export function InterviewCard({ a, primary, inline }: { a: Application; primary?: boolean; /** Chi tiết việc nằm ngay bên dưới: bỏ link sang trang chi tiết. */ inline?: boolean }) {
  const t = useT();
  const lang = useLang();
  const custom = useApp((s) => s.customJobs);
  const job = findJob(a.jobId, custom)!;
  const iv = a.interview;
  const onsite = iv?.mode === "onsite";
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.companyJa} ${jobPlace(job, "ja")}`)}`;
  return (
    <Surface as="article" pad="lg" className="grid gap-3" data-id="interview-card">
      {iv ? <p className="t-h3 first-letter:uppercase">{fmtSlot(iv.slot, lang)}</p> : <p className="t-sub">{t("Nhà máy sẽ báo giờ hẹn", "日時は工場から連絡します", "The plant will send you a time")}</p>}
      <div><JobTitle job={job} /><p className="t-sm text-muted mt-1">{job.company}</p></div>
      {iv && (
        <ul className="grid gap-2 text-muted">
          <li className="flex gap-2.5"><Icon name={onsite ? "marker-pin-02" : "phone-call"} className="mt-0.5" /><span>{onsite ? t(`Gặp tại nhà máy, ${jobPlace(job, lang)}. Cổng vào ghi trong tin nhắn Zalo.`, `工場で対面、${jobPlace(job, lang)}。正門の場所はZaloでご案内します。`, `On site, ${jobPlace(job, lang)}. Gate details are on Zalo.`) : t("Gọi video qua Zalo. HR gọi bạn đúng giờ.", "Zaloビデオ通話。時間になったらHRから発信します。", "Zalo video call. HR calls you on time.")}</span></li>
          <li className="flex gap-2.5"><Icon name="passport" className="mt-0.5" /><span>{t("Mang thẻ cư trú bản gốc", "在留カードの原本をお持ちください", "Bring your original residence card")}</span></li>
        </ul>
      )}
      <div className="grid gap-2">
        {iv && <Button variant={primary ? "primary" : "secondary"} size={primary ? "lg" : "md"} block icon={primary ? undefined : "calendar"} iconRight={primary ? "calendar" : undefined} onClick={() => toast(t("Đã thêm vào lịch, nhắc trước 1 giờ", "カレンダーに追加しました。1時間前に通知します", "Added to calendar with a 1-hour reminder"), "calendar-check")}>{t("Thêm vào lịch", "カレンダーに追加", "Add to calendar")}</Button>}
        <div className="flex flex-wrap gap-2 *:flex-1">
          {onsite && <ButtonLink variant="secondary" icon="navigation" href={map} target="_blank" rel="noreferrer">{t("Chỉ đường", "道順", "Directions")}</ButtonLink>}
          {!inline && <ButtonLink variant="secondary" href={`/worker/jobs/${job.id}`}>{t("Xem lại việc", "求人を見直す", "Review job")}</ButtonLink>}
        </div>
      </div>
    </Surface>
  );
}

/** 1 dòng ở danh sách bên trái: việc gì, đang ở bước nào, còn bao lâu. Bấm thì đổi phần bên phải, không rời trang. */
export function AppRow({ a, now, selected, onSelect }: { a: Application; now: number; selected: boolean; onSelect: () => void }) {
  const t = useT();
  const lang = useLang();
  const s = useApp();
  const job = findJob(a.jobId, s.customJobs)!;
  const st = appState(a, displayStatus(a, s, now), now);
  const hint = st === "sent" || st === "viewed" ? <>{t("HR trả lời trong", "HRの返信まで", "HR replies within")} <b className="tnum">{fmtLeft(deadlineOf(a, s) - now)}</b></>
    : st === "offer" ? <>{t("Trả lời trong", "回答期限まで", "Reply within")} <b className="tnum">{fmtLeft(a.offerAt! + OFFER_MS - now)}</b></>
    : st === "approved" && a.interview ? <span className="inline-block first-letter:uppercase">{fmtSlot(a.interview.slot, lang)}</span>
    : <>{t("Nộp ngày", "応募日", "Applied")} {fmtDate(new Date(a.appliedAt))}</>;
  return (
    <button type="button" onClick={onSelect} aria-current={selected || undefined} className={`card pressable grid w-full grid-cols-[56px_minmax(0,1fr)] gap-2.5 p-2.5 text-left ${selected ? "card-on" : ""}`} data-id="app-row">
      <JobPhoto job={job} small className="size-14" />
      <span className="grid min-w-0 justify-items-start gap-1">
        <span className="font-bold leading-[1.3]">{jobTitle(job, lang)}</span>
        <span className="t-sm text-muted">{lang === "ja" ? job.companyJa : job.company}</span>
        <ApplicationBadge role="worker" state={st} />
        <span className="t-sm text-muted">{hint}</span>
      </span>
    </button>
  );
}

/** 4 bước từ lúc nộp tới lúc nhận việc. Hồ sơ đã đóng thì không vẽ. */
export function AppProgress({ a, now }: { a: Application; now: number }) {
  const t = useT();
  const s = useApp();
  const at = { sent: 0, viewed: 1, approved: 2, offer: 3, hired: 4 }[appState(a, displayStatus(a, s, now), now) as string];
  if (at === undefined) return null;
  const labels = [t("Đã gửi", "応募済み", "Applied"), t("HR đang xem", "HR確認中", "Reviewing"), t("Phỏng vấn", "面接", "Interview"), t("Nhận việc", "内定", "Offer")];
  return (
    <Surface pad="lg"><Stepper variant="bar" label={t("Tiến trình hồ sơ", "応募の進捗", "Application progress")}>{labels.map((l, i) => <Step key={l} state={stepAt(i, at)} label={l} />)}</Stepper></Surface>
  );
}

/** Chi tiết việc dưới phần tiến độ, xem tại chỗ (QC 2026-12-24). */
export function AppJobDetail({ a, now }: { a: Application; now: number }) {
  const t = useT();
  const s = useApp();
  const job = findJob(a.jobId, s.customJobs)!;
  const p = s.profile!;
  const m = scoreMatch(p, job, s.config.weights);
  const crit = criteriaOf(job, p, m);
  return (
    <>
      <Surface as="section" pad="lg">
        <JobPhoto job={job} className="mb-3 aspect-[4/1] w-full object-[50%_25%]" />
        <h3 className="t-sub mb-3">{t(`Bạn đạt ${crit.met}/${crit.total} tiêu chí`, `条件 ${crit.met}/${crit.total} を満たしています`, `You meet ${crit.met} of ${crit.total} requirements`)}</h3>
        <CriteriaRows job={job} p={p} m={m} />
      </Surface>
      <PayCard key={job.id} job={job} relocate={p.relocate} />
      <JobOverview job={job} km={m.km === null ? null : Math.round(m.km)} start={fmtDate(earliestStart(p, now + 864e5).date)} />
    </>
  );
}

export function AppCard({ a, now }: { a: Application; now: number }) {
  const lang = useLang();
  const t = useT();
  const s = useApp();
  const job = findJob(a.jobId, s.customJobs)!;
  const st = appState(a, displayStatus(a, s, now), now);
  const deadline = deadlineOf(a, s);
  return (
    <Surface as="article" pad="lg" className="grid gap-3">
      <div className="grid gap-2 justify-items-start">
        <ApplicationBadge role="worker" state={st} />
        <JobTitle job={job} />
        <p className="t-sm text-muted">{job.company}, {jobPlace(job, lang)}</p>
      </div>
      {(st === "sent" || st === "viewed") && (
        <>
          <p>{t("HR trả lời trong", "HRの返信まで", "HR replies within")} <b className="tnum" role="timer">{fmtLeft(deadline - now)}</b></p>
          <p className="t-sm text-muted">{t("Quá hạn thì HitoGo gợi ý 3 việc khác.", "期限を過ぎた場合は他の求人を3件ご紹介します。", "If they miss it, HitoGo suggests 3 other jobs.")}</p>
        </>
      )}
      {st === "hired" && <Hired a={a} />}
      {st === "rejected" && (
        <>
          <div><p className="t-sm text-muted">{t("Lý do từ nhà máy", "工場からの理由", "Reason from the plant")}</p><p className="font-medium">{REJECT_REASONS.find((r) => r.id === a.rejectReason)?.[lang] ?? t("Nhà máy chưa chọn hồ sơ lần này.", "今回は見送りとなりました。", "The plant chose someone else this time.")}</p></div>
          <UpSkill jobId={a.jobId} />
        </>
      )}
      {st === "expired" && <p>{t(`HR không trả lời trong ${s.config.deadlineH} giờ nên hồ sơ tự đóng. Bạn nộp việc khác được ngay.`, `${s.config.deadlineH}時間以内に返信がなかったため自動終了しました。他の求人にすぐ応募できます。`, `HR didn't reply within ${s.config.deadlineH} hours, so this closed. You can apply elsewhere now.`)}</p>}
      {st === "lapsed" && <p>{t("Lời mời nhận việc đã quá 48 giờ. Nhà máy đã chuyển sang người khác.", "内定の回答期限（48時間）を過ぎたため、終了しました。", "The 48-hour offer window has passed.")}</p>}
      {(st === "rejected" || st === "expired" || st === "lapsed") && <Alternatives exclude={a.jobId} title={t("Việc khác hợp với bạn", "あなたに合う他の求人", "Other jobs that fit you")} />}
    </Surface>
  );
}

/** Đã nhận việc: các bước còn lại tới ngày đầu. */
function Hired({ a }: { a: Application }) {
  const t = useT();
  const safety = useApp((s) => s.safetyDone);
  const profile = useApp((s) => s.profile);
  const senpai = profile ? senpaiFor(profile, a.jobId) : null;
  const start = profile ? fmtDate(earliestStart(profile, a.decidedAt ?? a.appliedAt).date) : null;
  const steps = [
    { done: true, t: t("Đã nhận việc", "入社を承諾", "Accepted the job"), d: senpai ? t(`${senpai.name} sẽ đón bạn ngày đầu`, `初日は先輩の${senpai.name}さんが迎えます`, `${senpai.name} meets you on day one`) : t("Nhà máy đã nhận được", "工場に通知済み", "The plant has been told") },
    { done: safety, t: t("Học an toàn, 8 phút", "安全教育（8分）", "Safety lesson, 8 minutes"), d: safety ? t("Đã xong", "修了済み", "Done") : t("Bắt buộc trước ca đầu", "初回勤務の前に必須", "Required before your first shift"), href: "/worker/safety" },
    ...(start ? [{ done: false, t: t(`Đi làm từ ${start}, dự kiến`, `${start}から勤務（予定）`, `Start on ${start}, estimated`), d: t("Tính từ ngày duyệt và thủ tục visa", "承認日と在留手続きから算出", "Based on approval and visa steps") }] : []),
  ];
  return (
    <>
      <Stepper label={t("Các bước tiếp theo", "今後の流れ", "Next steps")}>
        {steps.map((x, i) => <Step key={x.t} state={x.done ? "done" : i === steps.findIndex((y) => !y.done) ? "current" : "todo"} label={x.t} note={x.d} href={x.href} />)}
      </Stepper>
      <ButtonLink size="lg" block href={`/worker/start?app=${a.id}`} data-id="btn-day1">{t("Chuẩn bị ngày đầu", "初日の準備", "Prepare for day one")}</ButtonLink>
    </>
  );
}

function Alternatives({ exclude, title }: { exclude: string; title: string }) {
  const t = useT();
  const s = useApp();
  const p = s.profile!;
  const applied = new Set(s.apps.filter((x) => x.candidateId === "me").map((x) => x.jobId));
  const alts = useJobs().filter((j) => j.id !== exclude && !applied.has(j.id))
    .map((j) => ({ j, m: scoreMatch(p, j, s.config.weights) }))
    .filter((r) => r.m.gate.pass)
    .sort((a, b) => b.m.total - a.m.total)
    .slice(0, 3);
  return (
    <div>
      <p className="t-label mb-2">{title}</p>
      <ul className="grid grid-cols-1 gap-2">
        {alts.map(({ j }) => <li key={j.id}><JobSummaryCard nested job={j} dorm={p.relocate} /></li>)}
      </ul>
      {alts.length === 0 && <ButtonLink variant="secondary" href="/worker/jobs">{t("Xem tất cả việc", "すべての求人を見る", "Browse all jobs")}</ButtonLink>}
    </div>
  );
}

function UpSkill({ jobId }: { jobId: string }) {
  const t = useT();
  const s = useApp();
  const job = findJob(jobId, s.customJobs)!;
  const m = scoreMatch(s.profile!, job, s.config.weights);
  if (fitOf(m, s.config.threshold) === "great") return null;
  const ups = suggestImprovements(s.profile!, job, s.config.weights).slice(0, 2);
  if (!ups.length) return null;
  return (
    <div>
      <p className="t-label mb-2">{t("Gợi ý nâng tay nghề cho lần sau", "次回に向けたスキル提案", "Suggestions for next time")}</p>
      <ul className="grid gap-2">{ups.map((u) => <li key={u.id} className="flex gap-3 rounded-2xl bg-brand-soft p-3"><Icon name="trend-up-01" className="text-brand mt-0.5" /><span><b className="block">{u.label}</b><span className="t-sm text-muted">{u.detail}</span></span></li>)}</ul>
      <ButtonLink variant="outline" className="mt-3" href={`/worker/improve?job=${jobId}`}>{t("Cập nhật hồ sơ", "プロフィールを更新", "Update profile")}</ButtonLink>
    </div>
  );
}
