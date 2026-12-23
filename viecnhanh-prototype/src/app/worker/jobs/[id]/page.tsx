"use client";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button, Icon, IconButton, InlineNote, Dialog, Segmented, Surface, EmptyState, ButtonLink, toast } from "@vn/components/ui";
import { DataScreen, useScreenState } from "@vn/components/ScreenState";
import { Screen } from "@vn/components/worker/Shell";
import { CriteriaRows, criteriaOf } from "@vn/components/Criteria";
import { PayCard } from "@vn/components/worker/Blocks";
import { HiringSteps, JobOverview } from "@vn/components/worker/JobOverview";
import { Scanner } from "@vn/components/worker/Scanner";
import { earliestStart, fmtDate } from "@vn/lib/start";
import { FlightPath } from "@vn/components/worker/FlightPath";
import { JOBS, VISAS, type Job } from "@vn/lib/data";
import { useJobFacts } from "@vn/lib/job-facts";
import { jobsUrl } from "@vn/lib/jobs-url";
import { BoostBadges, JobPhoto, JobSummaryCard, JobTitle, SaveButton, Verified, jobPlace, postedText } from "@vn/components/JobSummaryCard";
import { findJob, postStatusOf } from "@vn/lib/hr-state";
import { SHOWCASE } from "@vn/lib/showcase";
import { shiftLabel } from "@vn/lib/labels";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { fitLabel, fitOf, scoreMatch, suggestImprovements, visasFor, type Fit } from "@vn/lib/scoring";
import { takeHome, yen } from "@vn/lib/pay";
import { appState } from "@vn/lib/status";
import { deadlineOf, fmtLeft, isClosed, loginThenReturn, simNow, urlParam, useApp, useJobs, useNow, useViewer } from "@vn/lib/store";
import { resolveViewTransition } from "@vn/lib/motion";

export default function Page() {
  return <Suspense><JobDetail /></Suspense>;
}

