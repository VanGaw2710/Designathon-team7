import { CERTS, CITIES, JLPT_SHORT, RELATED, SKILLS, VISAS, kmFromHome, type CertId, type Field, type Job, type Profile, type SkillId, type VisaId } from "./data";
import { getLang, tNow, type WLang } from "./i18n";

/** Điểm tối đa của từng mục: visa 50 + tay nghề 30 + tiếng Nhật 20 = 100. */
export type Weights = { visa: number; skills: number; jp: number };
export const DEFAULT_WEIGHTS: Weights = { visa: 50, skills: 30, jp: 20 };

export type CriterionKey = keyof Weights;
export type Criterion = { key: CriterionKey; /** 0..100 trong mục */ score: number; weight: number; /** điểm góp vào tổng */ points: number; note: string };

export type Gate = { pass: true; note: string } | { pass: false; reason: string };

export type Match = {
  total: number; // bằng đúng tổng points của các mục
  gate: Gate;
  criteria: Criterion[];
  km: number | null;
};

/** Lowercase for mid-sentence use, keeping acronyms (CNC, JIS). */
const lc = (s: string) => s.split(" ").map((w) => (/[A-Z]{2,}/.test(w) ? w : w.toLowerCase())).join(" ");

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

const skillName = (s: SkillId, lang: WLang) => (lang === "ja" ? SKILLS[s].ja : lang === "en" ? SKILLS[s].en : SKILLS[s].vi);
const certName = (c: CertId, lang: WLang) => (lang === "ja" ? CERTS[c].ja : lang === "en" ? CERTS[c].en : CERTS[c].vi);
const visaName = (id: keyof typeof VISAS, lang: WLang) => (lang === "ja" ? VISAS[id].ja : lang === "en" ? VISAS[id].en : VISAS[id].vi);

/** Visa làm được ngành này: cùng luật với visaGate bên dưới. Dùng ở chi tiết việc và bản xem trước của HR. */
export const visasFor = (field: Field) =>
  (Object.keys(VISAS) as VisaId[]).filter((id) => { const v = VISAS[id]; return !v.block && !v.weeklyHourCap && (v.fields === "any" || v.fields.includes(field)); });

export function visaGate(p: Profile, job: Job, startDate = Date.now()): Gate {
  const lang = getLang();
  const v = VISAS[p.visa];
  if (v.block) {
    const reason =
      p.visa === "intern"
        ? tNow(
            v.block,
            "技能実習生は自己都合での転職が原則できません。まず特定技能への移行が必要です。",
            "Technical interns cannot switch employers freely. You must transition to SSW first.",
          )
        : p.visa === "engineer"
          ? tNow(
              v.block,
              "技術・人文知識・国際業務の在留資格では、工場の製造ラインでの単純作業には就労できません。",
              "Engineer/Specialist visas do not permit direct factory assembly-line work.",
            )
          : v.block;
    return { pass: false, reason };
  }
  if (v.weeklyHourCap)
    return {
      pass: false,
      reason: tNow(
        `Visa ${v.vi.toLowerCase()} chỉ được làm tối đa ${v.weeklyHourCap} giờ/tuần, việc này là toàn thời gian.`,
        `在留資格「${v.ja}」は週${v.weeklyHourCap}時間までですが、この求人はフルタイムです。`,
        `${v.en} visa allows up to ${v.weeklyHourCap} hrs/week; this role is full-time.`,
      ),
    };
  if (v.fields !== "any" && !v.fields.includes(job.field))
    return {
      pass: false,
      reason: tNow(
        `Visa ngành "${v.vi.split("· ")[1]}" không cho làm việc ngành ${job.field === "food" ? "thực phẩm" : "sản xuất công nghiệp"}.`,
        `現在の在留資格（${v.ja}）では${job.field === "food" ? "飲食料品製造" : "工業製品製造"}の業務に就けません。`,
        `Your "${visaName(p.visa, lang)}" status does not permit ${job.field === "food" ? "food manufacturing" : "industrial manufacturing"} work.`,
      ),
    };
  const start = startDate + p.availableInDays * 864e5;
  if (new Date(p.cardExpiry).getTime() < start + 90 * 864e5)
    return {
      pass: false,
      reason: tNow(
        "Thẻ cư trú hết hạn trong vòng 3 tháng sau ngày bắt đầu. Cần gia hạn trước.",
        "開始日から3か月以内に在留期限が切れます。先に更新が必要です。",
        "Residence card expires within 3 months of the start date. Please renew it first.",
      ),
    };
  return {
    pass: true,
    note:
      v.fields === "any"
        ? tNow("Không giới hạn ngành", "職種制限なし", "No industry restriction")
        : tNow("Đúng ngành visa", "在留資格の分野に適合", "Matches visa category"),
  };
}

