"use client";
// H05 · Hồ sơ theo tin (docs/prd/L7-hr-xu-ly-ho-so.md §6 H05). URL: ?tab=new|viewed|interview|hired|closed
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink, Icon, InlineNote, FilterGroup, PostStatusBadge, EmptyState } from "@vn/components/ui";
import { CandidateTable, ExcludedCandidates, useCandidates, type CandRow } from "@vn/components/hr/CandidateTable";
import { JT, postStats } from "@vn/components/hr/JobsTable";
import { CITIES } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";
import { hrT } from "@vn/lib/hr-i18n";
import { urlParam, useApp } from "@vn/lib/store";
import { useReveal } from "@vn/lib/motion";

type Tab = "new" | "viewed" | "interview" | "hired" | "closed";
const TABS: Tab[] = ["new", "viewed", "interview", "hired", "closed"];

const C = {
  en: {
    back: "All job posts",
    tabs: { new: "New", viewed: "Viewed", interview: "Interview", hired: "Hired", closed: "Declined / expired" } as Record<Tab, string>,
    edit: "Edit post",
    hired: "Hired / needed",
    excluded: (n: number) => `${n} auto-excluded for this post — residence status doesn't permit this work`,
    excludedHint: "Checked against the residence card. They never appear in your list.",
    paused: "This post is paused. Workers can't find it, but applications already received still need a reply within 24h.",
    closed: "This post is closed. Applications already received still need a reply within 24h.",
    emptyAll: "No applications for this post yet. Workers who match get notified once the post is hiring.",
    emptyTab: "No applicants in this tab.",
    overview: "Main dashboard",
    notFound: "This post was not found.",
    sorted: "Ranked by fit level · visa already verified",
  },
  ja: {
    back: "求人一覧",
    tabs: { new: "新着", viewed: "確認中", interview: "面接", hired: "採用決定", closed: "見送り・期限切れ" } as Record<Tab, string>,
    edit: "求人を編集",
    hired: "採用 / 募集",
    excluded: (n: number) => `この求人で${n}名を自動除外 — 在留資格がこの業務に該当しません`,
    excludedHint: "在留カードで確認済み。一覧には表示されません。",
    paused: "この求人は一時停止中です。新しい応募は来ませんが、受付済みの応募には24時間以内の返答が必要です。",
    closed: "この求人は終了しました。受付済みの応募には24時間以内の返答が必要です。",
    emptyAll: "まだ応募はありません。募集中になると、条件に合う求職者へ通知されます。",
    emptyTab: "このタブに該当する応募者はいません。",
    overview: "ダッシュボード",
    notFound: "この求人は見つかりません。",
    sorted: "適合レベル順・在留資格確認済み",
  },
};

export default function JobApplicants() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const { rows, ranked, excluded, now } = useCandidates(id);
  const lang = s.config.hrLang;
  const c = C[lang];
  const t = hrT(lang);
  const [tab, setTab] = useState<Tab>("new");
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useEffect(() => { const v = urlParam("tab"); if (v && (TABS as string[]).includes(v)) setTab(v as Tab); }, []);

  const job = findJob(id, s.customJobs);
  if (!job) return <EmptyState titleAs="h1" icon="briefcase" title={c.notFound} action={<ButtonLink variant="secondary" href="/hr/jobs">{c.back}</ButtonLink>} />;
  const post = s.posts[job.id];
  const status = post?.status ?? "open";
  const st = postStats(job, s.apps, s, now);

  const tabOf = (r: CandRow): Tab => (r.st === "sent" ? "new" : r.st === "viewed" ? "viewed" : r.st === "approved" ? (r.a.accepted ? "hired" : "interview") : "closed");
  const n = (k: Tab) => ranked.filter((r) => tabOf(r) === k).length;
  const shown = ranked.filter((r) => tabOf(r) === tab);

  return (
    <div ref={root}>
      <Link href="/hr/jobs" className="inline-flex items-center gap-2 t-sm text-muted hover:text-fg mb-4"><Icon name="arrow-left" size={16} />{c.back}</Link>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6" data-reveal>
        <div>
          <p className="t-eyebrow mb-2 flex items-center gap-2"><Icon name="marker-pin-02" size={14} />{job.companyJa} · {CITIES[job.city][lang === "ja" ? "ja" : "vi"]}</p>
          <h1 className="t-h2" lang="ja">{job.titleJa}</h1>
          <p className="text-muted">{job.titleEn}</p>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <PostStatusBadge status={status} />
            <span className="t-sm"><span className="text-muted">{c.hired}:</span> <b className="tnum">{st.hired}</b> / {st.headcount}</span>
            <span className="t-sm text-muted flex items-center gap-1"><Icon name="shield-tick" size={14} />{c.sorted}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <ButtonLink variant="outline" href="/hr">{c.overview}</ButtonLink>
          <ButtonLink variant="secondary" icon="edit-02" href={`/hr/jobs/${job.id}/edit`}>{c.edit}</ButtonLink>
        </div>
      </div>

      {(status === "paused" || status === "closed") && (
        <div className="mb-5" data-reveal><InlineNote icon="alert-triangle" tone="warning">{status === "paused" ? c.paused : c.closed}{st.pending > 0 && <> <b>({st.pending} {JT[lang].pending})</b></>}</InlineNote></div>
      )}

      {rows.length === 0 ? (
        <EmptyState as="section" icon="users" title={c.emptyAll} />
      ) : (
        <>
          <FilterGroup className="mb-4" data-reveal label={JT[lang].filter} value={tab} onChange={setTab} options={TABS.map((k) => ({ value: k, label: c.tabs[k], count: n(k) }))} />
          <div data-reveal><CandidateTable rows={shown} empty={c.emptyTab} /></div>
        </>
      )}

      <ExcludedCandidates rows={excluded} title={c.excluded(excluded.length)} hint={c.excludedHint} />
      <p className="sr-only">{t.sortedBy}</p>
    </div>
  );
}
