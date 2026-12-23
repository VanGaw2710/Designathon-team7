"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useMemo, useState } from "react";
import { DEMO_PROFILE, GUEST_PROFILE, KEY_JOB_ID, SEED_CANDIDATES, type Profile } from "./data";
import { DEFAULT_WEIGHTS, scoreMatch, type Weights } from "./scoring";
import { DEMO_COMPANY, REVIEW_MS, SEED_COMPANY_JOBS, findJob, postStatusOf, publicJobs, seedPosts, seedShifts, type Boost, type Company, type HrPlan, type PlusState, type Post, type PostStatus, type Shift } from "./hr-state";
import type { Job } from "./data";
import { appState } from "./status";

/** Khung giờ phỏng vấn mẫu: 2 ngày làm việc kế tiếp, để bản demo mở ngày nào cũng không mời vào ngày đã qua. */
const workday = (n: number) => {
  const d = new Date();
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 !== 0) n--; }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const INTERVIEW_SLOTS = [`${workday(1)}T10:00`, `${workday(1)}T14:00`, `${workday(2)}T10:00`];
const START_DATE = workday(10); // ngày vào làm mẫu, luôn sau lịch phỏng vấn
export const fmtSlot = (iso: string, lang: "vi" | "en" | "ja" = "vi") =>
  new Date(iso).toLocaleString(lang === "vi" ? "vi-VN" : lang === "ja" ? "ja-JP" : "en-GB", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export type AppStatus = "sent" | "viewed" | "approved" | "rejected";
export type Application = {
  id: string;
  jobId: string;
  candidateId: string; // "me" = the worker using the prototype
  appliedAt: number; // simulated ms
  status: AppStatus;
  decidedAt?: number;
  viewedAt?: number;
  rejectReason?: string;
  startDate?: string;
  flagged?: boolean; // applied below "Rất phù hợp"
  answers?: Record<string, string>; // employer extra questions
  interview?: { slot: string; mode: "onsite" | "online" };
  offerAt?: number; // nhà máy gửi lời mời nhận việc lúc nào (sau phỏng vấn)
  declined?: boolean; // người lao động từ chối lời mời nhận việc
  accepted?: boolean; // worker formally accepted the offer → senpai profiles unlock
};

export type Config = {
  deadlineH: number;
  reminderH: number;
  threshold: number;
  weights: Weights;
  speed: number; // simulated seconds per real second
  motion: "normal" | "slow" | "off";
  hrLang: "ja" | "vi";
  workerLang: "vi" | "ja" | "en"; // worker app: Vietnamese (default), English, or Japanese for demos
  showDemo: boolean;
  ewaDown: boolean; // demo: wage-advance partner outage (M4 "when one party fails")
};

export const DEFAULT_CONFIG: Config = {
  deadlineH: 24,
  reminderH: 4,
  threshold: 80,
  weights: DEFAULT_WEIGHTS,
  speed: 1,
  motion: "normal",
  hrLang: "ja",
  workerLang: "vi",
  showDemo: true,
  ewaDown: false,
};

type Auth = { method: "zalo" | "line" | "phone"; name: string };
type Withdrawal = { id: string; amount: number; fee: number; at: number };

export type State = {
  config: Config;
  clock: { real: number; sim: number };
  auth: Auth | null;
  logins: number;
  profile: Profile | null;
  scanned: boolean;
  apps: Application[];
  seedSafety: Record<string, boolean>;
  safetyDone: boolean;
  withdrawals: Withdrawal[];
  saved: string[]; // saved job ids
  // --- màn mới sau brainstorm 2026-12-20 (lib/hr-state.ts) ---
  company: Company | null; // null = HR chưa đăng ký (H01)
  customJobs: Job[]; // tin HR tạo / nhân bản (H03)
  posts: Record<string, Post>; // trạng thái tin của công ty demo (H02)
  hrPlan: HrPlan; // H07
  zaloUsed: number; // lượt mời Zalo đã dùng trong tháng (H08)
  plus: PlusState; // gói Plus của người lao động (N17)
  shifts: Record<string, Shift[]>; // ca qua HitoGo, key = candidateId (H09 → N14)
  day1: Record<string, boolean>; // checklist Chuẩn bị ngày 1 (W2), key = bước
};

type Actions = {
  setConfig: (c: Partial<Config>) => void;
  setSpeed: (speed: number) => void;
  advance: (hours: number) => void;
  login: (method: Auth["method"], name: string) => void;
  logout: () => void;
  setProfile: (p: Profile) => void;
  setScanned: (v: boolean) => void;
  apply: (jobId: string, opts?: { flagged?: boolean; answers?: Record<string, string> }) => string | null;
  markViewed: (appId: string) => void;
  decide: (appId: string, status: "approved" | "rejected", extra?: { reason?: string; startDate?: string; interview?: Application["interview"] }) => void;
  completeSafety: () => void;
  withdraw: (amount: number, fee: number) => void;
  decideMany: (appIds: string[], interview: Application["interview"]) => void;
  sendOffer: (appId: string) => void;
  acceptOffer: (appId: string) => void;
  declineOffer: (appId: string) => void;
  /** Hoàn tác: trả các hồ sơ này về đúng như trong `before`, hồ sơ chưa có lúc đó thì gỡ đi. */
  restoreApps: (ids: string[], before: Application[]) => void;
  toggleSave: (jobId: string) => void;
  reset: () => void;
  setCompany: (c: Company | null) => void;
  saveJob: (job: Job, status: PostStatus) => void;
  setPostStatus: (jobId: string, status: PostStatus) => void;
  setBoost: (jobId: string, b: Boost) => void;
  setHrPlan: (p: HrPlan) => void;
  useZalo: (n: number) => void;
  setPlus: (p: PlusState) => void;
  confirmShift: (candidateId: string, date: string, v?: boolean) => void;
  setDay1: (step: string, v: boolean) => void;
};

const initial = (): State => {
  const now = Date.now();
  return {
    config: DEFAULT_CONFIG,
    clock: { real: now, sim: now },
    auth: null,
    logins: 0,
    profile: null,
    scanned: false,
    apps: SEED_CANDIDATES.map((c) => ({
      id: `a-${c.id}`,
      jobId: c.jobId,
      candidateId: c.id,
      appliedAt: now - c.hoursAgo * 36e5,
      status: c.status,
      viewedAt: c.status !== "sent" ? now - (c.hoursAgo - 0.5) * 36e5 : undefined,
      decidedAt: c.status === "approved" || c.status === "rejected" ? now - (c.hoursAgo - 2) * 36e5 : undefined,
      rejectReason: c.status === "rejected" ? "skills" : undefined,
      startDate: c.status === "approved" ? START_DATE : undefined,
      interview: c.status === "approved" ? { slot: INTERVIEW_SLOTS[0], mode: "onsite" as const } : undefined,
    })),
    seedSafety: Object.fromEntries(SEED_CANDIDATES.map((c) => [c.id, !!c.safetyDone])),
    safetyDone: false,
    withdrawals: [],
    saved: [],
    company: DEMO_COMPANY,
    customJobs: SEED_COMPANY_JOBS,
    posts: seedPosts(now),
    hrPlan: "basic",
    zaloUsed: 0,
    plus: { status: "none" },
    shifts: seedShifts(),
    day1: {},
  };
};

export const simNow = (clock: State["clock"], speed: number) => clock.sim + (Date.now() - clock.real) * speed;

export const useApp = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      setConfig: (c) => set((s) => ({ config: { ...s.config, ...c } })),
      setSpeed: (speed) =>
        set((s) => ({ clock: { real: Date.now(), sim: simNow(s.clock, s.config.speed) }, config: { ...s.config, speed } })),
      advance: (hours) =>
        set((s) => ({ clock: { real: Date.now(), sim: simNow(s.clock, s.config.speed) + hours * 36e5 } })),
      login: (method, name) => set((s) => ({ auth: { method, name }, logins: s.logins + 1 })),
      logout: () => set({ auth: null }),
      setProfile: (profile) => set({ profile }),
      setScanned: (scanned) => set({ scanned }),
      apply: (jobId, opts) => {
        const existing = get().apps.find((a) => a.candidateId === "me" && a.jobId === jobId && !isClosed(a, get()));
        if (existing) return existing.id;
        if (postStatusOf(jobId, get().posts) !== "open") return null; // tin vừa dừng / đóng (L6-R11.a)
        const id = `a-me-${jobId}-${Date.now()}`;
        const at = simNow(get().clock, get().config.speed);
        set((s) => ({ apps: [{ id, jobId, candidateId: "me", appliedAt: at, status: "sent", flagged: opts?.flagged, answers: opts?.answers }, ...s.apps] }));
        return id;
      },
      markViewed: (appId) =>
        set((s) => ({
          apps: s.apps.map((a) =>
            a.id === appId && a.status === "sent" && !isExpired(a, s) ? { ...a, status: "viewed", viewedAt: simNow(s.clock, s.config.speed) } : a,
          ),
        })),
      decide: (appId, status, extra) =>
        set((s) => ({
          apps: s.apps.map((a) =>
            a.id === appId && !isExpired(a, s)
              ? { ...a, status, decidedAt: simNow(s.clock, s.config.speed), rejectReason: extra?.reason, startDate: extra?.startDate, interview: extra?.interview }
              : a,
          ),
        })),
      completeSafety: () => set({ safetyDone: true }),
      withdraw: (amount, fee) =>
        set((s) => ({ withdrawals: [{ id: `w${Date.now()}`, amount, fee, at: simNow(s.clock, s.config.speed) }, ...s.withdrawals] })),
      decideMany: (appIds, interview) => appIds.forEach((id) => get().decide(id, "approved", { interview })),
      toggleSave: (jobId) => set((s) => ({ saved: s.saved.includes(jobId) ? s.saved.filter((x) => x !== jobId) : [...s.saved, jobId] })),
      sendOffer: (appId) =>
        set((s) => ({ apps: s.apps.map((a) => (a.id === appId && a.status === "approved" && !a.offerAt ? { ...a, offerAt: simNow(s.clock, s.config.speed), startDate: a.startDate ?? START_DATE } : a)) })),
      acceptOffer: (appId) =>
        set((s) => ({ apps: s.apps.map((a) => (a.id === appId && appState(a, a.status, simNow(s.clock, s.config.speed)) === "offer" ? { ...a, accepted: true } : a)) })),
      declineOffer: (appId) =>
        set((s) => ({ apps: s.apps.map((a) => (a.id === appId && a.offerAt && !a.accepted ? { ...a, declined: true } : a)) })),
      restoreApps: (ids, before) =>
        set((s) => ({ apps: s.apps.flatMap((a) => (ids.includes(a.id) ? before.filter((b) => b.id === a.id) : [a])) })),
      reset: () => set({ ...initial(), config: get().config }),
      setCompany: (company) => set({ company }),
      saveJob: (job, status) =>
        set((s) => {
          const now = simNow(s.clock, s.config.speed);
          const exists = s.customJobs.some((j) => j.id === job.id);
          const prev = s.posts[job.id];
          return {
            customJobs: exists ? s.customJobs.map((j) => (j.id === job.id ? job : j)) : [...s.customJobs, job],
            posts: { ...s.posts, [job.id]: { jobId: job.id, createdAt: prev?.createdAt ?? now, boost: prev?.boost, status, submittedAt: status === "review" ? now : prev?.submittedAt } },
          };
        }),
      setPostStatus: (jobId, status) =>
        set((s) => ({ posts: { ...s.posts, [jobId]: { ...(s.posts[jobId] ?? { jobId, createdAt: simNow(s.clock, s.config.speed) }), status } } })),
      setBoost: (jobId, b) =>
        set((s) => {
          const p = s.posts[jobId];
          return p ? { posts: { ...s.posts, [jobId]: { ...p, boost: { ...p.boost, ...b } } } } : {};
        }),
      setHrPlan: (hrPlan) => set({ hrPlan }),
      useZalo: (n) => set((s) => ({ zaloUsed: s.zaloUsed + n })),
      setPlus: (plus) => set({ plus }),
      confirmShift: (candidateId, date, v = true) =>
        set((s) => ({ shifts: { ...s.shifts, [candidateId]: (s.shifts[candidateId] ?? []).map((x) => (x.date === date ? { ...x, confirmed: v } : x)) } })),
      setDay1: (step, v) => set((s) => ({ day1: { ...s.day1, [step]: v } })),
    }),
    {
      name: "viecnhanh-demo-v2",
      skipHydration: true,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        const merged = { ...current, ...p, config: { ...DEFAULT_CONFIG, ...p.config } };
        // Bản lưu trước 2026-12-24: trọng số 4 mục, HR tiếng Anh
        if (!("visa" in merged.config.weights)) merged.config.weights = DEFAULT_WEIGHTS;
        if (merged.config.hrLang !== "vi") merged.config.hrLang = "ja";
        // Bản lưu cũ (trước 2026-12-21) chưa có các trường màn mới → lấy mặc định
        for (const k of ["company", "customJobs", "posts", "hrPlan", "zaloUsed", "plus", "shifts", "day1"] as const) if (!(k in p)) (merged as Record<string, unknown>)[k] = current[k];
        // ?demo=<kịch bản> trên URL (Flow viewer mở từng trạng thái) → dựng lại dữ liệu đúng kịch bản, giữ ngôn ngữ / giao diện đã chọn.
        const demo = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("demo") : null;
        return demo && demo in SCENARIOS ? { ...merged, ...scenario(demo as ScenarioId, merged.config) } : merged;
      },
    },
  ),
);