function skillScore(p: Profile, job: Job) {
  const lang = getLang();
  const per = job.required.map((s) => {
    const own = p.skills[s];
    if (own !== undefined) return { s, v: clamp(72 + own * 6), via: s };
    let best = 0, via: SkillId | null = null;
    for (const [other, ratio] of Object.entries(RELATED[s] ?? {}) as [SkillId, number][]) {
      const y = p.skills[other];
      if (y !== undefined && clamp(72 + y * 6) * ratio > best) { best = clamp(72 + y * 6) * ratio; via = other; }
    }
    return { s, v: best, via };
  });
  let v = per.length ? per.reduce((a, b) => a + b.v, 0) / per.length : 70;
  v += job.nice.filter((s) => p.skills[s] !== undefined).length * 5;
  const missingCerts = job.certs.filter((c) => !p.certs.includes(c));
  if (missingCerts.length) v = Math.min(v, 40);
  v = clamp(Math.round(v));
  const main = per[0];
  let note: string;
  if (missingCerts.length)
    note = tNow(
      `Thiếu ${missingCerts.map((c) => CERTS[c].vi).join(", ")}`,
      `${missingCerts.map((c) => CERTS[c].ja).join("、")}なし`,
      `Missing ${missingCerts.map((c) => CERTS[c].en).join(", ")}`,
    );
  else if (main && main.via === main.s)
    note = tNow(
      `${p.skills[main.s]} năm ${lc(SKILLS[main.s].vi)}`,
      `${SKILLS[main.s].ja} ${p.skills[main.s]}年`,
      `${p.skills[main.s] === 0 ? "<1" : p.skills[main.s]} yr ${lc(SKILLS[main.s].en)}`,
    );
  else if (main && main.via)
    note = tNow(
      `Có ${lc(SKILLS[main.via].vi)}, gần với ${lc(SKILLS[main.s].vi)}`,
      `${SKILLS[main.via].ja}経験あり（${SKILLS[main.s].ja}に近い）`,
      `Has ${lc(SKILLS[main.via].en)}, closely related to ${lc(SKILLS[main.s].en)}`,
    );
  else
    note = tNow(
      `Chưa có kinh nghiệm ${main ? lc(SKILLS[main.s].vi) : ""}`.trim(),
      `${main ? SKILLS[main.s].ja : ""}経験なし`.trim(),
      `No ${main ? lc(SKILLS[main.s].en) : "listed"} experience yet`,
    );
  void lang;
  return { v, note };
}

function jpScore(p: Profile, job: Job) {
  const d = p.jlpt - job.jlptMin;
  const v = d >= 0 ? clamp(60 + d * 20) : Math.max(0, 60 + d * 30);
  return {
    v,
    note: tNow(
      `${JLPT_SHORT[p.jlpt]} · cần ${JLPT_SHORT[job.jlptMin]}`,
      `${JLPT_SHORT[p.jlpt]} · 必要 ${JLPT_SHORT[job.jlptMin]}`,
      `${JLPT_SHORT[p.jlpt]} · ${JLPT_SHORT[job.jlptMin]}+ required`,
    ),
  };
}

export function scoreMatch(p: Profile, job: Job, w: Weights = DEFAULT_WEIGHTS, now = Date.now()): Match {
  const gate = visaGate(p, job, now);
  const sk = skillScore(p, job), j = jpScore(p, job);
  const row = (key: CriterionKey, score: number, note: string): Criterion => ({ key, score, weight: w[key], points: Math.round((score * w[key]) / 100), note });
  const criteria = [
    row("visa", gate.pass ? 100 : 0, gate.pass ? gate.note : gate.reason),
    row("skills", sk.v, sk.note),
    row("jp", j.v, j.note),
  ];
  return { total: criteria.reduce((t, c) => t + c.points, 0), gate, criteria, km: kmFromHome(p, job) };
}

export type Suggestion = {
  id: string;
  label: string;
  detail: string;
  apply: (p: Profile) => Profile;
  gain: number;
};

