"use client";
// N04 · Bản đồ cơ hội (PRD L1-R09): khối trong tab Tôi (/worker/profile). Chỉ hiện khi đã có hồ sơ.
// Không cần Plus để xem (LC-02, N04.7). Không hiện điểm % (LC-10). Thời gian là "ước tính" (LC-04).
import { useMemo } from "react";
import { ButtonLink, Icon, Surface } from "../ui";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { countFits, opportunities } from "@vn/lib/opportunity";
import { useApp, useJobs } from "@vn/lib/store";

export function OpportunityMap({ compact }: { compact?: boolean }) {
  const t = useT();
  const lang = useLang();
  const jobs = useJobs();
  const profile = useApp((s) => s.profile);
  const auth = useApp((s) => s.auth);
  const weights = useApp((s) => s.config.weights);
  const threshold = useApp((s) => s.config.threshold);
  const data = useMemo(() => (profile ? { c: countFits(profile, weights, threshold, jobs), ops: opportunities(profile, weights, threshold, jobs) } : null), [profile, weights, threshold, jobs]);
  if (!auth || !profile || !data) return null; // khách: không hiện khối
  const { c, ops } = data;
  const L = (o: { vi: string; en: string; ja: string }) => (lang === "ja" ? o.ja : lang === "en" ? o.en : o.vi);

  return (
    <Surface as="section" className={`${compact ? "p-3" : "p-3 md:p-4"}`} data-id="opportunity-map" aria-labelledby="opp-title">
      <div className="flex items-center gap-2 mb-1">
        <Icon name="route" size={18} />
        <h2 id="opp-title" className={compact ? "font-semibold" : "t-h4"}>{t("Bản đồ cơ hội", "チャンスマップ", "Opportunity map")}</h2>
      </div>
      <p className="t-sm text-muted">{t("Tính trên mọi việc đúng visa của bạn.", "あなたの在留資格で応募できる全求人で計算。", "Based on every job your visa allows.")}</p>

      <dl className="grid grid-cols-3 gap-2 mt-3" role="list">
        {([
          ["great", t("Đạt phần lớn yêu cầu", "条件をほぼ満たす", "Meets most"), c.great],
          ["possible", t("Còn thiếu vài yêu cầu", "一部不足", "Some gaps"), c.possible],
          ["not", t("Chưa đạt yêu cầu", "条件に不足", "Not there yet"), c.not],
        ] as const).map(([k, label, n]) => (
          <div key={k} role="listitem" className={`rounded-2xl p-3 ${k === "great" ? "ink" : "bg-subtle"}`}>
            <dt className={`t-sm ${k === "great" ? "muted-ink" : "text-muted"}`}>{label}</dt>
            <dd className="t-h3 tnum">{n}</dd>
          </div>
        ))}
      </dl>
      {c.hidden > 0 && (
        <p className="t-sm text-muted mt-2 flex gap-2"><Icon name="shield-tick" size={16} />{t(`${c.hidden} việc chưa hợp visa của bạn, xếp cuối danh sách`, `在留資格に合わない${c.hidden}件は一覧の最後に表示`, `${c.hidden} jobs don't match your visa and are listed last`)}</p>
      )}

      {ops.length === 0 ? (
        <p className="mt-3 font-medium">{t("Hồ sơ của bạn đang mở được nhiều việc phù hợp nhất.", "あなたのプロフィールで応募できる求人はすでに最大です。", "Your profile already opens the most matching jobs available.")}</p>
      ) : (
        <>
          <h3 className="font-semibold mt-3 mb-2">{t("Bổ sung gì để mở thêm việc", "何を追加すると求人が増えるか", "What would open more jobs")}</h3>
          <ul className="grid grid-cols-1 gap-2">
            {ops.map((o) => (
              <li key={o.id} className="rounded-2xl border border-line p-3 md:p-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-subtle"><Icon name={o.kind === "relocate" ? "home-02" : o.kind === "jlpt" ? "translate" : "certificate"} size={18} /></span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{L(o)}</p>
                    <p className="t-sm text-brand font-semibold">{t(`Thêm ${o.gain} việc đạt phần lớn yêu cầu`, `条件をほぼ満たす求人が +${o.gain} 件`, `${o.gain} more jobs you mostly qualify for`)}</p>
                    {!compact && o.examples.length > 0 && <p className="t-sm text-muted truncate">{o.examples.map((j) => `${jobTitle(j, lang)} · ${j.company}`).join(" / ")}</p>}
                    {o.weeks && <p className="t-sm text-muted">{t(`Khoảng ${o.weeks} tuần (ước tính)`, `約${o.weeks}週間（目安）`, `About ${o.weeks} weeks (estimate)`)}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <ButtonLink size="sm" variant="secondary" href={o.kind === "relocate" ? "/worker/onboarding?edit=1&step=2" : "/worker/onboarding?edit=1&step=1"}>{t("Tôi đã có", "すでにある", "I already have it")}</ButtonLink>
                  {o.learn && <ButtonLink size="sm" variant="outline" icon="graduation-hat" href={`/worker/learn?cert=${o.learn}`}>{t("Học & ôn thi", "学習・試験対策", "Learn & prepare")}</ButtonLink>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Surface>
  );
}
