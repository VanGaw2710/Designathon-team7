"use client";
// H02 · Tin tuyển dụng (docs/prd/L6-hr-dang-tin.md §5.1, §6 H02). URL: ?filter=<draft|review|open|paused|closed> · ?close=<jobId>
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink, Button, Icon, InlineNote, Dialog, toast, FilterGroup, PostStatusBadge, EmptyState } from "@vn/components/ui";
import { DataTable } from "@vn/components/DataTable";
import { BoostSheet } from "@vn/components/hr/BoostSheet";
import { BoostBadges, JT, postStats } from "@vn/components/hr/JobsTable";
import { POST } from "@vn/lib/status";
import { CITIES } from "@vn/lib/data";
import { findJob, type PostStatus } from "@vn/lib/hr-state";
import { simNow, urlParam, useApp, useNow } from "@vn/lib/store";
import { useReveal } from "@vn/lib/motion";

type Filter = "all" | PostStatus;
const FILTERS: Filter[] = ["all", "open", "review", "draft", "paused", "closed"];

export default function HRJobs() {
  const s = useApp();
  const now = useNow(1000);
  const router = useRouter();
  const lang = s.config.hrLang;
  const t = JT[lang];
  const [filter, setFilter] = useState<Filter>("all");
  const [closing, setClosing] = useState<string | null>(null);
  const [boosting, setBoosting] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useEffect(() => {
    const f = urlParam("filter");
    if (f && (FILTERS as string[]).includes(f)) setFilter(f as Filter);
    const c = urlParam("close");
    if (c) setClosing(c);
  }, []);

  const rows = Object.values(s.posts)
    .map((post) => ({ post, job: findJob(post.jobId, s.customJobs) }))
    .filter((r): r is { post: typeof r.post; job: NonNullable<typeof r.job> } => !!r.job)
    .map((r) => ({ ...r, st: postStats(r.job, s.apps, s, now) }))
    .sort((a, b) => FILTERS.indexOf(a.post.status) - FILTERS.indexOf(b.post.status) || b.post.createdAt - a.post.createdAt);
  const shown = rows.filter((r) => filter === "all" || r.post.status === filter);
  const count = (f: Filter) => (f === "all" ? rows.length : rows.filter((r) => r.post.status === f).length);
  const co = s.company;
  const plantOf = (city: keyof typeof CITIES) => co?.plants.find((p) => p.city === city)?.name ?? (lang === "ja" ? "本社工場" : "Main plant");

  const duplicate = (id: string) => {
    const src = findJob(id, s.customJobs);
    if (!src) return;
    const copyId = `${src.id.split("-copy")[0]}-copy-${Math.floor(simNow(s.clock, s.config.speed) / 1000) % 100000}`;
    s.saveJob({ ...src, id: copyId, titleJa: `${src.titleJa}（コピー）`, titleEn: `${src.titleEn} (copy)`, title: `${src.title} (bản sao)` }, "draft");
    toast(t.cloned, "file-check");
  };
  const togglePause = (id: string, status: PostStatus) => {
    const next = status === "paused" ? "open" : "paused";
    s.setPostStatus(id, next);
    toast(next === "paused" ? t.paused : t.resumed, next === "paused" ? "hourglass" : "check-circle");
  };
  const closingRow = rows.find((r) => r.post.jobId === closing);

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6" data-reveal>
        <div>
          <p className="t-eyebrow mb-2">{co?.nameJa ?? ""}</p>
          <h1 className="t-h2">{t.title}</h1>
          <p className="text-muted mt-1 max-w-[640px]">{t.sub}</p>
        </div>
        <ButtonLink icon="magic-wand-01" href="/hr/jobs/new">{t.newPost}</ButtonLink>
      </div>

      {co && co.status !== "verified" && (
        <div className="mb-5" data-reveal>
          <InlineNote icon={co.status === "pending" ? "hourglass" : "alert-triangle"} tone={co.status === "pending" ? "neutral" : "warning"}>
            {co.status === "pending" ? t.pendingCo : <>{t.needsCo} <Link href="/hr/signup?view=status" className="font-semibold underline underline-offset-2">{t.fixCo}</Link></>}
          </InlineNote>
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState as="section" titleAs="h2" icon="briefcase" title={t.emptyTitle} action={<ButtonLink size="lg" icon="magic-wand-01" href="/hr/jobs/new">{t.emptyCta}</ButtonLink>}>{t.emptyBody}</EmptyState>
      ) : (
        <>
          <FilterGroup className="mb-4" data-reveal label={t.filter} value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ value: f, label: f === "all" ? t.all : POST[f][lang], count: count(f) }))} />

          <div data-reveal>
            <DataTable top caption={lang === "ja" ? "求人一覧" : "Job posts"} rows={shown} rowKey={(r) => r.post.jobId} empty={<EmptyState variant="plain" live title={t.noMatch} />} columns={[
              { key: "job", header: t.th.job, rowHeader: true, wrap: true, className: "min-w-[240px]", cell: ({ job }) => <>
                <Link href={`/hr/jobs/${job.id}`} className="font-semibold hover:underline underline-offset-4" lang="ja">{job.titleJa}</Link>
                <span className="block t-sm text-muted">{job.titleEn}</span>
                <span className="block t-sm text-muted mt-1 flex items-center gap-1"><Icon name="marker-pin-02" size={14} />{plantOf(job.city)} · {CITIES[job.city][lang === "ja" ? "ja" : "vi"]}</span>
              </> },
              { key: "status", header: t.th.status, cell: ({ post }) => <PostStatusBadge status={post.status} /> },
              { key: "hired", header: t.th.hired, className: "tnum", cell: ({ st }) => <><b>{st.hired}</b><span className="text-muted"> / {st.headcount}{t.hiredUnit}</span></> },
              { key: "apps", header: t.th.apps, className: "t-sm", cell: ({ st }) => <>
                <span className="block"><b className="tnum">{st.fresh}</b> {t.fresh}</span>
                <span className="block text-muted"><b className="tnum text-fg">{st.pending}</b> {t.pending}</span>
                <span className={`block ${st.due > 0 ? "font-semibold text-fg" : "text-muted"}`}>{st.due > 0 && <Icon name="alert-triangle" size={14} className="inline mr-1 -mt-0.5" />}<b className="tnum">{st.due}</b> {t.due}</span>
              </> },
              { key: "boost", header: t.th.boost, from: "lg", wrap: true, cell: ({ post }) => <BoostBadges boost={post.boost} lang={lang} now={now} /> },
              { key: "actions", header: t.th.actions, align: "right", cell: ({ post, job }) => (
                <div className="flex flex-wrap justify-end gap-1.5 min-w-[260px]">
                  <ButtonLink size="xs" variant="secondary" icon="users" href={`/hr/jobs/${job.id}`}>{t.view}</ButtonLink>
                  <ButtonLink size="xs" variant="outline" icon="edit-02" href={`/hr/jobs/${job.id}/edit`}>{t.edit}</ButtonLink>
                  <Button size="xs" variant="outline" onClick={() => duplicate(job.id)}>{t.clone}</Button>
                  {(post.status === "open" || post.status === "paused") && <Button size="xs" variant="outline" onClick={() => togglePause(job.id, post.status)}>{post.status === "paused" ? t.resume : t.pause}</Button>}
                  {post.status !== "closed" && <Button size="xs" variant="outline" onClick={() => setClosing(job.id)}>{t.close}</Button>}
                  <Button size="xs" icon="zap" disabled={post.status !== "open"} title={post.status === "open" ? undefined : t.boostOnlyOpen} onClick={() => setBoosting(job.id)}>{t.boost}</Button>
                </div>
              ) },
            ]} />
          </div>
        </>
      )}

      <Dialog open={!!closingRow} onClose={() => setClosing(null)} title={t.closeTitle}
        footer={closingRow && (
          <div className="grid gap-2">
            {closingRow.st.pending > 0 && <Button size="lg" block variant="secondary" icon="users" onClick={() => router.push(`/hr/jobs/${closingRow.job.id}?tab=new`)}>{t.closeReview}</Button>}
            <Button size="lg" block onClick={() => { s.setPostStatus(closingRow.job.id, "closed"); setClosing(null); toast(t.closed, "check-circle"); }}>{t.closeConfirm}</Button>
            <Button size="lg" block variant="ghost" onClick={() => setClosing(null)}>{t.cancel}</Button>
          </div>
        )}>
        {closingRow && (
          <div className="grid gap-3">
            <p className="font-semibold" lang="ja">{closingRow.job.titleJa}</p>
            <InlineNote icon={closingRow.st.pending > 0 ? "alert-triangle" : "info-circle"} tone={closingRow.st.pending > 0 ? "warning" : "neutral"}>
              {closingRow.st.pending > 0 ? t.closeBody(closingRow.st.pending) : t.closeNone}
            </InlineNote>
          </div>
        )}
      </Dialog>

      {boosting && <BoostSheet open={!!boosting} onClose={() => setBoosting(null)} jobId={boosting} />}
    </div>
  );
}
