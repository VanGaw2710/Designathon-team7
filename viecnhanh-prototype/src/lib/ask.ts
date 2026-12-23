// AI Q&A assistant (demo): answers from the job data in the app, with up to 3 job cards.
// Keyword routing, not an LLM — enough to show the interaction in the prototype.
import { PEERS, type Job, type Profile } from "./data";
import { getLang, tNow, type WLang } from "./i18n";
import { takeHome, yen } from "./pay";
import { earliestStart, fmtDate } from "./start";
import { DEFAULT_WEIGHTS, fitOf, inWorkArea, scoreMatch, visaGate, type Weights } from "./scoring";

export type Answer = { q: string; a: string; cites: string[]; follow: string[] };

const SUGGESTED_BY_LANG: Record<WLang, string[]> = {
  vi: [
    "Việc nào về tay trên ¥200,000?",
    "Đổi công ty mất bao lâu mới đi làm được?",
    "Có người Việt nào làm ở Mikawa không?",
    "Việc nào có ký túc xá?",
    "Việc nào hợp với tôi nhất?",
  ],
  en: [
    "Which jobs pay over ¥200,000 take-home?",
    "How long does changing companies take?",
    "Are there Vietnamese workers at Mikawa?",
    "Which jobs include a dorm?",
    "Which jobs fit me best?",
  ],
  ja: [
    "手取り¥20万以上の求人は？",
    "転職から入社までどのくらいかかりますか？",
    "三河精密にベトナム人はいますか？",
    "寮付きの求人はどれですか？",
    "私に一番合う求人は？",
  ],
};

export const suggestedQuestions = (lang: WLang) => SUGGESTED_BY_LANG[lang];

// Same rule as the job list: never point a worker at a job their residence status forbids.
const legal = (p: Profile, jobs: Job[]) => jobs.filter((j) => visaGate(p, j).pass);
const has = (q: string, ...words: string[]) => words.some((w) => q.toLowerCase().includes(w));

const FIT_RANK = { great: 2, possible: 1, not: 0 };
/** Việc hợp hồ sơ nhất lên đầu, cùng thứ tự với danh sách việc: mức tương thích, tỉnh muốn làm, rồi điểm. */
function byFit(p: Profile, jobs: Job[], o: { weights: Weights; threshold: number }) {
  return jobs
    .map((j) => { const m = scoreMatch(p, j, o.weights); return { j, m, rank: FIT_RANK[fitOf(m, o.threshold)], near: Number(inWorkArea(p, j)) }; })
    .sort((a, b) => b.rank - a.rank || b.near - a.near || b.m.total - a.m.total)
    .map((r) => r.j);
}

