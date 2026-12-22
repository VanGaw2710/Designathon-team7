import type { PostStatus } from "./hr-state";
import type { Application, DisplayStatus } from "./store";

/* Bảng trạng thái gốc. Mỗi trạng thái 1 dòng: chữ người lao động thấy, chữ HR thấy, màu và icon dùng chung cho cả hai.
   Màn không tự đặt chữ hay màu cho trạng thái. Tài liệu: context/other/ds-kintra-nhan-trang-thai.md */

export type Tone = "neutral" | "brand" | "solid" | "outline" | "dashed" | "positive" | "warning" | "negative";
type Look = { tone: Tone; icon?: "check" | "check-verified" | "hourglass" | "alert-triangle" | "shield-tick" | "info-circle" };
type Words = { vi: string; en: string; ja: string };

/** Trạng thái hồ sơ. "hired" = HR đã mời và người lao động đã nhận việc. */
export type AppState = DisplayStatus | "hired";
export const APPLICATION: Record<AppState, Look & { worker: Words; hr: Omit<Words, "vi"> }> = {
  sent: { tone: "solid", worker: { vi: "Đã gửi", en: "Applied", ja: "応募済み" }, hr: { en: "New", ja: "新着" } },
  viewed: { tone: "neutral", worker: { vi: "HR đang xem", en: "HR reviewing", ja: "HR確認中" }, hr: { en: "Viewed", ja: "確認中" } },
  approved: { tone: "outline", icon: "check", worker: { vi: "Mời phỏng vấn", en: "Interview invite", ja: "面接の案内" }, hr: { en: "Interview invited", ja: "面接案内済み" } },
  hired: { tone: "solid", icon: "check-verified", worker: { vi: "Đã nhận việc", en: "Job accepted", ja: "入社承諾済み" }, hr: { en: "Hired", ja: "採用決定" } },
  rejected: { tone: "dashed", worker: { vi: "Chưa phù hợp", en: "Not selected", ja: "今回は見送り" }, hr: { en: "Declined", ja: "見送り" } },
  expired: { tone: "dashed", icon: "hourglass", worker: { vi: "Hết hạn 24h", en: "Expired (24h)", ja: "24時間で期限切れ" }, hr: { en: "Expired · auto-declined", ja: "期限切れ・自動見送り" } },
};
export const appState = (a: Pick<Application, "accepted">, st: DisplayStatus): AppState => (st === "approved" && a.accepted ? "hired" : st);
export const workerStatus = (st: AppState, lang: keyof Words) => APPLICATION[st].worker[lang];
export const hrStatus = (st: AppState, lang: "en" | "ja") => APPLICATION[st].hr[lang];

/** Trạng thái tin tuyển dụng (chỉ HR thấy). */
export const POST: Record<PostStatus, Look & Omit<Words, "vi">> = {
  draft: { tone: "neutral", en: "Draft", ja: "下書き" },
  review: { tone: "outline", icon: "hourglass", en: "In review", ja: "審査中" },
  open: { tone: "solid", icon: "check", en: "Hiring", ja: "募集中" },
  paused: { tone: "dashed", en: "Paused", ja: "一時停止" },
  closed: { tone: "dashed", en: "Closed", ja: "募集終了" },
};

/** Xác minh: công ty và giấy tờ của người lao động cùng 1 cách tô. */
export type VerifyState = "verified" | "pending" | "needs_info" | "none";
export const VERIFY: Record<VerifyState, Look & Words> = {
  verified: { tone: "positive", icon: "shield-tick", vi: "Đã xác minh", en: "Verified", ja: "確認済み" },
  pending: { tone: "brand", icon: "hourglass", vi: "Đang xác minh", en: "Verifying", ja: "確認中" },
  needs_info: { tone: "warning", icon: "alert-triangle", vi: "Cần bổ sung", en: "Needs more information", ja: "追加情報が必要" },
  none: { tone: "dashed", icon: "info-circle", vi: "Chưa có", en: "None", ja: "未提出" },
};
