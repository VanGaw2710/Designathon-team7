"use client";
// Chữ + số liệu dùng chung cho H02 · Tin tuyển dụng và H05 · Hồ sơ theo tin (docs/prd L6, L7).
import { Icon } from "@vn/components/ui";
import { HIRE_PLAN, KEY_JOB_ID, type Job } from "@vn/lib/data";
import type { Boost, PostStatus } from "@vn/lib/hr-state";
import { deadlineOf, displayStatus, type Application } from "@vn/lib/store";

type L = "en" | "ja";

export const POST_STATUS: Record<PostStatus, { en: string; ja: string }> = {
  draft: { en: "Draft", ja: "下書き" },
  review: { en: "In review", ja: "審査中" },
  open: { en: "Hiring", ja: "募集中" },
  paused: { en: "Paused", ja: "一時停止" },
  closed: { en: "Closed", ja: "募集終了" },
};

export const JT = {
  en: {
    title: "Job posts",
    sub: "Every post is screened by visa before a worker sees it. Fees are only charged per hire.",
    newPost: "New post with AI",
    filter: "Filter by status",
    all: "All",
    th: { job: "Post", plant: "Plant · city", status: "Status", hired: "Hired / needed", apps: "Applications", boost: "Promotion", actions: "Actions" },
    fresh: "new in 24h",
    pending: "awaiting",
    due: "due soon",
    view: "Applicants",
    edit: "Edit",
    clone: "Duplicate",
    pause: "Pause",
    resume: "Resume",
    close: "Close",
    boost: "Promote",
    boostOnlyOpen: "Only posts that are hiring can be promoted",
    emptyTitle: "No job posts yet",
    emptyBody: "Paste a job description or upload a 求人票. AI fills the form, checks visas and translates for workers.",
    emptyCta: "Post your first job with AI",
    pendingCo: "Your company is being verified. You can prepare drafts; posts go live after verification.",
    needsCo: "KINTRA needs more company information before posts can go live.",
    fixCo: "Update company info",
    noMatch: "No posts with this status.",
    closeTitle: "Close this post?",
    closeBody: (n: number) => `${n} application${n > 1 ? "s are" : " is"} still waiting. Closing the post does not cancel the 24h promise — please reply to each one. Suggested reason: “Position filled”.`,
    closeNone: "No applications are waiting. Workers will no longer see this post.",
    closeReview: "Review waiting applicants",
    closeConfirm: "Close post",
    cancel: "Cancel",
    cloned: "Duplicated as a draft",
    paused: "Post paused. Waiting applications still need a reply within 24h.",
    resumed: "Post is hiring again",
    closed: "Post closed",
    until: (d: string) => `until ${d}`,
    sponsored: "Sponsored",
    urgent: "Urgent",
    gift: "Plus gift",
    hiredUnit: "",
  },
  ja: {
    title: "求人管理",
    sub: "すべての求人は在留資格で事前に絞り込まれます。費用は採用1名ごとに発生します。",
    newPost: "AIで求人を作成",
    filter: "ステータスで絞り込み",
    all: "すべて",
    th: { job: "求人", plant: "工場・市町村", status: "状態", hired: "採用 / 募集", apps: "応募", boost: "掲載オプション", actions: "操作" },
    fresh: "24時間以内の新着",
    pending: "判定待ち",
    due: "期限間近",
    view: "応募者",
    edit: "編集",
    clone: "複製",
    pause: "一時停止",
    resume: "再開",
    close: "終了",
    boost: "掲載を強化",
    boostOnlyOpen: "募集中の求人のみ強化できます",
    emptyTitle: "まだ求人がありません",
    emptyBody: "求人内容を貼り付けるか求人票をアップロードすると、AIがフォーム入力・在留資格チェック・翻訳を行います。",
    emptyCta: "AIで最初の求人を作成",
    pendingCo: "会社情報を確認中です。下書きは作成できます。確認完了後に公開されます。",
    needsCo: "公開前に会社情報の追加が必要です。",
    fixCo: "会社情報を更新",
    noMatch: "この状態の求人はありません。",
    closeTitle: "この求人を終了しますか？",
    closeBody: (n: number) => `判定待ちの応募が${n}件あります。終了しても24時間以内の返答は必要です。理由「募集人数に達しました」を推奨します。`,
    closeNone: "判定待ちの応募はありません。求職者にはこの求人が表示されなくなります。",
    closeReview: "判定待ちの応募を確認",
    closeConfirm: "求人を終了",
    cancel: "キャンセル",
    cloned: "下書きとして複製しました",
    paused: "一時停止しました。判定待ちの応募には24時間以内に返答が必要です。",
    resumed: "募集を再開しました",
    closed: "求人を終了しました",
    until: (d: string) => `${d}まで`,
    sponsored: "スポンサー",
    urgent: "急募",
    gift: "Plus特典",
    hiredUnit: "名",
  },
};

export type PostStats = { hired: number; headcount: number; fresh: number; pending: number; due: number; waitingIds: string[] };
type Clocked = Parameters<typeof deadlineOf>[1];

/** Số liệu 1 tin: đã tuyển / cần tuyển, hồ sơ mới 24h, chờ quyết định, sắp tới hạn (H02.4, H02.5). */
export function postStats(job: Job, apps: Application[], s: Clocked & { config: { reminderH: number } }, now: number): PostStats {
  const mine = apps.filter((a) => a.jobId === job.id);
  const open = mine.filter((a) => ["sent", "viewed"].includes(displayStatus(a, s, now)));
  const accepted = mine.filter((a) => a.status === "approved" && a.accepted).length;
  // Tin chính có kế hoạch tuyển tuần đầu (HIRE_PLAN) — số đã nhận các ngày trước cộng vào
  const base = job.id === KEY_JOB_ID ? HIRE_PLAN.filledByDay.reduce((x, y) => x + y, 0) : 0;
  return {
    hired: base + accepted,
    headcount: job.headcount,
    fresh: mine.filter((a) => now - a.appliedAt < 864e5).length,
    pending: open.length,
    due: open.filter((a) => deadlineOf(a, s) - now < s.config.reminderH * 36e5).length,
    waitingIds: open.map((a) => a.id),
  };
}

export function PostStatusBadge({ status, lang }: { status: PostStatus; lang: L }) {
  const cls = status === "open" ? "badge-solid" : status === "review" ? "badge-outline" : status === "draft" ? "" : "badge-dash";
  return <span className={`badge ${cls} whitespace-nowrap`}>{status === "open" && <Icon name="check" size={12} />}{status === "review" && <Icon name="hourglass" size={12} />}{POST_STATUS[status][lang]}</span>;
}

export function BoostBadges({ boost, lang, now }: { boost?: Boost; lang: L; now: number }) {
  const t = JT[lang];
  if (!boost || (boost.until && boost.until < now)) return <span className="text-faint">—</span>;
  const items = [boost.sponsored && t.sponsored, boost.urgent && t.urgent, boost.giftPlus && t.gift].filter(Boolean) as string[];
  if (!items.length) return <span className="text-faint">—</span>;
  const until = boost.until ? new Date(boost.until).toLocaleDateString(lang === "ja" ? "ja-JP" : "en-GB", { month: "short", day: "numeric" }) : "";
  return (
    <span className="flex flex-wrap items-center gap-1">
      {items.map((x) => <span key={x} className="badge bg-brand-soft text-brand whitespace-nowrap"><Icon name="zap" size={12} />{x}</span>)}
      {until && <span className="t-sm text-muted whitespace-nowrap">{t.until(until)}</span>}
    </span>
  );
}