/** What single profile change would lift this match the most? Used by the un-happy path. */
export function suggestImprovements(p: Profile, job: Job, w: Weights = DEFAULT_WEIGHTS): Suggestion[] {
  const lang = getLang();
  const base = scoreMatch(p, job, w).total;
  const out: Omit<Suggestion, "gain">[] = [];
  for (const s of job.required)
    if (p.skills[s] === undefined)
      out.push({
        id: `skill-${s}`,
        label: tNow(`Thêm kinh nghiệm ${lc(SKILLS[s].vi)}`, `${SKILLS[s].ja}の経験を追加`, `Add ${lc(SKILLS[s].en)} experience`),
        detail: tNow("2 năm trở lên, kể cả làm ở công ty cũ hay ở Việt Nam", "2年以上（前職やベトナムでの経験も含む）", "2+ years, including previous jobs or in Vietnam"),
        apply: (q) => ({ ...q, skills: { ...q.skills, [s]: 2 } }),
      });
  for (const c of job.certs as CertId[])
    if (!p.certs.includes(c))
      out.push({
        id: `cert-${c}`,
        label: tNow(`Thêm ${lc(CERTS[c].vi)}`, `${CERTS[c].ja}を追加`, `Add ${lc(CERTS[c].en)}`),
        detail: tNow(`${CERTS[c].ja} · chụp ảnh chứng chỉ`, `${CERTS[c].ja} · 証明書の写真を追加`, `${CERTS[c].ja} · upload certificate photo`),
        apply: (q) => ({ ...q, certs: [...q.certs, c] }),
      });
  for (const s of job.nice)
    if (p.skills[s] === undefined)
      out.push({
        id: `nice-${s}`,
        label: tNow(`Thêm kỹ năng ${lc(SKILLS[s].vi)}`, `${SKILLS[s].ja}スキルを追加`, `Add ${lc(SKILLS[s].en)} skill`),
        detail: tNow("Kỹ năng cộng điểm cho việc này", "この求人の加点対象スキル", "Bonus skill for this role"),
        apply: (q) => ({ ...q, skills: { ...q.skills, [s]: 1 } }),
      });
  if (p.jlpt < 4)
    out.push({
      id: "jlpt",
      label: tNow(`Cập nhật tiếng Nhật lên ${JLPT_SHORT[p.jlpt + 1]}`, `日本語レベルを${JLPT_SHORT[p.jlpt + 1]}に更新`, `Update Japanese to ${JLPT_SHORT[p.jlpt + 1]}`),
      detail: tNow("Nếu bạn đã có chứng chỉ JLPT/JFT", "すでにJLPT/JFTに合格している場合", "If you've passed JLPT / JFT"),
      apply: (q) => ({ ...q, jlpt: q.jlpt + 1 }),
    });
  // Required skill + its cert unlock together (e.g. forklift): bundle them so the gain is honest.
  if (job.certs.length && job.required.some((s) => p.skills[s] === undefined)) {
    const skills = job.required.filter((s) => p.skills[s] === undefined);
    const certs = (job.certs as CertId[]).filter((c) => !p.certs.includes(c));
    out.unshift({
      id: "bundle",
      label: tNow(
        `Có ${certs.map((c) => lc(CERTS[c].vi)).join(", ")} và đã ${skills.map((s) => lc(SKILLS[s].vi)).join(", ")}`,
        `${certs.map((c) => CERTS[c].ja).join("・")}と${skills.map((s) => SKILLS[s].ja).join("・")}の経験あり`,
        `Have ${certs.map((c) => lc(certName(c, lang))).join(", ")} & ${skills.map((s) => lc(skillName(s, lang))).join(", ")} experience`,
      ),
      detail: tNow("Thêm cả kinh nghiệm và chứng chỉ", "経験と資格をまとめて追加。", "Add both experience and certificate"),
      apply: (q) => ({ ...q, certs: [...new Set([...q.certs, ...certs])], skills: { ...q.skills, ...Object.fromEntries(skills.map((s) => [s, 1])) } }),
    });
  }
  return out
    .map((s) => ({ ...s, gain: scoreMatch(s.apply(p), job, w).total - base }))
    .filter((s) => s.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 4);
}

export type Fit = "great" | "possible" | "not";
/** Mức đạt yêu cầu bằng chữ, dùng để xếp thứ tự và gom nhóm; trên thẻ thì hiện từng tiêu chí (Criteria.tsx). Từ 80, 60 đến 79, dưới 60 hoặc sai visa. */
export const fitOf = (m: Match, threshold: number): Fit =>
  !m.gate.pass ? "not" : m.total >= threshold ? "great" : m.total >= threshold - 20 ? "possible" : "not";
export const FIT_VI: Record<Fit, string> = { great: "Đạt phần lớn yêu cầu", possible: "Còn thiếu vài yêu cầu", not: "Chưa đạt yêu cầu" };
export const FIT_EN: Record<Fit, string> = { great: "Meets most requirements", possible: "Some gaps", not: "Not there yet" };
export const FIT_JA: Record<Fit, string> = { great: "条件をほぼ満たす", possible: "一部不足", not: "条件に不足" };
export const fitLabel = (fit: Fit, lang: WLang) => (lang === "ja" ? FIT_JA : lang === "en" ? FIT_EN : FIT_VI)[fit];

