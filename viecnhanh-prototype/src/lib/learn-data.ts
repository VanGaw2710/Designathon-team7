// Học & ôn thi (N16) — TOÀN BỘ là dữ liệu minh hoạ (LC-12): thời gian, chi phí, nơi học, câu luyện.
import type { CertId } from "./data";

export type LearnId = CertId | "jlpt";
type Tri = { vi: string; en: string; ja: string };
export type Quiz = { q: Tri; options: Tri[]; answer: number; why: Tri };
export type LearnInfo = {
  weeks: number; // thời gian ước tính tới lúc có chứng chỉ
  cost: number; // phí thi / khoá học ước tính (¥)
  name: Tri; // tên dùng ở tiêu đề (với jlpt)
  steps: { t: Tri; pct: number; plus: boolean }[]; // 3 chặng, % đã xong (minh hoạ)
  places: { name: string; city: Tri; note: Tri }[];
  quiz: Quiz;
};

const tri = (vi: string, en: string, ja: string): Tri => ({ vi, en, ja });

const STEPS = (theory: number, drill: number, exam: number) => [
  { t: tri("Học lý thuyết bằng tiếng Việt", "Theory lessons in Vietnamese", "ベトナム語で学科学習"), pct: theory, plus: false },
  { t: tri("Làm câu luyện theo đề thật", "Practice questions from real tests", "本試験形式の練習問題"), pct: drill, plus: true },
  { t: tri("Đăng ký khoá thi ở Aichi", "Book an exam course in Aichi", "愛知県で講習・試験を予約"), pct: exam, plus: true },
];