function JobDetail() {
  const t = useT();
  const lang = useLang();
  const ja = lang === "ja";
  const { id } = useParams<{ id: string }>();
  const from = Number(useSearchParams().get("from")) || undefined;
  const router = useRouter();
  const s = useApp();
  const jobs = useJobs();
  const found = findJob(id, s.customJobs);
  const status = postStatusOf(id, s.posts);
  // Nháp / chờ duyệt: người lao động chưa thấy. Tạm dừng / đã đóng: vẫn mở được bằng link, không gửi được (L6-R11.a)
  const job = status === "draft" || status === "review" ? undefined : found;
  const { p, guest } = useViewer();
  const [sheet, setSheet] = useState<null | "apply" | "path" | "done">(null);
  useNow(1000); // đồng hồ đếm ngược ở thanh nút
  useEffect(() => { const v = urlParam("sheet"); if (v === "apply" || v === "path" || v === "done") setSheet(v); }, []);
  const undo = useRef<() => void>(undefined);
  const [dorm, setDorm] = useState(() => (job ? job.dorm !== null && (s.profile?.relocate ?? true) : false));
  useEffect(() => {
    setDorm(job ? job.dorm !== null && (s.profile?.relocate ?? true) : false);
  }, [job?.id, s.profile?.relocate]);
  useEffect(() => {
    resolveViewTransition();
  }, [id]);
  const screen = useScreenState();
  const facts = useJobFacts(found ?? JOBS[0]);
  const missing = <EmptyState className="m-4" titleAs="h1" icon="briefcase" title={t("Không tìm thấy việc này.", "この求人は見つかりません。")} action={<ButtonLink variant="secondary" href="/worker/jobs">{t("Về danh sách", "一覧へ戻る")}</ButtonLink>} />;
  if (!job) return missing;
  if (screen !== "ok") return <div className="p-3 lg:px-0"><DataScreen state={screen} empty={missing} rowClass="h-64">{null}</DataScreen></div>;

  const m = scoreMatch(p, job, s.config.weights);
  const fit = fitOf(m, s.config.threshold);
  const fromFit = from ? fitOf({ ...m, total: from }, s.config.threshold) : undefined;
  const ups = m.gate.pass && fit !== "great" ? suggestImprovements(p, job, s.config.weights).slice(0, 3) : [];
  const now = simNow(s.clock, s.config.speed);
  const mine = s.apps.find((a) => a.candidateId === "me" && a.jobId === job.id && !isClosed(a, s));
  const answered = s.apps.find((a) => a.candidateId === "me" && a.jobId === job.id && a.status === "approved");
  const reply = answered && appState(answered, "approved", now); // approved · offer · hired · declined · lapsed
  const crit = criteriaOf(job, p, m);
  const net = yen(takeHome(job, dorm).net);
  const start = earliestStart(p, now + 864e5);
  const km = m.km === null ? null : Math.round(m.km);
  const visas = visasFor(job.field).map((v) => VISAS[v].short);
  const visaBad = !guest && !m.gate.pass;
  const stopped =
    status === "paused" ? { cta: t("Đang tạm dừng nhận hồ sơ", "応募受付を一時停止中", "Applications paused"), note: t("Nhà máy đang tạm dừng nhận hồ sơ cho việc này.", "この求人は応募の受付を一時停止しています。", "The factory has paused applications for this job.") }
    : status === "closed" ? { cta: t("Tin đã đóng", "募集終了", "Job closed"), note: t("Tin này đã đóng, không nhận hồ sơ mới.", "この求人は募集を終了しました。", "This job is closed and no longer takes applications.") }
    : null;
  const canApply = !stopped && !guest && !reply && !mine;
  const improve = canApply && ups.length > 0;
  // Đủ thẻ cư trú, không có câu hỏi thêm, không có gì phải báo trước thì nộp luôn, rút lại được ở bảng báo thành công
  const send = (opts: { flagged?: boolean; answers?: Record<string, string> }) => {
    undo.current = sendApplication(job, opts, t);
    setSheet(undo.current ? "done" : null);
  };
  const submit = () => {
    if (!s.scanned || job.questions?.length || fit === "not") return setSheet("apply");
    send({});
  };

  return (
    <Screen deps={[id]} className="pb-4 lg:pt-4 lg:pb-0">
      {/* QC 2026-12-24 (đợt 2): bỏ khoảng trống trên dưới, điện thoại cũng có breadcrumb. Đổi tiếng nằm ở header */}
      <nav className="px-3 lg:px-0 pt-2.5 lg:pt-0 mb-2.5 lg:mb-3 min-w-0 t-sm" aria-label={t("Đường dẫn", "パンくずリスト", "Breadcrumb")} data-id="breadcrumb">
        <ol className="flex items-center gap-1.5">
          {[[t("Trang chủ", "ホーム", "Home"), "/worker/jobs"], [t("Danh sách việc làm", "求人一覧", "All jobs"), jobsUrl({})]].map(([label, href]) => <li key={href} className="flex shrink-0 items-center gap-1.5"><Link href={href} className="link-hit -my-2.5 text-muted hover:text-brand hover:underline underline-offset-4">{label}</Link><Icon name="chevron-right-01" size={14} className="text-faint" /></li>)}
          <li className="truncate font-medium" aria-current="page">{jobTitle(job, lang)}</li>
        </ol>
      </nav>
      {/* Màn rộng: cột chính 1 cột, mỗi mục 1 hàng (QC 2026-12-22). */}
      <div className={`px-3 lg:px-0 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] lg:gap-x-4 lg:gap-y-3 lg:items-start`}>
      <div className="grid grid-cols-1 gap-3 min-w-0 content-start">
        {stopped && (
          <InlineNote icon="info-circle" tone="warning" live="polite" action={<ButtonLink size="sm" variant="secondary" href="/worker/jobs">{t("Xem việc khác", "他の求人を見る", "See other jobs")}</ButtonLink>}>
            <b>{stopped.note}</b>{mine && <> {t(`Hồ sơ bạn đã gửi vẫn giữ hạn trả lời ${s.config.deadlineH} giờ.`, `送信済みの応募の返信期限（${s.config.deadlineH}時間）は変わりません。`, `Your application keeps its ${s.config.deadlineH}-hour reply deadline.`)}</>}
          </InlineNote>
        )}
        <Surface as="section" className="p-2" data-reveal>
          <div className="relative">
            <JobPhoto job={job} className="w-full aspect-[5/2] lg:aspect-[4/1] object-[50%_25%]" />
            {/* QC 2026-12-24: nút lưu nổi trên ảnh, góc trên bên phải (đợt 2) */}
            <span className="absolute right-2 top-2 rounded-full bg-surface shadow-[var(--shadow-bottom-2)]"><SaveButton jobId={job.id} title={jobTitle(job, lang)} /></span>
          </div>
          <div className="px-1.5 pt-2.5 pb-1 grid gap-2">
            <JobTitle job={job} as="h1" className="t-h3" />
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-medium">{ja ? job.companyJa : job.company}</span><span className="t-sm"><Verified job={job} /></span></p>
            <p className="flex flex-wrap items-baseline gap-x-2 lg:hidden"><span className="t-num text-brand">{net}</span><span className="t-sm text-muted">{t("về tay/tháng, ước tính", "手取り/月（目安）", "take-home/mo, est.")}</span><b className="t-sm">{t(`${yen(job.hourly)}/giờ`, `時給${yen(job.hourly)}`, `${yen(job.hourly)}/hr`)}</b></p>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 t-sm text-muted">
              <li className="flex gap-1.5"><Icon name="marker-pin-02" size={14} className="mt-[3px]" />{jobPlace(job, lang)}</li>
              <li className="flex gap-1.5"><Icon name="clock" size={14} className="mt-[3px]" />{shiftLabel(job.shift, lang)}</li>
              <li className="flex gap-1.5"><Icon name="calendar" size={14} className="mt-[3px]" />{postedText(facts, t)}{facts.closesInDays !== null && t(`, còn ${facts.closesInDays} ngày`, `、あと${facts.closesInDays}日`, `, ${facts.closesInDays} days left`)}</li>
              <BoostBadges jobId={job.id} as="li" />
            </ul>
          </div>
        </Surface>
      </div>
      {/* QC 2026-12-24: cột phải = thẻ nộp, tiêu chí, banner. Điện thoại: thẻ nộp là thanh đáy, tiêu chí nằm ngay dưới thẻ đầu */}
      <aside className="detail-side max-lg:mt-3 grid grid-cols-1 gap-3 content-start min-w-0" data-id="detail-side">
      <div className="dock dock-side" data-id="detail-dock">
        <div className="mx-auto max-w-[640px] grid gap-2">
          {/* Màn rộng: nút nộp đứng cạnh số tiền ở cột phải, không còn thanh đáy */}
          <div className="hidden lg:grid gap-1 mb-2">
            <p className="t-sub">{jobTitle(job, lang)}</p>
            <p className="t-sm text-muted">{job.company}, {jobPlace(job, lang)}</p>
            <p className="mt-2"><span className="t-num text-brand">{net}</span> <span className="t-sm text-muted">{t("về tay/tháng, ước tính", "手取り/月（目安）", "take-home/mo, est.")}</span></p>
          </div>
          {canApply && visaBad && <p className="flex gap-2 t-sm" role="note"><Icon name="alert-triangle" size={16} className="mt-0.5 text-neg" /><span><b>{t("Visa của bạn chưa hợp việc này.", "在留資格がこの仕事に合っていません。", "Your visa doesn't cover this job.")}</b> {t("Vẫn nộp được, nhưng phải đổi visa trước khi đi làm.", "応募はできますが、就労前に在留資格の変更が必要です。", "You can still apply, but must change visa before starting.")}</span></p>}
          {guest ? <Button size="lg" block onClick={() => router.push(loginThenReturn(`/worker/jobs/${job.id}`))}>{t("Đăng nhập để ứng tuyển", "ログインして応募", "Sign in to apply")}</Button>
            : reply ? <Button size="lg" block onClick={() => router.push("/worker/applications")}>{reply === "offer" ? t("Trả lời lời mời nhận việc", "内定に返答する", "Reply to the offer") : reply === "approved" ? t("Xem lời mời phỏng vấn", "面接の案内を見る") : t("Xem hồ sơ đã gửi", "応募状況を見る", "View application")}</Button>
            : mine ? (
              <>
                <p className="t-sm text-muted text-center">{t("Đã nộp. HR trả lời trong", "応募済み。HRの返信まで", "Applied. HR replies within")} <b className="tnum">{fmtLeft(deadlineOf(mine, s) - now)}</b></p>
                <Button size="lg" block onClick={() => router.push("/worker/applications")}>{t("Xem tiến độ hồ sơ", "応募状況を見る", "View progress")}</Button>
              </>
            )
            : stopped ? <Button size="lg" block disabled>{stopped.cta}</Button>
            : <Button size="lg" block onClick={submit} data-id="btn-apply">{t("Nộp hồ sơ", "応募する", "Apply")}</Button>}
          {improve && <Button block variant="outline" onClick={() => router.push(`/worker/improve?job=${job.id}`)}>{t("Cập nhật hồ sơ", "プロフィールを更新", "Update profile")}</Button>}
        </div>
      </div>
        {guest ? (
          <Surface as="section" pad="lg" className="bg-brand-soft" aria-labelledby="why-h">
            <h2 id="why-h" className="t-sub">{t("Việc này có hợp với bạn không?", "この仕事はあなたに合っていますか？")}</h2>
            <p className="text-muted mt-1">{t("Trả lời 3 câu, AI kiểm visa và cho biết bạn còn thiếu gì.", "3つの質問に答えると、AIが在留資格と条件を確認します。", "Answer 3 questions. AI checks your visa and what's missing.")} {t("Việc này nhận visa", "必要な在留資格：", "Visas accepted:")} {visas.join(", ")}.</p>
          </Surface>
        ) : (
        <Surface as="section" pad="lg" id="ly-do" className="scroll-mt-20" data-reveal aria-labelledby="why-h">
          <h2 id="why-h" className="t-sub">{t(`Bạn đạt ${crit.met}/${crit.total} tiêu chí`, `条件 ${crit.met}/${crit.total} を満たしています`, `You meet ${crit.met} of ${crit.total} requirements`)}</h2>
          <p className="text-muted mt-1 mb-3">{crit.met === crit.total ? t("Hồ sơ của bạn khớp hết yêu cầu nhà máy đưa ra.", "工場の条件をすべて満たしています。", "Your profile meets everything the plant asks for.") : !m.gate.pass ? m.gate.reason : t("Mục còn thiếu có dấu cảnh báo. Bạn vẫn nộp được, HR sẽ xem xét.", "不足している条件に印が付いています。このまま応募もできます。", "Gaps are marked. You can still apply for HR review.")}</p>
          <CriteriaRows job={job} p={p} m={m} />
          {ups.length > 0 && (
            <ul className="grid gap-2 mt-3">
              {ups.map((u) => (
                <li key={u.id} className="flex items-start gap-3 rounded-2xl bg-subtle p-3">
                  <Icon name="trend-up-01" className="mt-0.5" />
                  <span className="min-w-0"><b className="block">{u.label}</b><span className="t-sm text-muted">{u.detail}{fitOf({ ...m, total: m.total + u.gain }, s.config.threshold) === "great" && ` ${t("Thêm mục này là đạt phần lớn yêu cầu.", "追加すると条件をほぼ満たします。", "Adding this means you meet most requirements.")}`}</span></span>
                </li>
              ))}
            </ul>
          )}
        </Surface>
        )}
        <Link href="/worker/ask" className="card-flat pressable relative hidden aspect-[4/1] overflow-hidden lg:block" data-id="detail-banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SHOWCASE.brand.bannerAsk} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-y-0 left-0 grid w-3/5 content-center pl-4"><b className="t-sub text-brand">{t("Còn phân vân?", "迷っていますか？", "Not sure yet?")}</b><span className="t-sm">{t("Hỏi trợ lý AI về việc này", "AIに相談してみましょう", "Ask the AI assistant")}</span></span>
        </Link>
      </aside>
      <div className="grid grid-cols-1 gap-3 min-w-0 content-start lg:col-start-1 max-lg:mt-3">
        <div id="luong" className="scroll-mt-20" data-reveal><PayCard key={job.id} job={job} relocate={p.relocate} dorm={dorm} onDormChange={setDorm} /></div>

        <JobOverview job={job} km={km} start={fmtDate(start.date)} />

        {(SHOWCASE.gallery[job.id]?.length ?? 0) > 0 && (
            <Surface as="section" pad="lg" data-reveal>
              <h2 className="t-sub mb-2">{t("Ký túc xá và tiện ích, ảnh minh hoạ", "寮と設備（イメージ）", "Dorm and facilities, sample photos")}</h2>
              <ul className="flex gap-2 overflow-x-auto no-scrollbar snap-x">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {SHOWCASE.gallery[job.id].map((src, i) => <li key={src} className="snap-start shrink-0 w-[70%] md:w-[48%]"><img src={src} alt={t(`Tiện ích ${job.company} ${i + 1} (minh hoạ)`, `${job.company}の設備 ${i + 1}（イメージ）`)} className="w-full aspect-[4/3] object-cover rounded-xl" /></li>)}
              </ul>
            </Surface>
          )}

        <Surface as="section" pad="lg" data-reveal aria-labelledby="steps-h" data-id="hiring-steps">
          <h2 id="steps-h" className="t-sub mb-3">{t("Quy trình tuyển", "選考の流れ", "Hiring steps")}</h2>
          <HiringSteps />
          <Button className="mt-3" size="sm" variant="secondary" icon="route" onClick={() => setSheet("path")}>{t("Xem các bước đến ngày đi làm", "初出勤までの流れを見る", "See the steps to day one")}</Button>
        </Surface>

        <div data-reveal>
          <InlineNote icon="shield-tick">{t("Trước ngày đầu có 8 phút học an toàn bằng tiếng Việt: biển báo Kanji, quy tắc máy và 5S.", "初出勤前にベトナム語で8分の安全教育があります。漢字の標識、機械のルール、5Sを学びます。", "Before day one there's an 8-minute safety lesson in Vietnamese: Kanji signs, machine rules and 5S.")}</InlineNote>
        </div>
      </div>
      <section className="mt-5 lg:mt-2 lg:col-start-1" data-id="similar-jobs" aria-label={t("Việc tương tự", "類似の求人")}>
        <h2 className="t-sub mb-3">{t("Việc tương tự", "類似の求人")}</h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {jobs.filter((j) => j.id !== job.id && j.field === job.field).map((j) => ({ j, m: scoreMatch(p, j, s.config.weights) })).sort((a, b) => b.m.total - a.m.total).slice(0, 4)
            .map((r) => <JobSummaryCard key={r.j.id} job={r.j} dorm={p.relocate} />)}
        </div>
      </section>
      </div>

      <FlightPath p={p} job={job} from={now + 864e5} open={sheet === "path"} onClose={() => setSheet(null)} />
      <ApplySheet key={job.id} open={sheet === "apply"} fit={fit} visaBad={visaBad} onClose={() => setSheet(null)} onSend={send} job={job} />
      <AppliedSheet open={sheet === "done"} onClose={() => setSheet(null)} job={job} hours={s.config.deadlineH}
        onUndo={undo.current && (() => { undo.current?.(); setSheet(null); toast(t("Đã rút lại hồ sơ", "応募を取り消しました", "Application withdrawn"), "info-circle"); })} />
    </Screen>
  );
}