/** Lọc theo câu hỏi trước, rồi xếp theo độ hợp hồ sơ. Khách chưa có hồ sơ thì xếp theo chính điều họ hỏi. */
export function answer(q: string, p: Profile, jobs: Job[], now = Date.now(), o: { weights: Weights; threshold: number; guest?: boolean } = { weights: DEFAULT_WEIGHTS, threshold: 80 }): Answer {
  const lang = getLang();
  const sug = SUGGESTED_BY_LANG[lang];
  if (has(q, "ứng lương", "trong lúc chờ", "advance", "earned wage", "pay advance", "前払い")) {
    return {
      q,
      a: tNow(
        "Được, nếu chỗ làm hiện tại dùng HitoGo. Bạn ứng được phần lương đã làm, không lãi.",
        "現在の職場がHitoGoを導入していれば可能です。勤務済みの分を無利息で受け取れます。",
        "Yes, if your current workplace uses HitoGo. You can draw pay you've already earned, with no interest.",
      ),
      cites: [],
      follow: [sug[0]],
    };
  }
  if (has(q, "lương", "200k", "200,000", "về tay", "thực nhận", "tiền", "pay", "salary", "take-home", "¥200", "手取り", "給与", "20万")) {
    const rows = legal(p, jobs).map((j) => ({ j, net: takeHome(j, p.relocate).net })).filter((r) => r.net > 200000).sort((a, b) => b.net - a.net);
    const top = o.guest ? rows.map((r) => r.j) : byFit(p, rows.map((r) => r.j), o);
    const n = Math.min(3, rows.length);
    return {
      q,
      a: rows.length
        ? tNow(
            `Có ${rows.length} việc về tay trên ¥200,000 mỗi tháng. Dưới đây là ${n} việc ${o.guest ? "cao nhất" : "hợp với bạn nhất"}, số ước tính.`,
            `手取り月¥200,000以上の求人は${rows.length}件です。${o.guest ? "手取りの高い" : "あなたに合う"}${n}件をご紹介します（目安）。`,
            `${rows.length} jobs pay over ¥200,000 take-home a month. Here are the ${n} ${o.guest ? "highest" : "best fits for you"}, estimated.`,
          )
        : tNow("Chưa có việc nào về tay trên ¥200,000 hợp với bạn.", "手取り¥200,000以上の求人は現在ありません。", "No job over ¥200,000 take-home fits you yet."),
      cites: top.slice(0, 3).map((j) => j.id),
      follow: [sug[3], sug[1]],
    };
  }
  if (has(q, "bao lâu", "đổi công ty", "khi nào", "bắt đầu", "how long", "start", "chang", "どのくらい", "開始", "転職")) {
    const s = earliestStart(p, now + 864e5);
    return {
      q,
      a: tNow(
        `Sớm nhất ngày ${fmtDate(s.date)}, dự kiến. ${s.reason.split(". ")[0].replace(/\.$/, "")}.`,
        `最短で${fmtDate(s.date)}（予定）です。${s.reason.split("。")[0]}。`,
        `Earliest ${fmtDate(s.date)}, estimated. ${s.reason.split(". ")[0].replace(/\.$/, "")}.`,
      ),
      cites: [],
      follow: [
        tNow("Trong lúc chờ có ứng lương được không?", "待機中に給与の前払いはできますか？", "Can I use wage advances while waiting?"),
        sug[0],
      ],
    };
  }
  if (has(q, "người việt", "senpai", "mikawa", "vietnamese", "coworker", "ベトナム", "先輩", "三河")) {
    const id = "mikawa-cnc";
    const cite = jobs.some((j) => j.id === id); // tin đang dừng thì không dẫn link
    return {
      q,
      a: tNow(
        `Ở Mikawa Precision có ${PEERS[id].count} người Việt đang làm.`,
        `三河精密工業（Mikawa Precision）では${PEERS[id].count}名のベトナム人が働いています。`,
        `${PEERS[id].count} Vietnamese workers work at Mikawa Precision.`,
      ),
      cites: cite ? [id] : [],
      follow: [sug[3], sug[1]],
    };
  }
  if (has(q, "ký túc", "chỗ ở", "nhà", "dorm", "housing", "寮")) {
    const rows = legal(p, jobs).filter((j) => j.dorm !== null).sort((a, b) => a.dorm! - b.dorm!);
    const top = o.guest ? rows : byFit(p, rows, o);
    const n = Math.min(3, rows.length);
    if (!n) return { q, a: tNow("Chưa có việc nào có ký túc xá hợp visa của bạn.", "在留資格に合う寮付きの求人は現在ありません。", "No job with a dorm matches your visa yet."), cites: [], follow: [sug[0]] };
    return {
      q,
      a: tNow(
        `Có ${rows.length} việc có ký túc xá. Dưới đây là ${n} ${o.guest ? "chỗ tiền nhà thấp nhất" : "việc hợp với bạn nhất"}, tiền nhà từ ${yen(Math.min(...top.slice(0, 3).map((j) => j.dorm!)))}/tháng.`,
        `寮付きの求人は${rows.length}件です。${o.guest ? "寮費の安い" : "あなたに合う"}${n}件をご紹介します（寮費は月${yen(Math.min(...top.slice(0, 3).map((j) => j.dorm!)))}から）。`,
        `${rows.length} jobs include a dorm. Here are the ${n} ${o.guest ? "cheapest" : "best fits for you"}, with rent from ${yen(Math.min(...top.slice(0, 3).map((j) => j.dorm!)))} a month.`,
      ),
      cites: top.slice(0, 3).map((j) => j.id),
      follow: [sug[0]],
    };
  }
  if (has(q, "hợp", "gợi ý", "fit me", "best", "suggest", "合う", "おすすめ")) {
    if (o.guest)
      return {
        q,
        a: tNow("Mình cần hồ sơ của bạn để chọn việc hợp. Đăng nhập rồi hỏi lại nhé.", "合う求人を選ぶにはプロフィールが必要です。ログインしてからもう一度質問してください。", "I need your profile to pick jobs that fit. Sign in and ask again."),
        cites: [],
        follow: [sug[0], sug[3]],
      };
    const top = byFit(p, legal(p, jobs), o).slice(0, 3);
    return {
      q,
      a: top.length
        ? tNow(`Đây là ${top.length} việc hợp với hồ sơ của bạn nhất.`, `あなたのプロフィールに最も合う${top.length}件です。`, `Here are the ${top.length} jobs that fit your profile best.`)
        : tNow("Chưa có việc nào hợp visa của bạn.", "在留資格に合う求人は現在ありません。", "No job matches your visa yet."),
      cites: top.map((j) => j.id),
      follow: [sug[0], sug[3]],
    };
  }
  return {
    q,
    a: tNow(
      "Mình chưa chắc câu này. Bạn hỏi cụ thể hơn, ví dụ về lương, ký túc xá, ngày bắt đầu hoặc người Việt ở nhà máy nhé.",
      "この質問にはまだお答えできません。給与、寮、開始日、職場のベトナム人などについて具体的に聞いてみてください。",
      "I'm not sure about that one yet. Try asking specifically about take-home pay, dorms, start dates, or Vietnamese coworkers.",
    ),
    cites: [],
    follow: sug.slice(0, 3),
  };
}
