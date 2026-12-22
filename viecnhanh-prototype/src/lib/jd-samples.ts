// H03 · Đăng tin bằng AI (docs/prd/L6-hr-dang-tin.md · L6-R03.e): 2 bản mô tả việc mẫu + kết quả "AI đọc" mô phỏng.
// Không có AI thật (L6-R15): dán bản có chữ của bản lỗi → ra kết quả lỗi, còn lại → kết quả sạch.
import type { CertId, CityId, Field, Question, SkillId } from "./data";

/** Bản nháp tin trong form H03. null = AI không tìm thấy trong tài liệu (trường trống). */
export type Draft = {
  titleJa: string;
  title: string; // tiếng Việt
  titleEn: string;
  city: CityId | null;
  field: Field | null;
  hourly: number | null;
  shift: "day" | "rotating" | "night" | null;
  otHours: number | null;
  dormMode: "yes" | "no" | null;
  dorm: number | null; // giá ký túc xá / tháng khi dormMode = yes
  attendanceBonus: number | null;
  required: SkillId[];
  nice: SkillId[];
  certs: CertId[];
  jlptMin: number | null; // 0..4
  startWithinDays: number | null;
  headcount: number | null;
  contractMonths: number | null;
  renewable: boolean;
  perks: string[]; // mỗi dòng 1 tiện ích (tiếng Việt, như Job.perks)
  isNewPlant: boolean;
  questions: Question[];
  notes: string; // câu khác trong tài liệu gốc (AI giữ lại để soát câu lôi kéo)
};
export type DraftKey = keyof Draft;

/** Kết quả AI đọc: bản nháp + đoạn trích căn cứ (H03.4) + cờ 要確認 kèm lý do (H03.6). */
export type Parsed = {
  draft: Draft;
  quotes: Partial<Record<DraftKey, string>>;
  flags: Partial<Record<DraftKey, { ja: string; en: string }>>;
};

export const EMPTY_DRAFT: Draft = {
  titleJa: "", title: "", titleEn: "", city: null, field: null, hourly: null, shift: null, otHours: null, dormMode: null, dorm: null,
  attendanceBonus: null, required: [], nice: [], certs: [], jlptMin: null, startWithinDays: null, headcount: null, contractMonths: null,
  renewable: false, perks: [], isNewPlant: false, questions: [], notes: "",
};

export const JD_CLEAN = `【募集職種】部品品質検査（QC）
【勤務地】愛知県豊田市元町1-1 三河精密工業 豊田第2工場
【業種】自動車部品製造（工業製品製造業）
【時給】1,400円（月平均残業 15時間・残業手当 25%増）
【勤務時間】日勤 8:00〜17:00（休憩60分）
【寮】あり 1人1室 月22,000円
【皆勤手当】月10,000円
【必要スキル】検査・測定の実務経験
【歓迎】CNC旋盤の経験
【日本語】N4程度（作業指示が読める）
【入社時期】30日以内
【募集人数】40名
【契約】有期3ヶ月・更新あり
【その他】作業服貸与、ゲート前シャトルバス`;

export const JD_FLAWED = `【募集職種】組立スタッフ（急募！）
【勤務地】愛知県安城市
【業種】製造
【給与】応相談
【勤務時間】2交替
【寮】相談可
【必要スキル】組立経験者歓迎
【募集人数】20名
★今なら入社祝い金10万円プレゼント！
★応募するだけでAmazonギフト券3,000円分`;

const CLEAN: Parsed = {
  draft: {
    titleJa: "部品品質検査（QC）", title: "Kiểm tra chất lượng (QC) linh kiện", titleEn: "Parts quality inspector (QC)",
    city: "toyota", field: "mfg", hourly: 1400, shift: "day", otHours: 15, dormMode: "yes", dorm: 22000, attendanceBonus: 10000,
    required: ["qc"], nice: ["cnc_lathe"], certs: [], jlptMin: 2, startWithinDays: 30, headcount: 40, contractMonths: 3, renewable: true,
    perks: ["Cho mượn đồng phục", "Xe đưa đón trước cổng"], isNewPlant: false,
    questions: [{ id: "night", vi: "Bạn làm được ca đêm luân phiên không?", en: "Can work rotating night shifts?", ja: "夜勤ありの交替勤務は可能？", options: [{ vi: "Được", en: "Yes", ja: "可能" }, { vi: "Chỉ ca ngày", en: "Day shift only", ja: "日勤のみ" }] }],
    notes: "",
  },
  quotes: {
    titleJa: "【募集職種】部品品質検査（QC）", city: "【勤務地】愛知県豊田市元町1-1", field: "【業種】自動車部品製造（工業製品製造業）",
    hourly: "【時給】1,400円", otHours: "月平均残業 15時間", shift: "【勤務時間】日勤 8:00〜17:00", dormMode: "【寮】あり 1人1室 月22,000円",
    dorm: "月22,000円", attendanceBonus: "【皆勤手当】月10,000円", required: "【必要スキル】検査・測定の実務経験", nice: "【歓迎】CNC旋盤の経験",
    jlptMin: "【日本語】N4程度", startWithinDays: "【入社時期】30日以内", headcount: "【募集人数】40名", contractMonths: "【契約】有期3ヶ月・更新あり",
    perks: "【その他】作業服貸与、ゲート前シャトルバス",
  },
  flags: {},
};

