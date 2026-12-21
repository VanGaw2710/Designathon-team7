/**
 * Tab Research (D4 ô thứ 4, chốt 2026-11-26) — hằng số + hàm thuần dùng chung server / client / store.
 * KHÔNG import `fs` / alias `@/` ở đây: store (`src/lib/store/research.ts`, Node chạy thẳng cho CLI / MCP) import file này bằng đường dẫn tương đối.
 * Schema mục: `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md` (chuyển nguyên từ kho aid-ideation-workflow).
 */

export const RESEARCH_CATEGORIES = ['case', 'report', 'baseline', 'component', 'flow', 'screen'] as const;
export type ResearchCategory = (typeof RESEARCH_CATEGORIES)[number];

/** Nhãn loại mục — thứ tự = thứ tự nhóm ở side panel + Tổng quan */
export const CATEGORY_LABEL: Record<ResearchCategory, string> = {
  case: 'Case đánh giá',
  report: 'Báo cáo',
  baseline: 'Hiện trạng MWG & đối thủ',
  component: 'UI Component',
  flow: 'Flow',
  screen: 'Màn & trạng thái',
};

/** Tiền tố bắt buộc của `title` theo loại (ws_check soát) */
export const TITLE_PREFIX: Record<ResearchCategory, string> = {
  component: 'UI Refs:',
  flow: 'Flow Refs:',
  screen: 'Screen Refs:',
  baseline: 'Hiện trạng:',
  case: 'Case:',
  report: 'Báo cáo:',
};

export const PLATFORM_LABEL: Record<string, string> = {
  ios: 'iOS',
  web: 'Web',
  cg: 'Design System',
  tgdd: 'TGDĐ',
  dmx: 'ĐMX',
  tz: 'TopZone',
  cps: 'CellphoneS',
  fpt: 'FPT Shop',
  ir: 'Web IR',
};
export const PLATFORMS = Object.keys(PLATFORM_LABEL);
/** Ảnh nguồn này phải tải về kho `modules/design-system/ds-dmx/assets/store` — link Mobbin hết hạn ~4 tuần (410), web MWG / đối thủ / trang IR doanh nghiệp là ảnh tự chụp */
export const LOCAL_ONLY_PLATFORMS = ['ios', 'web', 'tgdd', 'dmx', 'tz', 'cps', 'fpt', 'ir'];

export const VERDICTS = ['Nên học', 'Học có chọn lọc', 'Tránh', 'Hiện trạng'] as const;
export const REC_GROUPS = ['Làm ngay', 'Cân nhắc', 'Cần ngành hàng / CTBH duyệt'] as const;
export const SEVERITY = ['không phải lỗi', 'thẩm mỹ', 'nhỏ', 'lớn', 'thảm hoạ'] as const;

/* ---------- schema (giữ nguyên kho cũ) ---------- */
export type ResearchItem = {
  app: string;
  platform: string;
  /** `/assets/<hash>-<cỡ>.webp` (kho ảnh) · URL https chỉ cho `cg` (component.gallery hotlink) */
  image: string;
  url: string;
  /** Mục case: R1, R2… — mọi chỗ khác trỏ ảnh bằng id này */
  id?: string;
  /** Vị trí trong flow (section `layout: flow`) */
  step?: number;
  alt?: string;
  sourceImage?: string;
};
export type ResearchSection = { name: string; layout?: 'grid' | 'flow'; items: ResearchItem[] };

type Line = { text: string; src?: string };
export type ResearchReport = {
  /** Cho phép <b> / <code> (skill tự viết) */
  tldr?: string;
  purpose?: { intro?: string; items: Line[] };
  differences?: { note?: string; rows: { name: string; use: string; src?: string }[] };
  states?: { note?: string; rows: { name: string; desc: string; src?: string }[] };
  naming?: { headline?: string; bars: { name: string; count: number }[]; camps?: { name: string; ds: string }[]; advice?: string };
  bestPractices?: { group: string; items: Line[] }[];
  note?: string;
};

/** Ảnh trong section flow: khớp tiền tố tên section (bỏ đuôi "(N bước)") + số bước */
export type StepRef = { section: string; step?: number; steps?: number[] };
export type ReviewItem = { text: string; refs?: StepRef[]; linkLabel?: string; linkUrl?: string };
export type ResearchReview = {
  tldr?: string;
  goal?: { intro?: string; rows: { flow: string; entry: string; exit: string; note: string }[] };
  camps?: { items: { name: string; apps: string; desc: string; tradeoff: string }[] };
  states?: { rows: { state: string; desc: string; refs?: StepRef[] }[] };
  good?: { items: ReviewItem[] };
  avoid?: { items: ReviewItem[] };
  ideas?: { items: (string | { text: string })[] };
  note?: string;
};