/** Đọc 1 tham số trên URL sau khi mount (Flow viewer mở thẳng 1 sheet / bước: ?sheet= · ?mode=). Không dùng lúc render để tránh lệch SSR. */
export const urlParam = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));

// --- kịch bản demo (?demo=…) -------------------------------------------------

/** Mỗi kịch bản = 1 trạng thái dữ liệu cố định để Flow viewer / người review mở thẳng bằng URL, không phải bấm lại cả luồng. */
export const SCENARIOS = {
  guest: "Khách chưa đăng nhập",
  new: "Vừa đăng nhập, chưa có hồ sơ",
  scanned: "Đã quét thẻ cư trú, đang trả lời 3 câu",
  profile: "Có hồ sơ, chưa ứng tuyển",
  sent: "Đã gửi hồ sơ · chờ HR (còn ~23h)",
  viewed: "HR đang xem hồ sơ",
  due: "Sắp hết hạn 24h (còn < 4h)",
  approved: "HR duyệt · mời phỏng vấn",
  offer: "Nhà máy muốn nhận · còn ~46h để trả lời",
  accepted: "Đã nhận việc",
  rejected: "HR từ chối",
  expired: "Quá 24h HR chưa trả lời",
  // Màn mới sau brainstorm 2026-12-20
  "hr-new": "HR chưa đăng ký công ty",
  "hr-pending": "Công ty đang xác minh",
  "hr-needs-info": "Công ty cần bổ sung",
  "hr-fast": "HR dùng gói Tuyển nhanh, đã đẩy tin",
  "hr-empty": "Công ty chưa có tin nào",
  "shift-ok": "Đã nhận việc, ca đầu đã được xác nhận",
  "plus-gifted": "Đã nhận việc, được nhà máy tặng Plus",
  "plus-trial": "Đang dùng thử Plus",
} as const;
export type ScenarioId = keyof typeof SCENARIOS;