/** Nộp hồ sơ, trả về hàm rút lại. Không gửi được (tin vừa dừng) thì báo toast và trả về undefined. */
function sendApplication(job: Job, opts: { flagged?: boolean; answers?: Record<string, string> }, t: ReturnType<typeof useT>) {
  const { apps, apply, restoreApps } = useApp.getState();
  const id = apply(job.id, opts);
  if (id) return () => restoreApps([id], apps);
  toast(t("Tin vừa ngừng nhận hồ sơ, hồ sơ chưa được gửi", "募集が停止されたため、応募は送信されていません", "This job just stopped taking applications. Yours was not sent"), "info-circle");
}

/** Nộp thành công: nói rõ bước kế tiếp, sang tiến độ hoặc tìm tiếp (QC 2026-12-24, thay cho toast). */
function AppliedSheet({ open, onClose, job, hours, onUndo }: { open: boolean; onClose: () => void; job: Job; hours: number; onUndo?: () => void }) {
  const t = useT();
  const router = useRouter();
  const lang = useLang();
  return (
    <Dialog open={open} onClose={onClose} title={t("Đã nộp hồ sơ", "応募が完了しました", "Application sent")}
      footer={
        <div className="dialog-actions">
          <Button size="lg" block data-id="btn-applied-progress" onClick={() => router.push("/worker/applications")}>{t("Xem tiến độ", "応募状況を見る", "View progress")}</Button>
          <Button size="lg" block variant="secondary" onClick={() => router.push(jobsUrl({}))}>{t("Tìm việc khác", "他の求人を探す", "Find more jobs")}</Button>
        </div>
      }>
      <div className="grid justify-items-center gap-3 text-center" data-id="applied-ok">
        <span className="ok-ring grid size-16 place-items-center rounded-full bg-[var(--color-bg-positive-subtle)] text-pos"><Icon name="check-circle" size={36} /></span>
        <div><p className="t-h4">{jobTitle(job, lang)}</p><p className="text-muted">{lang === "ja" ? job.companyJa : job.company}, {jobPlace(job, lang)}</p></div>
        <p>{t(`Nhà máy trả lời trong ${hours} giờ. Có tin, HitoGo báo trong app và qua Zalo.`, `工場から${hours}時間以内に返信があります。アプリとZaloでお知らせします。`, `The plant replies within ${hours} hours. HitoGo tells you in the app and on Zalo.`)}</p>
        {onUndo && <Button variant="ghost" size="sm" onClick={onUndo} data-id="btn-applied-undo">{t("Nộp nhầm? Rút lại hồ sơ", "応募を取り消す", "Sent by mistake? Withdraw")}</Button>}
      </div>
    </Dialog>
  );
}