/** Bán kính coi là gần chỗ ở. */
export const NEAR_KM = 20;
/** Việc có nằm trong nơi người lao động muốn làm không. Không chọn tỉnh nào = ở đâu cũng được. */
export const inWorkArea = (p: Profile, job: Job) => !p.workPrefs?.length || p.workPrefs.includes(CITIES[job.city].pref);

export type Chip = { key: string; ok: boolean; vi: string; en: string; ja: string };
/** ✓ / ✗ chips explaining a match at a glance. */
export function matchChips(p: Profile, job: Job, m: Match): Chip[] {
  const out: Chip[] = [];
  const food = job.field === "food";
  out.push(m.gate.pass
    ? { key: "visa", ok: true, vi: food ? "Đúng visa thực phẩm" : "Đúng visa sản xuất", en: "Visa OK", ja: "在留資格OK" }
    : { key: "visa", ok: false, vi: "Visa chưa hợp", en: "Visa mismatch", ja: "在留資格が不適合" });
  for (const s of job.required) {
    const y = p.skills[s];
    const n = y === 0 ? "<1" : y;
    out.push(y !== undefined
      ? { key: s, ok: true, vi: `${SKILLS[s].vi} ${n} năm`, en: `${SKILLS[s].en} ${n} yr`, ja: `${SKILLS[s].ja} ${n}年` }
      : { key: s, ok: false, vi: `Chưa làm ${lc(SKILLS[s].vi)}`, en: `No ${lc(SKILLS[s].en)} yet`, ja: `${SKILLS[s].ja}の経験なし` });
  }
  for (const c of job.certs)
    out.push(p.certs.includes(c)
      ? { key: c, ok: true, vi: `Có ${lc(CERTS[c].vi)}`, en: CERTS[c].en, ja: `${CERTS[c].ja}あり` }
      : { key: c, ok: false, vi: `Thiếu ${lc(CERTS[c].vi)}`, en: `Needs ${CERTS[c].en}`, ja: `${CERTS[c].ja}が必要` });
  const need = JLPT_SHORT[job.jlptMin], own = JLPT_SHORT[p.jlpt];
  out.push(job.jlptMin === 0
    ? { key: "jp", ok: true, vi: "Không cần tiếng Nhật", en: "No Japanese needed", ja: "日本語不問" }
    : p.jlpt >= job.jlptMin
      ? { key: "jp", ok: true, vi: p.jlpt === job.jlptMin ? `Tiếng Nhật ${own}` : `Tiếng Nhật ${own} (cần ${need})`, en: `JLPT ${own}`, ja: p.jlpt === job.jlptMin ? `日本語${own}` : `日本語${own}（${need}以上）` }
      : { key: "jp", ok: false, vi: p.jlpt === 0 ? `Cần tiếng Nhật ${need}` : `Cần ${need}, đang có ${own}`, en: `Needs ${need}`, ja: `日本語${need}が必要` });
  if (m.km !== null)
    out.push(m.km <= 1
      ? { key: "km", ok: true, vi: "Cùng thành phố", en: "Same city", ja: "同じ市内" }
      : m.km <= NEAR_KM
        ? { key: "km", ok: true, vi: `Cách ${m.km} km`, en: `${m.km} km away`, ja: `自宅から${m.km}km` }
        : job.dorm !== null && p.relocate
          ? { key: "km", ok: true, vi: `Cách ${m.km} km, có ký túc xá`, en: `${m.km} km, dorm`, ja: `${m.km}km・寮あり` }
          : { key: "km", ok: false, vi: `Xa ${m.km} km`, en: `${m.km} km away`, ja: `${m.km}kmと遠い` });
  const st = p.availableInDays <= job.startWithinDays;
  out.push({ key: "start", ok: st, vi: st ? "Kịp ngày bắt đầu" : "Đi làm trễ hơn hạn", en: st ? "Start date OK" : "Late start", ja: st ? "開始日OK" : "開始が遅い" });
  return out;
}

/** Explain unmet criteria separately from the weighted recommendation. */
export function matchGuidance(p: Profile, job: Job, m: Match): string {
  if (!m.gate.pass) return m.gate.reason;
  const lang = getLang();
  const unmet = matchChips(p, job, m).filter((c) => !c.ok);
  return unmet.length
    ? tNow(
        `Cần xem lại: ${unmet.map((c) => c.vi).join("; ")}. Bạn vẫn có thể ứng tuyển để HR xem xét.`,
        `確認が必要：${unmet.map((c) => c.ja).join("・")}。このまま応募してHRの判断を待つこともできます。`,
        `Check again: ${unmet.map((c) => c[lang]).join("; ")}. You can still apply for HR review.`,
      )
    : tNow(
        "Bạn đạt hết các tiêu chí của việc này. Bạn có thể ứng tuyển.",
        "この求人の条件をすべて満たしています。このまま応募できます。",
        "You meet every requirement for this job. You can apply.",
      );
}