const FLAWED: Parsed = {
  draft: {
    titleJa: "組立スタッフ", title: "Nhân viên lắp ráp", titleEn: "Assembly staff",
    city: "anjo", field: "mfg", hourly: null, shift: "rotating", otHours: null, dormMode: null, dorm: null, attendanceBonus: null,
    required: ["assembly"], nice: [], certs: [], jlptMin: null, startWithinDays: null, headcount: 20, contractMonths: null, renewable: false,
    perks: [], isNewPlant: false, questions: [],
    notes: "★今なら入社祝い金10万円プレゼント！\n★応募するだけでAmazonギフト券3,000円分",
  },
  quotes: {
    titleJa: "【募集職種】組立スタッフ（急募！）", city: "【勤務地】愛知県安城市", field: "【業種】製造", hourly: "【給与】応相談",
    shift: "【勤務時間】2交替", dormMode: "【寮】相談可", required: "【必要スキル】組立経験者歓迎", headcount: "【募集人数】20名",
    notes: "★今なら入社祝い金10万円プレゼント！ ★応募するだけでAmazonギフト券3,000円分",
  },
  flags: {
    field: { ja: "「製造」だけでは食品製造か工業製品製造か判別できません。在留資格の可否が変わります。", en: "\"Manufacturing\" alone doesn't say food or industrial. It changes which visas are allowed." },
    required: { ja: "「経験者歓迎」は必須か歓迎か曖昧です。", en: "\"Experience welcome\" is unclear: required or nice-to-have?" },
    shift: { ja: "2交替の時間帯が書かれていません。深夜手当の計算に必要です。", en: "Shift hours not stated. Needed for the night allowance." },
  },
};

/** "AI đọc" mô phỏng: tài liệu có dấu hiệu bản lỗi → kết quả lỗi, còn lại → kết quả sạch. */
export function parseJd(text: string): Parsed {
  return /応相談|祝い金|ギフト券|相談可/.test(text) ? structuredClone(FLAWED) : structuredClone(CLEAN);
}
export const sampleParsed = (k: "clean" | "flawed") => structuredClone(k === "flawed" ? FLAWED : CLEAN);

/** Câu lôi kéo bằng tiền / quà (LC-09 · luật từ 1/4/2025). Soát tên việc, tiện ích, ghi chú. */
export const LURE_RE = /祝い金|入社祝|お祝い|プレゼント|ギフト|商品券|現金|キャッシュバック|tặng|quà|tiền thưởng ứng tuyển|phiếu mua hàng|gift|cash bonus|signing bonus|voucher|Plus/i;

/** Lương tối thiểu vùng Aichi dùng làm mẫu — L6-Q2 chưa chốt, thay bằng số chính thức khi có. */
export const AICHI_MIN_WAGE = { yen: 1140, from: "2025-10" } as const;

/** Mẫu câu hỏi thêm (L6-R13) — đúng kiểu Job.questions. */
export const QUESTION_TEMPLATES: Question[] = [
  { id: "night", vi: "Bạn làm được ca đêm luân phiên không?", en: "Can work rotating night shifts?", ja: "夜勤ありの交替勤務は可能？", options: [{ vi: "Được", en: "Yes", ja: "可能" }, { vi: "Chỉ ca ngày", en: "Day shift only", ja: "日勤のみ" }] },
  { id: "interview", vi: "Bạn muốn phỏng vấn theo cách nào?", en: "Preferred interview format", ja: "希望の面接方法", options: [{ vi: "Tại nhà máy", en: "On-site at the plant", ja: "工場で対面" }, { vi: "Online qua Zalo", en: "Online via Zalo", ja: "Zaloでオンライン" }] },
  { id: "standing", vi: "Bạn đứng làm việc cả ca được không?", en: "Can you work standing for a full shift?", ja: "立ち作業（終日）は可能？", options: [{ vi: "Được", en: "Yes", ja: "可能" }, { vi: "Cần nghỉ giữa giờ", en: "Need breaks", ja: "休憩が必要" }] },
];