/** Hỏi thêm trước khi nộp: quét thẻ cư trú, câu hỏi của nhà máy, hoặc cảnh báo còn thiếu yêu cầu. */
function ApplySheet({ open, onClose, onSend, job, fit, visaBad }: { open: boolean; onClose: () => void; onSend: (opts: { flagged?: boolean; answers?: Record<string, string> }) => void; job: Job; fit: Fit; visaBad: boolean }) {
  const t = useT();
  const lang = useLang();
  const s = useApp();
  const qs = job.questions ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answered = qs.every((q) => answers[q.id]);
  return (
    <Dialog open={open} onClose={onClose} title={t(`Nộp hồ sơ cho ${job.company}`, `${job.company}に応募する`, `Apply to ${job.company}`)}
      footer={
        <div className="dialog-actions">
          <Button size="lg" block data-id="btn-apply-confirm" disabled={!s.scanned || !answered} onClick={() => onSend({ flagged: fit !== "great", answers })}>
            {!s.scanned ? t("Quét thẻ cư trú trước", "先に在留カードを撮影", "Scan your card first") : !answered ? t("Trả lời câu hỏi của nhà máy", "工場の質問に回答", "Answer the plant's questions") : t("Nộp hồ sơ", "応募する", "Apply")}
          </Button>
          <Button block variant="secondary" onClick={onClose}>{t("Để sau", "あとで", "Later")}</Button>
        </div>
      }>
      <div className="grid gap-3">
        {!s.scanned && (
          <section className="grid gap-3" aria-labelledby="card-h">
            <h3 id="card-h" className="t-label">{t("Quét thẻ cư trú", "在留カードの撮影", "Scan your residence card")}</h3>
            <p className="t-sm text-muted">{t("Quét 1 lần, dùng cho mọi lần nộp. Nhà máy thấy loại visa, không thấy số thẻ.", "1回の撮影で全ての応募に使えます。工場には在留資格のみ表示され、番号は表示されません。", "Scan once for every application. Plants see your visa type, never the card number.")}</p>
            <Scanner done={false} onResult={() => s.setScanned(true)} />
          </section>
        )}
        {qs.map((q) => (
          <div key={q.id}>
            <p className="t-label mb-2">{q[lang]}</p>
            <Segmented label={q[lang]} value={answers[q.id] ?? ""} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} options={q.options.map((o) => ({ value: o.vi, label: o[lang] }))} />
          </div>
        ))}
        {fit !== "great" && (
          <InlineNote tone="warning">{visaBad
            ? <><b>{t("Visa của bạn chưa hợp việc này.", "在留資格がこの仕事に合っていません。", "Your visa doesn't cover this job.")}</b> {t("Bạn phải đổi visa xong mới được đi làm.", "在留資格の変更後でなければ就労できません。", "You must change visa before you can start.")}</>
            : t("Hồ sơ của bạn chưa đủ hết yêu cầu. HR sẽ thấy điều này khi xem.", "条件をすべて満たしていません。HRにもその旨が表示されます。", "You don't meet every requirement yet. HR will see that.")}</InlineNote>
        )}
        <p className="t-sm text-muted">{t(`HR trả lời trong ${s.config.deadlineH} giờ. Quá hạn thì HitoGo gợi ý 3 việc khác.`, `HRは${s.config.deadlineH}時間以内に返信します。期限を過ぎた場合は他の求人を3件ご紹介します。`, `HR replies within ${s.config.deadlineH} hours. If not, HitoGo suggests 3 other jobs.`)}</p>
      </div>
    </Dialog>
  );
}
