// Dữ kiện mà trang việc làm VN / Nhật nào cũng có nhưng tin demo chưa ghi: ga gần nhất, giờ làm, ngày nghỉ, ngày đăng, hạn nộp…
// Số ở đây là MINH HOẠ (công ty giả lập), suy ra ổn định từ id của tin. Tin do HR tự tạo thì không bịa: để null, chỗ hiển thị tự bỏ dòng đó.
import { CITIES, JOBS, jobById, type CityId, type Job } from "./data";
import { SEED_COMPANY_JOBS } from "./hr-state";
import { simNow, useApp, useNow } from "./store";

const STATION: Record<CityId, { vi: string; ja: string }> = {
  nagoya: { vi: "Nagoya", ja: "名古屋駅" }, toyota: { vi: "Toyotashi", ja: "豊田市駅" }, kariya: { vi: "Kariya", ja: "刈谷駅" }, anjo: { vi: "Anjo", ja: "安城駅" },
  okazaki: { vi: "Okazaki", ja: "岡崎駅" }, toyohashi: { vi: "Toyohashi", ja: "豊橋駅" }, chiryu: { vi: "Chiryu", ja: "知立駅" }, komaki: { vi: "Komaki", ja: "小牧駅" },
  ichinomiya: { vi: "Owari-Ichinomiya", ja: "尾張一宮駅" }, kasugai: { vi: "Kasugai", ja: "春日井駅" }, toyokawa: { vi: "Toyokawa", ja: "豊川駅" }, handa: { vi: "Handa", ja: "半田駅" },
  nishio: { vi: "Nishio", ja: "西尾駅" }, inazawa: { vi: "Inazawa", ja: "稲沢駅" }, tokai: { vi: "Otagawa", ja: "太田川駅" }, obu: { vi: "Obu", ja: "大府駅" },
  suzuka: { vi: "Suzukashi", ja: "鈴鹿市駅" }, hamamatsu: { vi: "Hamamatsu", ja: "浜松駅" }, kakamigahara: { vi: "Kakamigahara-Shiyakusho-mae", ja: "各務原市役所前駅" }, ota: { vi: "Ota", ja: "太田駅" },
};
const HOURS = {
  day: ["08:00 - 17:00"],
  rotating: ["08:00 - 17:00", "20:00 - 05:00"],
  night: ["20:00 - 05:00"],
} as const;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const DAY = 864e5;

export type JobFacts = {
  station: { vi: string; ja: string };
  /** Phút đi bộ từ ga. null: tin HR tự tạo, chưa có số. */
  walkMin: number | null;
  /** Các khung giờ, nghỉ trưa 60 phút. null: chưa có. */
  hours: readonly string[] | null;
  /** Số ngày nghỉ cả năm và có nghỉ cố định thứ 7, Chủ nhật không. */
  off: { days: number; weekend: boolean } | null;
  postedDays: number;
  /** Còn mấy ngày nhận hồ sơ. null: tuyển đến khi đủ người. */
  closesInDays: number | null;
};

export function jobFacts(job: Job, now: number, postedAt?: number): JobFacts {
  const seeded = !!jobById(job.id) || SEED_COMPANY_JOBS.some((j) => j.id === job.id);
  const h = hash(job.id);
  const weekend = job.shift === "day" || job.perks.some((x) => x.includes("thứ 7"));
  return {
    station: STATION[job.city],
    walkMin: seeded ? 6 + (h % 15) : null,
    hours: seeded ? HOURS[job.shift] : null,
    off: seeded ? { days: weekend ? 118 + (h % 8) : 105 + (h % 9), weekend } : null,
    postedDays: postedAt ? Math.max(0, Math.floor((now - postedAt) / DAY)) : 1 + (h % 13),
    closesInDays: seeded ? 9 + ((h >>> 4) % 25) : null,
  };
}

/** Dữ kiện của 1 tin, tính theo đồng hồ demo. */
export function useJobFacts(job: Job) {
  useNow(60_000);
  const clock = useApp((s) => s.clock);
  const speed = useApp((s) => s.config.speed);
  const postedAt = useApp((s) => s.posts[job.id]?.createdAt);
  return jobFacts(job, simNow(clock, speed), postedAt);
}

/** Số ngày từ lúc đăng, chỉ để xếp "mới đăng". */
export const postedDaysOf = (job: Job, now: number, postedAt?: number) => jobFacts(job, now, postedAt).postedDays;

export const stationName = (job: Job, lang: "vi" | "ja" | "en") => (lang === "ja" ? STATION[job.city].ja : lang === "en" ? `${STATION[job.city].vi} Sta.` : `ga ${STATION[job.city].vi}`);
/** Việc nổi bật, có nhãn HOT: cứ 5 tin mẫu thì 1 tin (QC 2026-12-24). Tin HR tự tạo không có. */
export const isHot = (job: Job) => JOBS.findIndex((j) => j.id === job.id) % 5 === 0;
export const prefOf = (job: Job) => CITIES[job.city].pref;
