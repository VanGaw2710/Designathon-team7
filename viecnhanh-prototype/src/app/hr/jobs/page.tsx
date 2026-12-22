"use client";
// H02 · Tin tuyển dụng (docs/prd/L6-hr-dang-tin.md §5.1, §6 H02). URL: ?filter=<draft|review|open|paused|closed> · ?close=<jobId>
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, Icon, InlineNote, Sheet, toast } from "@vn/components/ui";
import { BoostSheet } from "@vn/components/hr/BoostSheet";
import { BoostBadges, JT, POST_STATUS, PostStatusBadge, postStats } from "@vn/components/hr/JobsTable";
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
        <Link href="/hr/jobs/new" className="btn btn-md btn-primary pressable"><Icon name="magic-wand-01" />{t.newPost}</Link>
      </div>

      {co && co.status !== "verified" && (
        <div className="mb-5" data-reveal>
          <InlineNote icon={co.status === "pending" ? "hourglass" : "alert-triangle"} tone={co.status === "pending" ? "neutral" : "warn"}>
            {co.status === "pending" ? t.pendingCo : <>{t.needsCo} <Link href="/hr/signup?view=status" className="font-semibold underline underline-offset-2">{t.fixCo}</Link></>}
          </InlineNote>
        </div>
      )}

      {rows.length === 0 ? (
        <section className="card p-8 md:p-12 text-center grid place-items-center gap-3" data-reveal>
          <span className="grid size-14 place-items-center rounded-full bg-subtle"><Icon name="briefcase" size={26} /></span>
          <h2 className="t-h3">{t.emptyTitle}</h2>
          <p className="text-muted max-w-[520px]">{t.emptyBody}</p>
          <Link href="/hr/jobs/new" className="btn btn-lg btn-primary pressable mt-2"><Icon name="magic-wand-01" />{t.emptyCta}</Link>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4" role="tablist" aria-label={t.filter} data-reveal>
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button key={f} type="button" role="tab" aria-selected={active} onClick={() => setFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors pressable ${active ? "bg-[var(--color-bg-accent-solid)] text-[var(--color-content-on-accent)] border-transparent" : "bg-[var(--color-bg-canvas)] border-hair text-muted hover:text-fg"}`}>
                  {f === "all" ? t.all : POST_STATUS[f][lang]} ({count(f)})
                </button>
              );
            })}
          </div>

          <div className="card overflow-hidden" data-reveal>
            <div className="overflow-x-auto">
              <table className="w-full t-base">
                <thead>
                  <tr className="text-left t-sm text-muted hair-b">
                    <th className="font-medium py-3 pl-5 px-3">{t.th.job}</th>
                    <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.status}</th>
                    <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.hired}</th>
                    <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.apps}</th>
                    <th className="font-medium py-3 px-3 whitespace-nowrap hidden lg:table-cell">{t.th.boost}</th>
                    <th className="font-medium py-3 pl-3 pr-5 whitespace-nowrap text-right">{t.th.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(({ post, job, st }) => {
                    const canBoost = post.status === "open";
                    return (
                      <tr key={post.jobId} className="hair-b last:border-0 align-top">
                        <td className="py-4 pl-5 px-3 min-w-[240px]">
                          <Link href={`/hr/jobs/${job.id}`} className="font-semibold hover:underline underline-offset-4" lang="ja">{job.titleJa}</Link>
                          <span className="block t-sm text-muted">{job.titleEn}</span>
                          <span className="block t-sm text-muted mt-1 flex items-center gap-1"><Icon name="marker-pin-02" size={14} />{plantOf(job.city)} · {CITIES[job.city][lang === "ja" ? "ja" : "vi"]}</span>
                        </td>
                        <td className="py-4 px-3"><PostStatusBadge status={post.status} lang={lang} /></td>
                        <td className="py-4 px-3 tnum whitespace-nowrap"><b>{st.hired}</b><span className="text-muted"> / {st.headcount}{t.hiredUnit}</span></td>
                        <td className="py-4 px-3 t-sm whitespace-nowrap">
                          <span className="block"><b className="tnum">{st.fresh}</b> {t.fresh}</span>
                          <span className="block text-muted"><b className="tnum text-fg">{st.pending}</b> {t.pending}</span>
                          <span className={`block ${st.due > 0 ? "font-semibold text-fg" : "text-muted"}`}>{st.due > 0 && <Icon name="alert-triangle" size={14} className="inline mr-1 -mt-0.5" />}<b className="tnum">{st.due}</b> {t.due}</span>
                        </td>
                        <td className="py-4 px-3 hidden lg:table-cell"><BoostBadges boost={post.boost} lang={lang} now={now} /></td>
                        <td className="py-4 pl-3 pr-5">
                          <div className="flex flex-wrap justify-end gap-1.5 min-w-[260px]">
                            <Link href={`/hr/jobs/${job.id}`} className="btn btn-xs btn-secondary pressable"><Icon name="users" size={14} />{t.view}</Link>
                            <Link href={`/hr/jobs/${job.id}/edit`} className="btn btn-xs btn-tertiary pressable"><Icon name="edit-02" size={14} />{t.edit}</Link>
                            <button className="btn btn-xs btn-tertiary pressable" onClick={() => duplicate(job.id)}>{t.clone}</button>
                            {(post.status === "open" || post.status === "paused") && <button className="btn btn-xs btn-tertiary pressable" onClick={() => togglePause(job.id, post.status)}>{post.status === "paused" ? t.resume : t.pause}</button>}
                            {post.status !== "closed" && <button className="btn btn-xs btn-tertiary pressable" onClick={() => setClosing(job.id)}>{t.close}</button>}
                            <button className="btn btn-xs btn-primary pressable" disabled={!canBoost} title={canBoost ? undefined : t.boostOnlyOpen} onClick={() => setBoosting(job.id)}><Icon name="zap" size={14} />{t.boost}</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {shown.length === 0 && <p className="p-8 text-center text-muted">{t.noMatch}</p>}
          </div>
        </>
      )}

      <Sheet open={!!closingRow} onClose={() => setClosing(null)} title={t.closeTitle}
        footer={closingRow && (
          <div className="grid gap-2">
            {closingRow.st.pending > 0 && <Button size="lg" block variant="secondary" icon="users" onClick={() => router.push(`/hr/jobs/${closingRow.job.id}?tab=new`)}>{t.closeReview}</Button>}
            <Button size="lg" block onClick={() => { s.setPostStatus(closingRow.job.id, "closed"); setClosing(null); toast(t.closed, "check-circle"); }}>{t.closeConfirm}</Button>
            <Button size="lg" block variant="flat" onClick={() => setClosing(null)}>{t.cancel}</Button>
          </div>
        )}>
        {closingRow && (
          <div className="grid gap-3">
            <p className="font-semibold" lang="ja">{closingRow.job.titleJa}</p>
            <InlineNote icon={closingRow.st.pending > 0 ? "alert-triangle" : "info-circle"} tone={closingRow.st.pending > 0 ? "warn" : "neutral"}>
              {closingRow.st.pending > 0 ? t.closeBody(closingRow.st.pending) : t.closeNone}
            </InlineNote>
          </div>
        )}
      </Sheet>

      {boosting && <BoostSheet open={!!boosting} onClose={() => setBoosting(null)} jobId={boosting} />}
    </div>
  );
}
