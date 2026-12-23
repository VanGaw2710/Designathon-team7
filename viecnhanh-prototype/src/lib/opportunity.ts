// Bản đồ cơ hội (N04, PRD L1-R09): đếm việc theo mức trên toàn bộ tin đúng visa, rồi thử từng thay đổi hồ sơ
// (thêm chứng chỉ · lên 1 bậc tiếng Nhật · đồng ý ở ký túc xá) trên bản sao để biết mở thêm bao nhiêu việc Tương thích cao.
// Không gợi ý đổi visa (N04.5). Người lao động chỉ thấy số việc và mức bằng chữ, không thấy điểm % (LC-10).
import { CERTS, JLPT_SHORT, type CertId, type Job, type Profile } from "./data";
import { fitOf, scoreMatch, type Fit, type Weights } from "./scoring";
import { LEARN, type LearnId } from "./learn-data";

export type FitCount = Record<Fit, number> & { hidden: number };

export function countFits(p: Profile, w: Weights, threshold: number, jobs: Job[]): FitCount {
  const out: FitCount = { great: 0, possible: 0, not: 0, hidden: 0 };
  for (const j of jobs) {
    const m = scoreMatch(p, j, w);
    if (!m.gate.pass) out.hidden++;
    else out[fitOf(m, threshold)]++;
  }
  return out;
}

export type Opportunity = {
  id: string;
  kind: "cert" | "jlpt" | "relocate";
  learn?: LearnId; // có trang Học & ôn thi (N16)
  vi: string;
  en: string;
  ja: string;
  gain: number; // số việc Tương thích cao mở thêm
  weeks?: number; // thời gian học ước tính
  examples: Job[]; // vài việc cụ thể sẽ lên Tương thích cao
};

function greatIds(p: Profile, w: Weights, threshold: number, jobs: Job[]) {
  return new Set(jobs.filter((j) => fitOf(scoreMatch(p, j, w), threshold) === "great").map((j) => j.id));
}

export function opportunities(p: Profile, w: Weights, threshold: number, jobs: Job[], max = 3): Opportunity[] {
  const base = greatIds(p, w, threshold, jobs);
  const tries: Omit<Opportunity, "gain" | "examples">[] = [];
  for (const c of Object.keys(CERTS) as CertId[])
    if (!p.certs.includes(c))
      tries.push({ id: `cert-${c}`, kind: "cert", learn: c, weeks: LEARN[c].weeks, vi: `Có ${CERTS[c].vi.toLowerCase()}`, en: `Get the ${CERTS[c].en}`, ja: `${CERTS[c].ja}を取得` });
  if (p.jlpt < 4)
    tries.push({ id: "jlpt", kind: "jlpt", learn: "jlpt", weeks: LEARN.jlpt.weeks, vi: `Tiếng Nhật lên ${JLPT_SHORT[p.jlpt + 1]}`, en: `Japanese up to ${JLPT_SHORT[p.jlpt + 1]}`, ja: `日本語を${JLPT_SHORT[p.jlpt + 1]}に` });
  if (!p.relocate)
    tries.push({ id: "relocate", kind: "relocate", vi: "Đồng ý chuyển chỗ ở nếu có ký túc xá", en: "Open to moving if a dorm is provided", ja: "寮があれば転居可にする" });
  const apply = (o: (typeof tries)[number]): Profile =>
    o.kind === "cert" ? { ...p, certs: [...p.certs, o.learn as CertId] } : o.kind === "jlpt" ? { ...p, jlpt: p.jlpt + 1 } : { ...p, relocate: true };
  return tries
    .map((o) => {
      const after = greatIds(apply(o), w, threshold, jobs);
      const extra = jobs.filter((j) => after.has(j.id) && !base.has(j.id));
      return { ...o, gain: extra.length, examples: extra.slice(0, 3) };
    })
    .filter((o) => o.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, max);
}

/** Số việc Tương thích cao mở thêm nếu có chứng chỉ / mức tiếng Nhật này (N16.2). */
export function unlockFor(p: Profile, id: LearnId, w: Weights, threshold: number, jobs: Job[]) {
  const base = greatIds(p, w, threshold, jobs);
  const q: Profile = id === "jlpt" ? { ...p, jlpt: Math.min(4, p.jlpt + 1) } : { ...p, certs: p.certs.includes(id) ? p.certs : [...p.certs, id] };
  const after = greatIds(q, w, threshold, jobs);
  const extra = jobs.filter((j) => after.has(j.id) && !base.has(j.id));
  return { gain: extra.length, examples: extra.slice(0, 3), profile: q };
}
