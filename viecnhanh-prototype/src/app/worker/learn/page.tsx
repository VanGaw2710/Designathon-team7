"use client";
// N16 · Học & ôn thi (PRD L4 §6 N16, report §5.2 W1). Toàn bộ lộ trình / nơi học / câu luyện là dữ liệu minh hoạ (LC-12).
// URL: ?cert=forklift|weld_jis|lathe_3|tamakake|jlpt · không có / sai → danh sách · ?job=<id> (quay về việc đang xem) · ?q=answered.
// Trạng thái Plus: ?demo=profile (khoá) · ?demo=plus-trial (mở) · ?state=expired (hết hạn, khoá lại).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, Icon, InlineNote, toast } from "@vn/components/ui";
import { PlusSheet } from "@vn/components/worker/PlusSheet";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { CERTS, DEMO_PROFILE, JLPT_SHORT, type CertId } from "@vn/lib/data";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { isLearnId, LEARN, LEARN_IDS, type LearnId } from "@vn/lib/learn-data";
import { unlockFor } from "@vn/lib/opportunity";
import { yen } from "@vn/lib/pay";
import { simNow, urlParam, useApp } from "@vn/lib/store";

export default function LearnPage() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const s = useApp();
  const [id, setId] = useState<LearnId | null>(null);
  const [job, setJob] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const c = urlParam("cert");
    setId(isLearnId(c) ? c : null);
    setJob(urlParam("job"));
    setExpired(urlParam("state") === "expired");
    if (urlParam("q") === "answered" && isLearnId(c)) setPick(LEARN[c].quiz.answer);
  }, []);

  const L = (o: { vi: string; en: string; ja: string }) => (lang === "ja" ? o.ja : lang === "en" ? o.en : o.vi);
  const p = s.profile ?? DEMO_PROFILE;
  const now = simNow(s.clock, s.config.speed);
  const hasPlus = !expired && (s.plus.status === "trial" || s.plus.status === "gifted") && (!s.plus.until || s.plus.until > now);
  const unlock = useMemo(() => (id ? unlockFor(p, id, s.config.weights, s.config.threshold) : null), [p, id, s.config.weights, s.config.threshold]);
  const owned = id ? (id === "jlpt" ? p.jlpt >= 4 : p.certs.includes(id as CertId)) : false;

  // N16.9: không có tham số → danh sách chứng chỉ + tiếng Nhật
  if (!id)
    return (
      <Screen className="max-w-[760px] lg:pt-4" deps={[id]}>
        <TopBar back="/worker/jobs" title={t("Học & ôn thi", "学習・試験対策", "Learn & prepare")} />
        <div className="px-5 lg:px-4 pb-10 grid gap-3">
          <p className="text-muted" data-reveal>{t("Chọn chứng chỉ để xem lộ trình học và việc sẽ mở thêm.", "資格を選ぶと、学習ルートと増える求人が見られます。", "Pick a certificate to see the study path and the jobs it opens.")}</p>
          <ul className="grid gap-2" data-reveal>
            {LEARN_IDS.map((k) => {
              const g = unlockFor(p, k, s.config.weights, s.config.threshold).gain;
              return (
                <li key={k}>
                  <Link href={`/worker/learn?cert=${k}`} onClick={() => { setId(k); setPick(null); }} className="card pressable p-4 flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-subtle"><Icon name={k === "jlpt" ? "translate" : "certificate"} size={20} /></span>
                    <span className="flex-1 min-w-0"><b className="block">{L(LEARN[k].name)}</b><span className="t-sm text-muted">{k === "jlpt" ? `JLPT ${JLPT_SHORT[Math.min(4, p.jlpt + 1)]}` : CERTS[k].ja}</span></span>
                    {g > 0 && <span className="badge bg-brand-soft text-brand shrink-0">{t(`+${g} việc`, `+${g}件`, `+${g} jobs`)}</span>}
                    <Icon name="chevron-right-01" className="text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="t-sm text-muted flex gap-2"><Icon name="shield-tick" size={16} />{t("Tìm việc và ứng tuyển luôn miễn phí.", "求人検索と応募はずっと無料です。", "Finding and applying for jobs is always free.")}</p>
        </div>
      </Screen>
    );

  const info = LEARN[id];
  const back = job ? `/worker/jobs/${job}` : "/worker/jobs";
  const addCert = () => {
    if (!s.profile) return router.push("/worker/onboarding?edit=1&step=1");
    s.setProfile(id === "jlpt" ? { ...s.profile, jlpt: Math.min(4, s.profile.jlpt + 1) } : { ...s.profile, certs: [...new Set([...s.profile.certs, id as CertId])] });
    toast(t("Đã thêm vào hồ sơ. HR sẽ kiểm khi phỏng vấn.", "プロフィールに追加しました。面接時にHRが確認します。", "Added to your profile. HR checks it at interview."), "check-circle");
    router.push(back);
  };
  const locked = (plus: boolean) => plus && !hasPlus;

  return (
    <Screen className="max-w-[760px] lg:pt-4" deps={[id]}>
      <TopBar back={back} title={t("Học & ôn thi", "学習・試験対策", "Learn & prepare")} sub={id === "jlpt" ? `JLPT ${JLPT_SHORT[Math.min(4, p.jlpt + 1)]}` : CERTS[id as CertId].ja} />
      <div className="px-5 lg:px-4 pb-28 lg:pb-10 grid gap-4">
        <section className="card p-6" data-reveal data-id="learn-goal">
          <p className="t-eyebrow text-muted">{t("Mục tiêu", "目標", "Goal")}</p>
          <h1 className="t-h3 mt-1">{L(info.name)}</h1>
          <p className="t-sm text-muted">{id === "jlpt" ? `JLPT / JFT · ${JLPT_SHORT[Math.min(4, p.jlpt + 1)]}` : CERTS[id as CertId].ja}</p>
          {unlock && unlock.gain > 0 ? (
            <>
              <p className="mt-4 t-lg font-semibold">{t(`Có chứng chỉ này → mở thêm ${unlock.gain} việc Rất phù hợp`, `取得すると「高い適合」が ${unlock.gain} 件増えます`, `With it → ${unlock.gain} more great-fit jobs`)}</p>
              <ul className="mt-2 grid gap-1">
                {unlock.examples.map((j) => <li key={j.id} className="t-sm text-muted flex gap-2"><Icon name="briefcase" size={16} />{jobTitle(j, lang)} · {j.company}</li>)}
              </ul>
            </>
          ) : (
            <p className="mt-4 text-muted">{owned ? t("Bạn đã có chứng chỉ này trong hồ sơ.", "この資格はすでにプロフィールにあります。", "You already have this on your profile.") : t("Chứng chỉ này chưa mở thêm việc Rất phù hợp cho hồ sơ hiện tại, nhưng vẫn cộng điểm ở nhiều việc khác.", "現在のプロフィールでは「高い適合」は増えませんが、多くの求人で加点されます。", "It won't add great-fit jobs for your current profile, but it still helps on many jobs.")}</p>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 t-sm">
            <span><span className="text-muted">{t("Thời gian", "期間", "Time")}: </span><b>{t(`khoảng ${info.weeks} tuần (ước tính)`, `約${info.weeks}週間（目安）`, `about ${info.weeks} weeks (estimate)`)}</b></span>
            <span><span className="text-muted">{t("Chi phí thi / khoá", "受講・受験料", "Course / exam fee")}: </span><b>{t(`khoảng ${yen(info.cost)} (ước tính)`, `約${yen(info.cost)}（目安）`, `about ${yen(info.cost)} (estimate)`)}</b></span>
          </div>
        </section>

        <section className="card p-6" data-reveal data-id="learn-path">
          <h2 className="t-h4 mb-3">{t("Lộ trình 3 chặng", "3ステップの学習ルート", "3-step path")}</h2>
          <ol className="grid gap-3">
            {info.steps.map((st, i) => (
              <li key={i}>
                <button
                  className={`w-full text-left rounded-2xl border border-line p-4 ${locked(st.plus) ? "pressable" : ""}`}
                  onClick={() => locked(st.plus) && setSheet(true)}
                  aria-disabled={!locked(st.plus) ? undefined : true}
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-subtle t-sm font-semibold tnum">{i + 1}</span>
                    <span className="flex-1 min-w-0 font-semibold">{L(st.t)}</span>
                    {st.plus && (hasPlus ? <span className="badge bg-brand-soft text-brand">Plus</span> : <span className="badge badge-dash flex items-center gap-1"><Icon name="lock-01" size={14} />{t("Có trong Plus", "Plusで利用可", "In Plus")}</span>)}
                  </span>
                  <span className={`mt-3 block h-2 rounded-full bg-subtle overflow-hidden ${locked(st.plus) ? "opacity-50" : ""}`}>
                    <span className="block h-full ink rounded-full" style={{ width: `${st.pct}%` }} />
                  </span>
                  <span className="t-sm text-muted tnum mt-1 block">{t(`Đã xong ${st.pct}%`, `${st.pct}% 完了`, `${st.pct}% done`)}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="card p-6" data-reveal data-id="learn-quiz">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="t-h4">{t("Câu luyện mẫu", "サンプル問題", "Sample question")}</h2>
            <span className="badge">{t("Miễn phí", "無料", "Free")}</span>
          </div>
          <p className="font-medium">{L(info.quiz.q)}</p>
          <ul className="grid gap-2 mt-3" role="radiogroup">
            {info.quiz.options.map((o, i) => {
              const done = pick !== null, right = i === info.quiz.answer, me = pick === i;
              return (
                <li key={i}>
                  <button role="radio" aria-checked={me} disabled={done} onClick={() => setPick(i)}
                    className={`pressable w-full text-left flex items-center gap-3 rounded-2xl border p-3 ${done && right ? "border-[var(--color-border-accent-solid)] ring-1 ring-[var(--color-border-accent-solid)]" : "border-line"} ${done && me && !right ? "bg-subtle" : ""}`}>
                    <span className="flex-1">{L(o)}</span>
                    {done && right && <Icon name="check-circle" label={t("Đúng", "正解", "Correct")} />}
                    {done && me && !right && <Icon name="x-circle" label={t("Sai", "不正解", "Wrong")} />}
                  </button>
                </li>
              );
            })}
          </ul>
          {pick !== null && (
            <div className="mt-3" aria-live="polite">
              <InlineNote icon="lightbulb" tone="ink">{(pick === info.quiz.answer ? t("Đúng rồi. ", "正解です。", "Correct. ") : t("Chưa đúng. ", "不正解です。", "Not quite. ")) + L(info.quiz.why)}</InlineNote>
            </div>
          )}
          <button className="t-sm underline underline-offset-4 mt-3" onClick={() => (hasPlus ? toast(t("Mở bộ câu luyện đầy đủ (mô phỏng)", "全問題を開く（シミュレーション）", "Opening full question set (simulated)"), "book-open") : setSheet(true))}>
            {hasPlus ? t("Làm tiếp bộ câu luyện", "続けて練習する", "Continue practising") : t("Thêm câu luyện · Có trong Plus", "さらに練習 · Plusで利用可", "More questions · In Plus")}
          </button>
        </section>

        <section className="card p-6" data-reveal data-id="learn-places">
          <h2 className="t-h4 mb-3">{t("Nơi học và thi ở Aichi", "愛知県の講習・試験会場", "Where to train and test in Aichi")}</h2>
          <ul className="grid gap-3">
            {info.places.map((pl) => (
              <li key={pl.name} className="flex gap-3"><Icon name="marker-pin-02" className="mt-1 shrink-0" /><span><b className="block">{pl.name}</b><span className="t-sm text-muted">{L(pl.city)} · {L(pl.note)}</span></span></li>
            ))}
          </ul>
        </section>

        {expired && <InlineNote icon="alert-circle" tone="warn">{t("Gói Plus đã hết hạn. Tiến độ vẫn được giữ, gia hạn để mở lại phần khoá.", "Plusの期限が切れました。進捗は保存されています。", "Plus has expired. Progress is saved; renew to unlock again.")}</InlineNote>}
        <p className="t-sm text-muted flex gap-2"><Icon name="shield-tick" size={16} />{t("Tìm việc và ứng tuyển luôn miễn phí. Lộ trình, nơi học và câu luyện là dữ liệu minh hoạ.", "求人検索と応募はずっと無料。学習ルート・会場・問題は例示データです。", "Finding and applying for jobs is always free. Path, venues and questions are illustrative data.")}</p>
      </div>

      <div className="fixed lg:sticky bottom-0 inset-x-0 z-20 bg-[color-mix(in_oklab,var(--color-bg-canvas)_90%,transparent)] backdrop-blur-xl border-t border-hair lg:border-0">
        <div className="px-5 lg:px-4 pt-3 pb-3 safe-b">
          <Button size="lg" variant="secondary" block icon="certificate" disabled={owned} onClick={addCert}>
            {owned ? t("Đã có trong hồ sơ", "プロフィールに追加済み", "Already on your profile") : t("Tôi đã có chứng chỉ · Thêm vào hồ sơ", "取得済み · プロフィールに追加", "I have it · Add to profile")}
          </Button>
        </div>
      </div>
      <PlusSheet open={sheet} onClose={() => setSheet(false)} reason="learn" />
    </Screen>
  );
}
