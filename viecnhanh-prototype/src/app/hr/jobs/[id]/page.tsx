"use client";
// H05 · Hồ sơ theo tin (docs/prd/L7-hr-xu-ly-ho-so.md §6 H05). URL: ?tab=new|viewed|interview|hired|closed
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink, Icon, InlineNote, FilterGroup, PostStatusBadge, EmptyState } from "@vn/components/ui";
import { HirePlan } from "@vn/components/hr/HirePlan";
import { Select } from "@vn/components/Field";
import { CandidateList, useCandidateActions, useCandidates, type CandRow } from "@vn/components/hr/CandidateTable";
import { JT, postStats } from "@vn/components/hr/JobsTable";
import { CITIES, HIRE_PLAN } from "@vn/lib/data";
import { findJob } from "@vn/lib/hr-state";
import { INTERVIEW_SLOTS, fmtSlot, urlParam, useApp } from "@vn/lib/store";
import { useReveal } from "@vn/lib/motion";

type Tab = "new" | "viewed" | "interview" | "hired" | "closed";
const TABS: Tab[] = ["new", "viewed", "interview", "hired", "closed"];

const C = {
  ja: {
    back: "求人一覧",
    tabs: { new: "新着", viewed: "確認中", interview: "面接", hired: "採用決定", closed: "見送り・期限切れ" } as Record<Tab, string>,
    edit: "求人を編集",
    hired: "採用 / 募集",
    paused: "この求人は一時停止中です。受付済みの応募には24時間以内の返答が必要です。",
    closed: "この求人は終了しました。受付済みの応募には24時間以内の返答が必要です。",
    emptyAll: "まだ応募はありません。募集中になると、条件に合う求職者へ通知されます。",
    emptyTab: "このタブに該当する候補者はいません。",
    notFound: "この求人は見つかりません。",
    picked: (n: number) => `${n}名を選択中`,
    batch: (n: number) => `${n}名を面接に招待`,
    slot: "面接日時",
  },
  vi: {
    back: "Danh sách tin",
    tabs: { new: "Mới", viewed: "Đang xem", interview: "Phỏng vấn", hired: "Đã nhận việc", closed: "Không chọn, hết hạn" } as Record<Tab, string>,
    edit: "Sửa tin",
    hired: "Đã tuyển / cần",
    paused: "Tin đang tạm dừng. Hồ sơ đã nhận vẫn cần trả lời trong 24 giờ.",
    closed: "Tin đã đóng. Hồ sơ đã nhận vẫn cần trả lời trong 24 giờ.",
    emptyAll: "Chưa có hồ sơ. Khi tin đang tuyển, HitoGo báo cho người phù hợp.",
    emptyTab: "Không có ứng viên ở mục này.",
    notFound: "Không tìm thấy tin này.",
    picked: (n: number) => `Đang chọn ${n} người`,
    batch: (n: number) => `Mời ${n} người phỏng vấn`,
    slot: "Giờ phỏng vấn",
  },
};

export default function JobApplicants() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const { rows, now } = useCandidates([id]);
  const act = useCandidateActions();
  const [picked, setPicked] = useState<string[]>([]);
  const [slot, setSlot] = useState(INTERVIEW_SLOTS[0]);
  const lang = s.config.hrLang;
  const c = C[lang];
  const [tab, setTab] = useState<Tab>("new");
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useEffect(() => { const v = urlParam("tab"); if (v && (TABS as string[]).includes(v)) setTab(v as Tab); }, []);

  const job = findJob(id, s.customJobs);
  if (!job) return <EmptyState titleAs="h1" icon="briefcase" title={c.notFound} action={<ButtonLink variant="secondary" href="/hr/jobs">{c.back}</ButtonLink>} />;
  const post = s.posts[job.id];
  const status = post?.status ?? "open";
  const st = postStats(job, s.apps, s, now);

  const tabOf = (r: CandRow): Tab => (r.st === "sent" ? "new" : r.st === "viewed" ? "viewed" : r.st === "approved" || r.st === "offer" ? "interview" : r.st === "hired" ? "hired" : "closed");
  const n = (k: Tab) => rows.filter((r) => tabOf(r) === k).length;
  const shown = rows.filter((r) => tabOf(r) === tab);

  // Mời nhiều người 1 lần: chỉ người đạt phần lớn yêu cầu, đúng tư cách lưu trú, đang chờ trả lời
  const eligible = new Set(shown.filter((r) => r.fit === "great" && (r.st === "sent" || r.st === "viewed")).map((r) => r.a.id));
  const sel = shown.filter((r) => picked.includes(r.a.id) && eligible.has(r.a.id));

  return (
    <div ref={root}>
      <Link href="/hr/jobs" className="link-hit t-sm text-muted hover:text-fg"><Icon name="arrow-left" size={16} />{c.back}</Link>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4" data-reveal>
        <div>
          <p className="t-eyebrow mb-2 flex items-center gap-2"><Icon name="marker-pin-02" size={14} />{job.companyJa} · {CITIES[job.city][lang]}</p>
          <h1 className="t-h2" lang="ja">{job.titleJa}</h1>
          {lang === "vi" && <p className="text-muted">{job.title}</p>}
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <PostStatusBadge status={status} />
            <span className="t-sm"><span className="text-muted">{c.hired}:</span> <b className="tnum">{st.hired}</b> / {st.headcount}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <ButtonLink variant="secondary" icon="edit-02" href={`/hr/jobs/${job.id}/edit`}>{c.edit}</ButtonLink>
        </div>
      </div>

      {job.id === HIRE_PLAN.jobId && <HirePlan approvedNow={st.accepted} lang={lang} />}

      {(status === "paused" || status === "closed") && (
        <div className="mb-3" data-reveal><InlineNote icon="alert-triangle" tone="warning">{status === "paused" ? c.paused : c.closed}{st.pending > 0 && <> <b>({st.pending} {JT[lang].pending})</b></>}</InlineNote></div>
      )}

      {rows.length === 0 ? (
        <EmptyState as="section" icon="users" title={c.emptyAll} />
      ) : (
        <>
          <FilterGroup className="mb-3" data-reveal label={JT[lang].filter} value={tab} onChange={setTab} options={TABS.map((k) => ({ value: k, label: c.tabs[k], count: n(k) }))} />
          <CandidateList rows={shown} empty={c.emptyTab} select={eligible.size > 1 ? { selected: sel.map((r) => r.a.id), onChange: setPicked, eligible } : undefined} />
          {sel.length > 0 && (
            <div className="sticky bottom-4 z-20 mt-3 ink rounded-2xl p-3 flex flex-wrap items-center gap-3" role="region" aria-label={c.picked(sel.length)}>
              <b className="flex-1">{c.picked(sel.length)}</b>
              <Select className="!w-auto" value={slot} onChange={(e) => setSlot(e.target.value)} aria-label={c.slot}>{INTERVIEW_SLOTS.map((x) => <option key={x} value={x}>{fmtSlot(x, lang)}</option>)}</Select>
              <Button tone="inverse" onClick={() => { act.invite(sel, slot); setPicked([]); }}>{c.batch(sel.length)}</Button>
            </div>
          )}
        </>
      )}

    </div>
  );
}
