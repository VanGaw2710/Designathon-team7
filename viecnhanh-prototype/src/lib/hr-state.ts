// Dữ liệu dùng chung cho các màn mới sau brainstorm 2026-12-20 (docs/brainstorm · docs/prd L3–L8):
// công ty HR (H01), tin tuyển của công ty (H02–H05), gói HR + đẩy tin (H07–H08), gói Plus người lao động (N16–N18), ca đã xác nhận (H09 → N14).
// Mọi số ở đây là dữ liệu minh hoạ (LC-12).
import { JOBS, KEY_JOB_ID, jobById, type CityId, type Job } from "./data";

export type CompanyStatus = "pending" | "verified" | "needs_info";
export type Plant = { id: string; name: string; city: CityId; field: Job["field"]; dorm: number | null };
export type Company = {
  status: CompanyStatus;
  corpNo: string; // 法人番号, 13 chữ số
  nameJa: string;
  name: string;
  address: string;
  plants: Plant[];
  contact: { name: string; role: string; email: string; phone: string; lang: "ja" | "vi" };
  submittedAt: number;
  needsInfo?: string; // lý do cần bổ sung (H01.14)
};

/** Bảng tra số pháp nhân mô phỏng (H01.4). Số khác 13 chữ số hợp lệ → "tra không thấy", nhập tay. */
export const CORP_LOOKUP: Record<string, { nameJa: string; name: string; address: string }> = {
  "1180001012345": { nameJa: "三河精密工業株式会社", name: "Mikawa Precision Co., Ltd.", address: "愛知県豊田市元町1-1" },
  "3180301023456": { nameJa: "刈谷パーツラボ株式会社", name: "Kariya Parts Lab Co., Ltd.", address: "愛知県刈谷市朝日町2-3" },
};

export const DEMO_COMPANY: Company = {
  status: "verified",
  corpNo: "1180001012345",
  nameJa: "三河精密工業株式会社",
  name: "Mikawa Precision Co., Ltd.",
  address: "愛知県豊田市元町1-1",
  plants: [{ id: "p1", name: "豊田第2工場 (Toyota Plant 2)", city: "toyota", field: "mfg", dorm: 22000 }],
  contact: { name: "佐藤 健二 (Sato Kenji)", role: "人事課長 (HR Manager)", email: "sato@mikawa-precision.example", phone: "0565-00-0000", lang: "ja" },
  submittedAt: 0,
};

export type PostStatus = "draft" | "review" | "open" | "paused" | "closed";
export type Boost = { sponsored?: boolean; urgent?: boolean; giftPlus?: boolean; zaloSent?: number; until?: number };
export type Post = { jobId: string; status: PostStatus; createdAt: number; submittedAt?: number; boost?: Boost };

/** Tin của công ty demo (Mikawa): tin chính đang tuyển + 3 tin mẫu ở các trạng thái khác (H02). */
const clone = (id: string, patch: Partial<Job>): Job => ({ ...jobById(KEY_JOB_ID)!, id, questions: undefined, ...patch });
export const SEED_COMPANY_JOBS: Job[] = [
  clone("mikawa-qc", { title: "Kiểm tra chất lượng (QC) linh kiện", titleEn: "Parts quality inspector (QC)", titleJa: "部品品質検査（QC）", hourly: 1400, shift: "day", required: ["qc"], nice: ["cnc_lathe"], headcount: 40, isNewPlant: false, perks: ["Chỉ ca ngày"] }),
  clone("mikawa-assy", { title: "Lắp ráp cụm trục", titleEn: "Shaft assembly", titleJa: "シャフト組立", hourly: 1350, shift: "rotating", required: ["assembly"], nice: [], headcount: 60, isNewPlant: false }),
  clone("mikawa-fork", { title: "Lái xe nâng kho thành phẩm", titleEn: "Forklift operator, finished goods", titleJa: "完成品倉庫フォークリフト", hourly: 1450, shift: "day", required: [], nice: [], certs: ["forklift"], headcount: 10, isNewPlant: false }),
];
export const seedPosts = (now: number): Record<string, Post> => ({
  [KEY_JOB_ID]: { jobId: KEY_JOB_ID, status: "open", createdAt: now - 6 * 864e5 },
  "mikawa-qc": { jobId: "mikawa-qc", status: "draft", createdAt: now - 864e5 },
  "mikawa-assy": { jobId: "mikawa-assy", status: "paused", createdAt: now - 20 * 864e5 },
  "mikawa-fork": { jobId: "mikawa-fork", status: "closed", createdAt: now - 40 * 864e5 },
});

/** Tìm việc ở cả dữ liệu gốc lẫn tin HR tự tạo. Tin gốc đã được HR sửa thì lấy bản sửa (L6-R14.b). */
export const findJob = (id: string, custom: Job[]) => custom.find((j) => j.id === id) ?? jobById(id);
/** Trạng thái tin. Tin của công ty khác không nằm trong `posts` → luôn đang tuyển. */
export const postStatusOf = (id: string, posts: Record<string, Post>): PostStatus => posts[id]?.status ?? (jobById(id) ? "open" : "draft");
/** Tin chính của công ty ở trang tổng quan HR: tin mẫu nếu công ty có, không thì tin đang tuyển mới nhất, rồi tới tin mới nhất. Chưa có tin → undefined. */
export const mainPostId = (posts: Record<string, Post>): string | undefined => {
  if (posts[KEY_JOB_ID]) return KEY_JOB_ID;
  const all = Object.values(posts).sort((a, b) => b.createdAt - a.createdAt);
  return (all.find((p) => p.status === "open") ?? all[0])?.jobId;
};
/** Tin người lao động được thấy: chỉ tin đang tuyển (L6-R09.c, L6-R11.a). */
export const publicJobs = (custom: Job[], posts: Record<string, Post>) =>
  [...JOBS.map((j) => findJob(j.id, custom)!), ...custom.filter((j) => !jobById(j.id))].filter((j) => postStatusOf(j.id, posts) === "open");
/** Thời gian duyệt giả lập (L6-R09.b). */
export const REVIEW_MS = 10_000;

export type HrPlan = "basic" | "fast";
/** Giá minh hoạ (00-chung Q1 chưa chốt). */
export const PRICES = { fastMonthly: 49800, referralFee: 60000, zaloQuota: 500, plusMonthly: 980 } as const;
/** Agency thu thêm 25–35% trên giờ lương (PH1) — lấy 30% làm mức ước tính. */
export const AGENCY_MARKUP = 0.3;
export const agencyCostPerHire = (job: Job, months = 3) => Math.round(job.hourly * AGENCY_MARKUP * 8 * 21 * months);

export type PlusState = { status: "none" | "trial" | "gifted" | "expired"; until?: number; by?: string };

/** Ca của người lao động qua HitoGo (H09). key = candidateId ("me" = người dùng demo). */
export type Shift = { date: string; start: string; end: string; confirmed: boolean };
export const seedShifts = (): Record<string, Shift[]> => ({
  me: [
    { date: "2026-12-01", start: "08:00", end: "17:00", confirmed: false },
    { date: "2026-12-02", start: "08:00", end: "17:00", confirmed: false },
    { date: "2026-12-03", start: "08:00", end: "17:00", confirmed: false },
  ],
  c6: [
    { date: "2026-12-01", start: "20:00", end: "05:00", confirmed: true },
    { date: "2026-12-02", start: "20:00", end: "05:00", confirmed: false },
  ],
});