export const LEARN: Record<LearnId, LearnInfo> = {
  forklift: {
    weeks: 2,
    cost: 38000,
    name: tri("Chứng chỉ xe nâng", "Forklift licence", "フォークリフト運転技能講習"),
    steps: STEPS(40, 0, 0),
    places: [
      { name: "愛知労働基準協会 技能講習センター", city: tri("Toyota", "Toyota", "豊田市"), note: tri("Khoá 4 ngày, có lớp cuối tuần", "4-day course, weekend classes", "4日間・土日クラスあり") },
      { name: "中部教習センター", city: tri("Kariya", "Kariya", "刈谷市"), note: tri("Có người phiên dịch tiếng Việt (minh hoạ)", "Vietnamese interpreter (illustrative)", "ベトナム語通訳あり（例）") },
    ],
    quiz: {
      q: tri("Khi xe nâng đang chở hàng, càng nâng nên để ở độ cao nào khi di chuyển?", "When driving with a load, how high should the forks be?", "荷を積んで走行するとき、フォークの高さは？"),
      options: [tri("Sát mặt đất, khoảng 15–20 cm", "Low, about 15–20 cm above the floor", "床から15〜20cm程度"), tri("Ngang tầm mắt để dễ nhìn", "At eye level for visibility", "見やすいよう目の高さ"), tri("Nâng cao nhất có thể", "As high as possible", "できるだけ高く")],
      answer: 0,
      why: tri("Để càng thấp giữ trọng tâm xe thấp, xe không lật khi rẽ. Đây là câu hay gặp trong bài thi lý thuyết.", "Low forks keep the centre of gravity low so the truck doesn't tip on turns. A common theory-test question.", "フォークを低くすると重心が下がり、旋回時の転倒を防げます。学科試験の頻出問題です。"),
    },
  },
  weld_jis: {
    weeks: 8,
    cost: 25000,
    name: tri("Chứng chỉ hàn JIS", "JIS welding cert.", "JIS溶接技能者"),
    steps: STEPS(10, 0, 0),
    places: [{ name: "日本溶接協会 愛知県支部", city: tri("Nagoya", "Nagoya", "名古屋市"), note: tri("Thi thực hành, lịch theo quý", "Practical test, quarterly dates", "実技試験・四半期ごと") }],
    quiz: {
      q: tri("Ký hiệu JIS 'N-2F' nói về tư thế hàn nào?", "What position does JIS 'N-2F' refer to?", "JIS「N-2F」はどの溶接姿勢？"),
      options: [tri("Hàn bằng (Flat)", "Flat position", "下向"), tri("Hàn đứng (Vertical)", "Vertical position", "立向"), tri("Hàn trần (Overhead)", "Overhead position", "上向")],
      answer: 0,
      why: tri("Chữ F cuối là Flat, hàn bằng. V là đứng, O là trần, H là ngang.", "The final F means Flat. V is vertical, O overhead, H horizontal.", "末尾のFは下向。Vは立向、Oは上向、Hは横向です。"),
    },
  },
  lathe_3: {
    weeks: 10,
    cost: 18000,
    name: tri("Kỹ năng tiện cấp 3", "Lathe skill test L3", "技能検定3級（旋盤）"),
    steps: STEPS(20, 0, 0),
    places: [{ name: "愛知県職業能力開発協会", city: tri("Nagoya", "Nagoya", "名古屋市"), note: tri("Thi 2 đợt mỗi năm", "Two sessions per year", "年2回実施") }],
    quiz: {
      q: tri("Khi tiện thép carbon, tăng tốc độ cắt quá mức thường gây ra gì?", "Turning carbon steel too fast usually causes what?", "炭素鋼を切削速度過大で加工すると？"),
      options: [tri("Dao mòn nhanh, bề mặt cháy", "Fast tool wear, burnt surface", "工具摩耗が早く表面が焼ける"), tri("Phôi bóng đẹp hơn", "A shinier finish", "仕上げ面がきれいになる"), tri("Không ảnh hưởng gì", "No effect", "影響なし")],
      answer: 0,
      why: tri("Nhiệt tăng nhanh làm mòn mũi dao và cháy bề mặt. Cần chỉnh tốc độ theo vật liệu.", "Heat builds fast, wearing the tip and burning the surface. Match speed to the material.", "熱で刃先が摩耗し表面が焼けます。材質に合った速度に調整します。"),
    },
  },
  tamakake: {
    weeks: 1,
    cost: 30000,
    name: tri("Móc cẩu (Tamakake)", "Slinging (Tamakake)", "玉掛け技能講習"),
    steps: STEPS(60, 0, 0),
    places: [{ name: "中部技能講習所", city: tri("Anjo", "Anjo", "安城市"), note: tri("Khoá 3 ngày", "3-day course", "3日間コース") }],
    quiz: {
      q: tri("Ký hiệu tay nào báo 'dừng' khi móc cẩu?", "Which hand signal means 'stop' when slinging?", "玉掛けで「停止」の合図は？"),
      options: [tri("Giơ tay lên cao, lòng bàn tay mở", "Raise an open palm high", "手のひらを開いて高く上げる"), tri("Xoay ngón tay thành vòng", "Circle a finger", "指で円を描く"), tri("Vỗ tay hai lần", "Clap twice", "2回手をたたく")],
      answer: 0,
      why: tri("Giơ tay mở lòng bàn tay là tín hiệu dừng chuẩn. Xoay ngón tay là ra hiệu kéo lên.", "An open raised palm is the standard stop. A circling finger means hoist.", "開いた手を上げるのが停止。指で円は巻上げです。"),
    },
  },
  jlpt: {
    weeks: 16,
    cost: 7500,
    name: tri("Tiếng Nhật (JLPT / JFT)", "Japanese (JLPT / JFT)", "日本語（JLPT／JFT）"),
    steps: STEPS(25, 0, 0),
    places: [{ name: "JLPT 愛知会場（名古屋大学）", city: tri("Nagoya", "Nagoya", "名古屋市"), note: tri("Thi tháng 7 và 12. JFT thi quanh năm", "Exams in July and December. JFT year-round", "7月・12月実施。JFTは通年") }],
    quiz: {
      q: tri("Biển '立入禁止' ở nhà máy nghĩa là gì?", "What does the sign '立入禁止' mean in a factory?", "工場の「立入禁止」の意味は？"),
      options: [tri("Cấm vào", "No entry", "入ってはいけない"), tri("Lối thoát hiểm", "Emergency exit", "非常口"), tri("Khu nghỉ", "Break area", "休憩所")],
      answer: 0,
      why: tri("立入 là đi vào, 禁止 là cấm. Biển này hay gặp ở khu máy đang chạy.", "立入 means entering, 禁止 means forbidden. Common near running machines.", "立入＝入ること、禁止＝してはいけない。稼働中の設備周辺によくあります。"),
    },
  },
};

export const LEARN_IDS = Object.keys(LEARN) as LearnId[];
export const isLearnId = (v: string | null): v is LearnId => !!v && v in LEARN;
