export const REJECT_REASONS: { id: string; vi: string; en: string; ja: string }[] = [
  { id: "skills", vi: "Kinh nghiệm chưa đủ cho vị trí này", en: "Not enough experience", ja: "経験不足" },
  { id: "filled", vi: "Vị trí đã đủ người", en: "Position filled", ja: "募集終了" },
  { id: "schedule", vi: "Ngày bắt đầu không khớp", en: "Start date mismatch", ja: "開始日が合わない" },
  { id: "other", vi: "Lý do khác, HR sẽ nhắn bạn", en: "Other", ja: "その他" },
];

export const CRITERIA_VI = { visa: "Visa", skills: "Kỹ năng & chứng chỉ", jp: "Tiếng Nhật" } as const;
export const CRITERIA_EN = { visa: "Visa", skills: "Skills & certs", jp: "Japanese" } as const;
export const CRITERIA_JA = { visa: "在留資格", skills: "スキル・資格", jp: "日本語" } as const;

export const SHIFT_VI = { day: "Ca ngày", rotating: "2 ca luân phiên", night: "Ca đêm" } as const;
export const SHIFT_EN = { day: "Day shift", rotating: "2 rotating shifts", night: "Night shift" } as const;
export const SHIFT_JA = { day: "日勤", rotating: "2交替", night: "夜勤" } as const;

type WLangLike = "vi" | "ja" | "en";
export const shiftLabel = (sh: keyof typeof SHIFT_VI, lang: WLangLike) =>
  (lang === "ja" ? SHIFT_JA : lang === "en" ? SHIFT_EN : SHIFT_VI)[sh];
export const criteriaLabel = (k: keyof typeof CRITERIA_VI, lang: WLangLike) =>
  (lang === "ja" ? CRITERIA_JA : lang === "en" ? CRITERIA_EN : CRITERIA_VI)[k];