function scenario(id: ScenarioId, config: Config): State {
  const base = { ...initial(), config };
  const now = base.clock.sim;
  if (id === "guest") return base;
  if (id === "hr-new") return { ...base, company: null, posts: {}, customJobs: [] };
  if (id === "hr-pending") return { ...base, company: { ...base.company!, status: "pending", submittedAt: now - 60e3 } };
  if (id === "hr-needs-info") return { ...base, company: { ...base.company!, status: "needs_info", needsInfo: "address" } };
  if (id === "hr-empty") return { ...base, posts: {}, customJobs: [] };
  if (id === "hr-fast") {
    const p = base.posts[KEY_JOB_ID];
    return { ...base, hrPlan: "fast", zaloUsed: 120, posts: { ...base.posts, [KEY_JOB_ID]: { ...p, boost: { sponsored: true, urgent: true, giftPlus: true, zaloSent: 120, until: now + 7 * 864e5 } } } };
  }
  const auth: Auth = { method: "zalo", name: DEMO_PROFILE.name };
  if (id === "new") return { ...base, auth, logins: 1 };
  if (id === "scanned") return { ...base, auth, logins: 1, scanned: true };
  const withProfile: State = { ...base, auth, logins: 2, profile: DEMO_PROFILE, scanned: true };
  if (id === "profile") return withProfile;
  const h = (n: number) => now - n * 36e5;
  const mine = (patch: Partial<Application>): Application => ({
    id: `a-me-${patch.jobId ?? KEY_JOB_ID}-demo`, jobId: KEY_JOB_ID, candidateId: "me", appliedAt: h(1), status: "sent", ...patch,
  });
  if (id === "shift-ok" || id === "plus-gifted") {
    const app = mine({ appliedAt: h(30), status: "approved", viewedAt: h(29), decidedAt: h(28), interview: { slot: INTERVIEW_SLOTS[0], mode: "onsite" }, offerAt: h(26), startDate: START_DATE, accepted: true });
    return {
      ...withProfile, apps: [app, ...base.apps], safetyDone: true,
      shifts: { ...base.shifts, me: base.shifts.me.map((x, i) => ({ ...x, confirmed: i < 2 })) },
      plus: id === "plus-gifted" ? { status: "gifted", by: "Mikawa Precision", until: now + 90 * 864e5 } : base.plus,
    };
  }
  if (id === "plus-trial") return { ...withProfile, plus: { status: "trial", until: now + 30 * 864e5 } };
  const one: Record<Exclude<ScenarioId, "guest" | "new" | "scanned" | "profile" | "hr-new" | "hr-pending" | "hr-needs-info" | "hr-fast" | "hr-empty" | "shift-ok" | "plus-gifted" | "plus-trial">, Application[]> = {
    sent: [mine({})],
    viewed: [mine({ appliedAt: h(3), status: "viewed", viewedAt: h(2) })],
    due: [mine({ appliedAt: h(config.deadlineH - 2), status: "viewed", viewedAt: h(config.deadlineH - 4) })],
    approved: [mine({ appliedAt: h(6), status: "approved", viewedAt: h(5), decidedAt: h(4), interview: { slot: INTERVIEW_SLOTS[0], mode: "onsite" } })],
    offer: [
      mine({ jobId: "okazaki-nc", appliedAt: h(52), status: "approved", viewedAt: h(51), decidedAt: h(50), interview: { slot: INTERVIEW_SLOTS[0], mode: "onsite" }, offerAt: h(2), startDate: START_DATE }),
      mine({ appliedAt: h(3), status: "viewed", viewedAt: h(2) }),
    ],
    accepted: [mine({ appliedAt: h(30), status: "approved", viewedAt: h(29), decidedAt: h(28), interview: { slot: INTERVIEW_SLOTS[0], mode: "onsite" }, offerAt: h(26), startDate: START_DATE, accepted: true })],
    rejected: [mine({ jobId: "kariya-mill", appliedAt: h(8), status: "rejected", flagged: true, viewedAt: h(7), decidedAt: h(6), rejectReason: "skills" })],
    expired: [mine({ appliedAt: h(config.deadlineH + 1), status: "sent" })],
  };
  return { ...withProfile, apps: [...one[id], ...base.apps], safetyDone: false };
}

