import { CERTS, JLPT_SHORT, SKILLS, VISAS, type Job, type Profile } from "./data";
import type { Criterion } from "./scoring";

/** HR đọc tiếng Nhật trước, đổi sang tiếng Việt được. */
export type Lang = "ja" | "vi";

const T = {
  ja: {
    brand: "for Business",
    nav: { candidates: "候補者", jobs: "求人", attendance: "シフト確認", plan: "プラン・請求", company: "会社情報", menu: "メニュー", main: "画面切替" },
    you: "佐藤・人事",
    days: (d: number) => (d === 0 ? "即日" : `${d}日後`),
    years: (y: number) => (y === 0 ? "1年未満" : `${y}年`),
    nationality: { VN: "ベトナム", ID: "インドネシア", PH: "フィリピン" },
    invite: "面接に招待",
    offer: "内定を送る",
    decline: "今回は見送る",
    review: "確認する",
    left: "残り",
    empty: "応募はまだありません。",
  },
  vi: {
    brand: "for Business",
    nav: { candidates: "Ứng viên", jobs: "Tin tuyển", attendance: "Xác nhận ca làm", plan: "Gói và thanh toán", company: "Thông tin công ty", menu: "Menu", main: "Đổi màn" },
    you: "Sato, nhân sự",
    days: (d: number) => (d === 0 ? "Đi làm ngay" : `Sau ${d} ngày`),
    years: (y: number) => (y === 0 ? "dưới 1 năm" : `${y} năm`),
    nationality: { VN: "Việt Nam", ID: "Indonesia", PH: "Philippines" },
    invite: "Mời phỏng vấn",
    offer: "Mời nhận việc",
    decline: "Không chọn lần này",
    review: "Xem hồ sơ",
    left: "Còn",
    empty: "Chưa có hồ sơ nào.",
  },
};

export const hrT = (l: Lang) => T[l];

const CRIT = {
  ja: { visa: "在留資格", skills: "スキル・経験", jp: "日本語" },
  vi: { visa: "Tư cách lưu trú", skills: "Tay nghề, kinh nghiệm", jp: "Tiếng Nhật" },
};
export const critLabel = (l: Lang, k: Criterion["key"]) => CRIT[l][k];

/** Lý do của từng mục điểm, viết cho HR (ghi chú trong scoring.ts viết cho người lao động). */
export function critNote(l: Lang, c: Criterion, p: Profile, job: Job) {
  const ja = l === "ja";
  if (c.key === "visa") return c.points > 0 ? VISAS[p.visa][l] : ja ? `${VISAS[p.visa].ja}：この業務は対象外` : `${VISAS[p.visa].vi}: chưa làm được việc này`;
  if (c.key === "skills") {
    const main = job.required[0];
    const miss = job.certs.filter((x) => !p.certs.includes(x));
    if (miss.length) return ja ? `${miss.map((x) => CERTS[x].ja).join("、")}なし` : `Thiếu ${miss.map((x) => CERTS[x].vi).join(", ")}`;
    const yrs = main && p.skills[main];
    const certs = p.certs.map((x) => CERTS[x][l]);
    if (main && yrs !== undefined) return [`${SKILLS[main][l]} ${T[l].years(yrs)}`, ...certs].join(ja ? "、" : ", ");
    const own = Object.keys(p.skills).map((s) => SKILLS[s as keyof typeof SKILLS][l]).join(ja ? "、" : ", ");
    return main ? (ja ? `${SKILLS[main].ja}の経験なし、${own}` : `Chưa làm ${SKILLS[main].vi}, đã làm ${own}`) : own;
  }
  return ja ? `${JLPT_SHORT[p.jlpt]}、必要 ${JLPT_SHORT[job.jlptMin]}` : `${JLPT_SHORT[p.jlpt]}, cần ${JLPT_SHORT[job.jlptMin]}`;
}

/** Tên tin theo ngôn ngữ HR. Bản nháp lưu được khi chưa điền tên. */
export const postTitle = (j: { title: string; titleJa: string }, lang: Lang) => (lang === "ja" ? j.titleJa || "無題の求人" : j.title || "Tin chưa đặt tên");
