"use client";
// Chữ + số liệu dùng chung cho H02 · Tin tuyển dụng và H05 · Hồ sơ theo tin (docs/prd L6, L7).
import { Badge } from "@vn/components/ui";
import { HIRE_PLAN, KEY_JOB_ID, type Job } from "@vn/lib/data";
import type { Boost } from "@vn/lib/hr-state";
import { deadlineOf, displayStatus, type Application } from "@vn/lib/store";

type L = "ja" | "vi";

export const JT = {
  vi: {
    title: "Tin tuyển dụng",
    sub: "Chỉ trả phí khi tuyển được người.",
    newPost: "Tạo tin bằng AI",
    filter: "Lọc theo trạng thái",
    all: "Tất cả",
    th: { job: "Tin", plant: "Nhà máy, thành phố", status: "Trạng thái", hired: "Đã tuyển / cần", apps: "Hồ sơ", boost: "Đẩy tin", actions: "Thao tác" },
    fresh: "mới trong 24h",
    pending: "chờ trả lời",
    due: "sắp hết hạn",
    view: "Ứng viên",
    edit: "Sửa",
    clone: "Nhân bản",
    pause: "Tạm dừng",
    resume: "Mở lại",
    close: "Đóng tin",
    boost: "Đẩy tin",
    emptyTitle: "Chưa có tin nào",
    emptyBody: "Dán mô tả công việc hoặc tải 求人票 lên. AI điền form, kiểm tra visa và dịch cho người lao động.",
    emptyCta: "Tạo tin đầu tiên bằng AI",
    pendingCo: "Công ty đang được xác minh. Bạn soạn nháp được, tin hiện sau khi xác minh xong.",
    needsCo: "Cần bổ sung thông tin công ty trước khi đăng tin.",
    fixCo: "Cập nhật công ty",
    noMatch: "Không có tin ở trạng thái này.",
    closeTitle: "Đóng tin này?",
    closeBody: (n: number) => `Còn ${n} hồ sơ chờ trả lời. Đóng tin rồi vẫn phải trả lời trong 24 giờ. Gợi ý lý do: “Đã đủ người”.`,
    closeNone: "Không còn hồ sơ chờ. Người lao động sẽ không thấy tin này nữa.",
    closeReview: "Xem hồ sơ đang chờ",
    closeConfirm: "Đóng tin",
    cancel: "Huỷ",
    cloned: "Đã nhân bản thành bản nháp",
    paused: "Đã tạm dừng. Hồ sơ đang chờ vẫn cần trả lời trong 24 giờ.",
    resumed: "Tin đã tuyển lại",
    closed: "Đã đóng tin",
    until: (d: string) => `tới ${d}`,
    sponsored: "Tài trợ",
    urgent: "Tuyển gấp",
    gift: "Tặng Plus",
    hiredUnit: "",
  },
  ja: {
    title: "求人管理",
    sub: "費用は採用1名ごとに発生します。",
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

export type PostStats = { hired: number; /** nhận việc qua app */ accepted: number; headcount: number; fresh: number; pending: number; due: number; waitingIds: string[] };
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
    accepted,
    headcount: job.headcount,
    fresh: mine.filter((a) => now - a.appliedAt < 864e5).length,
    pending: open.length,
    due: open.filter((a) => deadlineOf(a, s) - now < s.config.reminderH * 36e5).length,
    waitingIds: open.map((a) => a.id),
  };
}

export function BoostBadges({ boost, lang, now }: { boost?: Boost; lang: L; now: number }) {
  const t = JT[lang];
  if (!boost || (boost.until && boost.until < now)) return <span className="text-muted">{lang === "ja" ? "なし" : "Không có"}</span>;
  const items = [boost.sponsored && t.sponsored, boost.urgent && t.urgent, boost.giftPlus && t.gift].filter(Boolean) as string[];
  if (!items.length) return <span className="text-muted">{lang === "ja" ? "なし" : "Không có"}</span>;
  const until = boost.until ? new Date(boost.until).toLocaleDateString(lang === "ja" ? "ja-JP" : "vi-VN", { month: "short", day: "numeric" }) : "";
  return (
    <span className="flex flex-wrap items-center gap-1">
      {items.map((x) => <Badge key={x} tone="brand" icon="zap" className="whitespace-nowrap">{x}</Badge>)}
      {until && <span className="t-sm text-muted whitespace-nowrap">{t.until(until)}</span>}
    </span>
  );
}
