"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, ButtonLink, Icon, Num, toast, FilterGroup, Surface, InlineNote } from "@vn/components/ui";
import { Select } from "@vn/components/Field";
import { CandidateTable, ExcludedCandidates, useCandidates } from "@vn/components/hr/CandidateTable";
import { HirePlan } from "@vn/components/hr/HirePlan";
import { HIRE_PLAN, KEY_JOB_ID } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";
import { batchEligible, needsBatch } from "@vn/lib/hire";
import { hrT } from "@vn/lib/hr-i18n";
import { fitOf } from "@vn/lib/scoring";
import { INTERVIEW_SLOTS, fmtSlot, useApp } from "@vn/lib/store";
import { useReveal } from "@vn/lib/motion";

export default function HRCandidates() {
  const s = useApp();
  const router = useRouter();
  const t = hrT(s.config.hrLang);
  const lang = s.config.hrLang;
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "approved" | "closed">("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [slot, setSlot] = useState(INTERVIEW_SLOTS[0]);
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  const job = findJob(KEY_JOB_ID, s.customJobs)!;

  const { rows, ranked, excluded, now } = useCandidates(KEY_JOB_ID);
  const open = ranked.filter((r) => r.st === "sent" || r.st === "viewed");
  const due = open.filter((r) => r.left < s.config.reminderH * 36e5);
  const fresh = ranked.filter((r) => now - r.a.appliedAt < 864e5).length;
  const approved = ranked.filter((r) => r.st === "approved").length;
  const closedCount = ranked.length - open.length - approved;
  const visibleRanked = ranked.filter(({ st }) => {
    if (statusFilter === "open") return st === "sent" || st === "viewed";
    if (statusFilter === "approved") return st === "approved";
    if (statusFilter === "closed") return st === "rejected" || st === "expired";
    return true;
  });
  const eligible = new Set(batchEligible(ranked.map((r) => ({ appId: r.a.id, gatePass: r.m.gate.pass, fit: fitOf(r.m, s.config.threshold), status: r.st }))));
  const sel = picked.filter((id) => eligible.has(id));
  const oldestLeftH = open.length ? Math.min(...open.map((r) => r.left)) / 36e5 : s.config.deadlineH;
  const crowded = needsBatch(open.length + HIRE_PLAN.queued, Math.max(1, oldestLeftH));
  const decided = rows.filter((r) => r.a.decidedAt);
  const hrs = decided.map((r) => (r.a.decidedAt! - r.a.appliedAt) / 36e5).sort((x, y) => x - y);
  const medianH = hrs.length ? Math.round(hrs[Math.floor(hrs.length / 2)] * 10) / 10 : 0;
  const invite = () => {
    s.decideMany(sel, { slot, mode: "onsite" });
    toast(lang === "ja" ? `${sel.length}名をグループ面接に招待しました` : `Invited ${sel.length} to a group interview · ${fmtSlot(slot, lang)}`, "users-check");
    setPicked([]);
  };

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6" data-reveal>
        <div>
          <p className="t-eyebrow mb-2">{job.companyJa} · {lang === "ja" ? "豊田市" : "Toyota-shi"} · {t.headcount(job.headcount)}</p>
          <h1 className="t-h2">{lang === "ja" ? job.titleJa : job.titleEn}</h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex flex-wrap gap-2">
            <ButtonLink size="sm" variant="secondary" icon="users" href={`/hr/jobs/${KEY_JOB_ID}`}>{lang === "ja" ? "この求人の応募者" : "Applicants for this post"}</ButtonLink>
            <ButtonLink size="sm" variant="outline" icon="briefcase" href="/hr/jobs">{lang === "ja" ? "すべての求人" : "All job posts"}</ButtonLink>
          </div>
          <p className="t-sm text-muted flex items-center gap-2"><Icon name="shield-tick" size={16} />{t.sortedBy}</p>
        </div>
      </div>

      <HirePlan approvedNow={approved} lang={lang} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5" data-reveal>
        <Kpi label={t.kpi.pending} value={open.length} icon="hourglass" />
        <Kpi label={t.kpi.due(s.config.reminderH)} value={due.length} icon="alert-triangle" strong={due.length > 0} />
        <Kpi label={lang === "ja" ? "判断までの時間（中央値）" : "Time to decision (median)"} value={medianH} suffix={lang === "ja" ? "時間" : "h"} icon="clock" />
        <Kpi label={lang === "ja" ? "30日定着率 · 試算" : "30-day retention · simulated"} value={91} suffix="%" icon="check-verified" />
      </div>
      {fresh > 0 && <p className="sr-only">{t.kpi.fresh}: {fresh}</p>}

      {crowded && (
        <div className="mb-5" data-reveal><InlineNote icon="users-check" action={<Button size="sm" variant="secondary" onClick={() => setPicked([...eligible])} disabled={eligible.size === 0}>{lang === "ja" ? `対象 ${eligible.size}名を選択` : `Select ${eligible.size} eligible`}</Button>}><p className="t-base font-medium">{lang === "ja" ? `今週の待機 ${open.length + HIRE_PLAN.queued}名。24時間以内に判断するにはグループ招待を使ってください。` : `${open.length + HIRE_PLAN.queued} applications waiting this week. Turn on group invites to keep the 24h promise.`}</p></InlineNote></div>
      )}

      {due.length > 0 && (
        <div className="mb-5" data-reveal><InlineNote tone="solid" live="assertive" icon="bell-01" action={<Button size="sm" tone="inverse" onClick={() => router.push(`/hr/candidates/${due.sort((a, b) => a.left - b.left)[0].a.id}`)}>{t.reviewNow}</Button>}><p className="t-base font-medium">{t.remind(due.length, s.config.reminderH)}</p></InlineNote></div>
      )}

      <FilterGroup className="mb-4" data-reveal label={lang === "ja" ? "ステータス絞り込み" : "Filter by status"} value={statusFilter} onChange={setStatusFilter} options={[
        { value: "all", label: lang === "ja" ? "すべて" : "All", count: ranked.length },
        { value: "open", label: lang === "ja" ? "未対応" : "Pending", count: open.length },
        { value: "approved", label: lang === "ja" ? "面接案内済" : "Invited", count: approved },
        { value: "closed", label: lang === "ja" ? "対応済" : "Closed", count: closedCount },
      ]} />

      <div data-reveal>
        <CandidateTable rows={visibleRanked} select={{ selected: sel, onChange: setPicked, eligible }}
          empty={ranked.length === 0 ? t.empty : lang === "ja" ? "このステータスの応募者はいません。" : "No applicants with this status."} />
      </div>

      {sel.length > 0 && (
        <div className="sticky bottom-4 z-20 mt-4 ink rounded-2xl p-3 md:p-4 flex flex-wrap items-center gap-3 shadow-[var(--shadow-bottom-2)]" role="region" aria-label={lang === "ja" ? "一括招待" : "Batch invite"}>
          <b className="flex-1 min-w-[160px]">{lang === "ja" ? `${sel.length}名を選択中` : `${sel.length} selected`}</b>
          <Select size="md" className="!w-auto t-sm" value={slot} onChange={(e) => setSlot(e.target.value)} aria-label={lang === "ja" ? "面接日時" : "Interview slot"}>
            {INTERVIEW_SLOTS.map((x) => <option key={x} value={x}>{fmtSlot(x, lang)}</option>)}
          </Select>
          <Button size="sm" tone="inverse" onClick={invite}>{lang === "ja" ? `${sel.length}名をグループ面接に招待` : `Invite ${sel.length} to group interview`}</Button>
        </div>
      )}

      {excluded.length > 0 && <ExcludedCandidates rows={excluded} title={t.excluded(excluded.length)} hint={t.excludedHint} />}
    </div>
  );
}

function Kpi({ label, value, icon, strong, suffix }: { label: string; value: number; icon: "users-check" | "hourglass" | "alert-triangle" | "check-verified" | "clock"; strong?: boolean; suffix?: string }) {
  return (
    <Surface variant={strong ? "accent" : "raised"} pad="sm" className="rounded-[20px]">
      <div className="flex items-center justify-between"><span className={`t-sm ${strong ? "muted-ink" : "text-muted"}`}>{label}</span><Icon name={icon} size={18} className="opacity-60" /></div>
      <p className="t-h2 mt-2 tnum"><Num value={value} format={(n) => (Number.isInteger(value) ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString("en-US")} />{suffix && <span className="t-sub text-muted ml-0.5">{suffix}</span>}</p>
    </Surface>
  );
}