export type ResearchBrief = { problem: string; platforms?: string[]; users?: string; constraints?: string[]; baseline?: string[] };
export type EvalPoint = { text: string; rule: string; severity?: number };
export type ResearchEvaluation = {
  tldr?: string;
  recommendations?: { text: string; group?: string; platforms?: string[]; rules?: string[]; refs?: string[]; tradeoff?: string }[];
  refs?: { ref: string; verdict?: string; summary?: string; pros?: EvalPoint[]; cons?: EvalPoint[] }[];
  matrix?: { columns: string[]; rows: { ref: string; cells?: Record<string, string> }[]; note?: string };
  rulesUsed?: Record<string, { name: string; url?: string }>;
  note?: string;
};

export type ResearchEntry = {
  slug: string;
  date: string;
  category: ResearchCategory;
  tags: string[];
  title: string;
  subtitle?: string;
  sections: ResearchSection[];
  report?: ResearchReport;
  review?: ResearchReview;
  brief?: ResearchBrief;
  evaluation?: ResearchEvaluation;
  sources?: { label: string; url: string; note?: string }[];
  /** Chỉ loại `report` (2026-12-20): tên file markdown cạnh JSON trong `items/` — thân báo cáo thuần chữ + bảng, `sections` để `[]` */
  doc?: string;
};

export type ResearchSummary = Pick<ResearchEntry, 'slug' | 'date' | 'category' | 'tags' | 'title' | 'subtitle'> & {
  itemCount: number;
  thumbnail?: string;
  platforms: string[];
  apps: string[];
  reviewed: boolean;
};

/* ---------- hàm thuần ---------- */

export function summarize(e: ResearchEntry): ResearchSummary {
  const items = e.sections.flatMap((s) => s.items);
  return {
    slug: e.slug,
    date: e.date,
    category: e.category,
    tags: e.tags,
    title: e.title,
    subtitle: e.subtitle,
    itemCount: items.length,
    thumbnail: items[0]?.image,
    platforms: [...new Set(items.map((i) => i.platform))],
    apps: [...new Set(items.map((i) => i.app).filter(Boolean))],
    reviewed: !!(e.review || e.evaluation),
  };
}

/** Tên hiển thị không kèm tiền tố loại ("Case: Ô sản phẩm" → "Ô sản phẩm") — loại đã có nhãn riêng */
export const shortTitle = (s: Pick<ResearchEntry, 'title' | 'category'>) => {
  const p = TITLE_PREFIX[s.category];
  return p && s.title.startsWith(p) ? s.title.slice(p.length).trim() : s.title;
};

/** "Places — Map (6 bước)" → "Places — Map" (khoá tra ảnh của review) */
export const sectionPrefix = (name: string) => name.replace(/\s*\(\d+(\s*bước)?\)\s*$/, '').trim();

/** Mọi ảnh theo thứ tự trang + bảng tra id (R…) và section|bước → chỉ số (dùng cho chip dẫn chứng + lightbox) */
export function indexItems(sections: ResearchSection[]) {
  const items: ResearchItem[] = [];
  const byId: Record<string, number> = {};
  const byStep: Record<string, number> = {};
  for (const s of sections) {
    const prefix = sectionPrefix(s.name);
    for (const it of s.items) {
      if (it.id) byId[it.id] = items.length;
      if (it.step != null) byStep[`${prefix}|${it.step}`] = items.length;
      items.push(it);
    }
  }
  return { items, byId, byStep };
}

/** Ảnh kho `/assets/<hash>-<cỡ>.webp`: tên file mang cỡ lớn nhất → suy ra srcset (assets-add sinh 480 / 960 / 1440 nhỏ hơn cỡ gốc + cỡ gốc) */
export function assetSrcSet(src: string) {
  const m = /^(\/assets\/[0-9a-f]{16})-(\d+)\.webp$/.exec(src);
  if (!m) return undefined;
  const top = Number(m[2]);
  return [...[480, 960, 1440].filter((w) => w < top), top].map((w) => `${m[1]}-${w}.webp ${w}w`).join(', ');
}

/** Bản nhỏ nhất của ảnh kho (480) cho chip / thumbnail — ảnh ngoài kho giữ nguyên */
export function assetThumb(src: string) {
  const m = /^(\/assets\/[0-9a-f]{16})-(\d+)\.webp$/.exec(src);
  return m && Number(m[2]) > 480 ? `${m[1]}-480.webp` : src;
}

/** Chữ hiện trong link mở nguồn của 1 ảnh */
export function viewLinkLabel(platform: string) {
  if (platform === 'cg') return 'Xem docs gốc';
  if (['tgdd', 'dmx', 'tz', 'cps', 'fpt', 'ir'].includes(platform)) return 'Xem trang gốc';
  return 'Xem trên Mobbin';
}