// --- derived helpers -------------------------------------------------------

type ClockState = Pick<State, "clock" | "config">;

export const deadlineOf = (a: Application, s: ClockState) => a.appliedAt + s.config.deadlineH * 36e5;
export const isExpired = (a: Application, s: ClockState, now = simNow(s.clock, s.config.speed)) =>
  (a.status === "sent" || a.status === "viewed") && now > deadlineOf(a, s);
export const isClosed = (a: Application, s: ClockState) => a.status === "approved" || a.status === "rejected" || isExpired(a, s);

export type DisplayStatus = AppStatus | "expired";
export const displayStatus = (a: Application, s: ClockState, now?: number): DisplayStatus =>
  isExpired(a, s, now) ? "expired" : a.status;

export function profileOf(candidateId: string, me: Profile | null): Profile | null {
  if (candidateId === "me") return me;
  return SEED_CANDIDATES.find((c) => c.id === candidateId)?.profile ?? null;
}

export function matchOf(a: Application, me: Profile | null, w: Weights, now?: number) {
  const p = profileOf(a.candidateId, me);
  const job = findJob(a.jobId, useApp.getState().customJobs); // cả tin HR tự tạo (H03)
  if (!p || !job) return null;
  return scoreMatch(p, job, w, now);
}

// --- hooks -----------------------------------------------------------------

