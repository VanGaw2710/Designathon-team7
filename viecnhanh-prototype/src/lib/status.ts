import type { PostStatus } from "./hr-state";
import type { Application, DisplayStatus } from "./store";

/** Người lao động có 48 giờ để trả lời lời mời nhận việc. */
export const OFFER_MS = 48 * 36e5;

/* Bảng trạng thái gốc. Mỗi trạng thái 1 dòng: chữ người lao động thấy, chữ HR thấy, màu và icon dùng chung cho cả hai.
   Màn không tự đặt chữ hay màu cho trạng thái. Tài liệu: context/other/ds-kintra-nhan-trang-thai.md */

export type Tone = "neutral" | "brand" | "solid" | "outline" | "dashed" | "positive" | "warning" | "negative" | "hot";
type Look = { tone: Tone; icon?: "check" | "check-verified" | "hourglass" | "alert-triangle" | "shield-tick" | "info-circle" | "clock" | "x-medium" | "eye" | "calendar-check" };
type Words = { vi: string; en: string; ja: string };

/** Trạng thái hồ sơ. approved = mời phỏng vấn · offer = nhà máy muốn nhận, chờ người lao động trả lời · hired = đã nhận việc ·
    declined = người lao động từ chối · lapsed = quá hạn trả lời lời mời nhận việc. */
export type AppState = DisplayStatus | "offer" | "hired" | "declined" | "lapsed";
export const APPLICATION: Record<AppState, Look & { worker: Words; hr: Pick<Words, "vi" | "ja"> }> = {
  sent: { tone: "brand", worker: { vi: "Đã gửi", en: "Applied", ja: "応募済み" }, hr: { vi: "Mới", ja: "新着" } },
  viewed: { tone: "neutral", icon: "eye", worker: { vi: "HR đang xem", en: "HR reviewing", ja: "HR確認中" }, hr: { vi: "Đang xem", ja: "確認中" } },
  approved: { tone: "brand", icon: "calendar-check", worker: { vi: "Mời phỏng vấn", en: "Interview invite", ja: "面接の案内" }, hr: { vi: "Đã mời phỏng vấn", ja: "面接案内済み" } },
  offer: { tone: "warning", icon: "clock", worker: { vi: "Chờ bạn trả lời", en: "Job offer", ja: "内定・返答待ち" }, hr: { vi: "Chờ nhận việc", ja: "入社承諾待ち" } },
  hired: { tone: "positive", icon: "check-verified", worker: { vi: "Đã nhận việc", en: "Job accepted", ja: "入社承諾済み" }, hr: { vi: "Đã nhận việc", ja: "採用決定" } },
  declined: { tone: "neutral", icon: "x-medium", worker: { vi: "Bạn đã từ chối", en: "You declined", ja: "辞退済み" }, hr: { vi: "Ứng viên từ chối", ja: "候補者が辞退" } },
  lapsed: { tone: "neutral", icon: "hourglass", worker: { vi: "Hết hạn trả lời", en: "Offer expired", ja: "回答期限切れ" }, hr: { vi: "Ứng viên không trả lời", ja: "回答期限切れ" } },
  rejected: { tone: "neutral", icon: "x-medium", worker: { vi: "Chưa phù hợp", en: "Not selected", ja: "今回は見送り" }, hr: { vi: "Không chọn", ja: "見送り" } },
  expired: { tone: "neutral", icon: "hourglass", worker: { vi: "Hết hạn 24h", en: "Expired (24h)", ja: "24時間で期限切れ" }, hr: { vi: "Hết hạn, tự đóng", ja: "期限切れ・自動見送り" } },
};
export const appState = (a: Pick<Application, "accepted" | "declined" | "offerAt">, st: DisplayStatus, now = 0): AppState =>
  st !== "approved" ? st : a.accepted ? "hired" : a.declined ? "declined" : !a.offerAt ? "approved" : now > a.offerAt + OFFER_MS ? "lapsed" : "offer";
export const workerStatus = (st: AppState, lang: keyof Words) => APPLICATION[st].worker[lang];
export const hrStatus = (st: AppState, lang: "vi" | "ja") => APPLICATION[st].hr[lang];

/** Trạng thái tin tuyển dụng (chỉ HR thấy). */
export const POST: Record<PostStatus, Look & Pick<Words, "vi" | "ja">> = {
  draft: { tone: "neutral", vi: "Bản nháp", ja: "下書き" },
  review: { tone: "outline", icon: "hourglass", vi: "Chờ duyệt", ja: "審査中" },
  open: { tone: "solid", icon: "check", vi: "Đang tuyển", ja: "募集中" },
  paused: { tone: "dashed", vi: "Tạm dừng", ja: "一時停止" },
  closed: { tone: "dashed", vi: "Đã đóng", ja: "募集終了" },
};

/** Xác minh: công ty và giấy tờ của người lao động cùng 1 cách tô. */
export type VerifyState = "verified" | "pending" | "needs_info" | "none";
export const VERIFY: Record<VerifyState, Look & Words> = {
  verified: { tone: "positive", icon: "shield-tick", vi: "Đã xác minh", en: "Verified", ja: "確認済み" },
  pending: { tone: "brand", icon: "hourglass", vi: "Đang xác minh", en: "Verifying", ja: "確認中" },
  needs_info: { tone: "warning", icon: "alert-triangle", vi: "Cần bổ sung", en: "Needs more information", ja: "追加情報が必要" },
  none: { tone: "dashed", icon: "info-circle", vi: "Chưa có", en: "None", ja: "未提出" },
};