/** Danh sách việc người lao động được thấy: tin gốc + tin HR đã duyệt, bỏ tin nháp / chờ duyệt / tạm dừng / đã đóng. */
export function useJobs() {
  const custom = useApp((s) => s.customJobs);
  const posts = useApp((s) => s.posts);
  return useMemo(() => publicJobs(custom, posts), [custom, posts]);
}

/** Tự duyệt tin đang chờ khi hết thời gian giả lập, dù HR đã rời màn chờ duyệt. Gắn ở layout của cả 2 vai. */
export function useAutoReview() {
  useEffect(() => {
    const id = setInterval(() => {
      const s = useApp.getState();
      if (!useApp.persist.hasHydrated()) return;
      const now = simNow(s.clock, s.config.speed);
      for (const p of Object.values(s.posts)) if (p.status === "review" && now - (p.submittedAt ?? 0) >= REVIEW_MS) s.setPostStatus(p.jobId, "open");
    }, 1000);
    return () => clearInterval(id);
  }, []);
}

/** Rehydrate once on the client and keep tabs in sync (worker tab ↔ HR tab). */
/** Who is looking: the worker's profile, or the guest profile while browsing logged out. */
export function useViewer() {
  const profile = useApp((s) => s.profile);
  const auth = useApp((s) => s.auth);
  return { p: profile ?? GUEST_PROFILE, guest: !auth || !profile };
}

const NEXT_KEY = "kintra-next";
/** Remember where to return after login (e.g. the job the guest wanted to apply to). */
export function loginThenReturn(path: string) {
  try { sessionStorage.setItem(NEXT_KEY, path); } catch {}
  return "/worker/login";
}
export function takeNext(fallback: string) {
  try { const n = sessionStorage.getItem(NEXT_KEY); sessionStorage.removeItem(NEXT_KEY); if (n && n.startsWith("/worker/")) return n; } catch {}
  return fallback;
}

export function useHydrated() {
  // persist API is absent during SSR, so start false and settle on the client.
  const [ok, setOk] = useState(() => typeof window !== "undefined" && !!useApp.persist?.hasHydrated());
  useEffect(() => {
    if (!useApp.persist.hasHydrated()) useApp.persist.rehydrate();
    const unsub = useApp.persist.onFinishHydration(() => setOk(true));
    if (useApp.persist.hasHydrated()) setOk(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === useApp.persist.getOptions().name) useApp.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return ok;
}

/** Simulated "now" that re-renders on a timer. */
export function useNow(intervalMs = 1000) {
  const clock = useApp((s) => s.clock);
  const speed = useApp((s) => s.config.speed);
  const [now, setNow] = useState(() => simNow(clock, speed));
  useEffect(() => {
    setNow(simNow(clock, speed));
    const id = setInterval(() => setNow(simNow(clock, speed)), speed > 1 ? Math.min(intervalMs, 250) : intervalMs);
    return () => clearInterval(id);
  }, [clock, speed, intervalMs]);
  return now;
}

export function fmtLeft(ms: number) {
  if (ms <= 0) return "00:00:00";
  const t = Math.floor(ms / 1000);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}
