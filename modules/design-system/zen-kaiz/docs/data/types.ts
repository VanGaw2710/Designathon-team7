export type DocKind = 'start' | 'foundation' | 'component';

export type DocSection = {
  /** Tên export trong src/examples/{slug}.tsx */
  id: string;
  title: string;
  ruleHtml: string;
  code: string;
};

export type DocEntry = {
  kind: DocKind;
  slug: string;
  name: string;
  group: string;
  level: string;
  /** Tầng 7 tầng (plan-zen Z8) — chỉ trang component: foundation · recipe-ui · recipe-structure · template. Trang Bắt đầu / Foundation docs = '' */
  tier: string;
  /** Chỉ Snowflake: tên thư mục context (plan-dmx-docs D1 — DocEntry dùng chung cho ĐMX) */
  context?: string;
  /** File nguồn của trang, tương đối gốc repo (doc.md của component · .md trang Bắt đầu / Foundation) — llms.txt chỉ tới đây */
  docPath: string;
  order: number;
  figma: string;
  status: string;
  description: string;
  keywords: string;
  /** Khối thông báo + link ngoài ngay dưới tiêu đề (frontmatter notice / noticeHref / noticeLabel) */
  notice: { title: string; badge: string; text: string; href: string; label: string } | null;
  hasExamples: boolean;
  overviewHtml: string;
  /** Mục "## Do / Don't" của rule .md — dựng thành khối Do/Don't cuối trang */
  doDont: Array<{ do: boolean; html: string }>;
  helpers: string;
  sections: DocSection[];
};

export type NavEntry = Pick<DocEntry, 'slug' | 'name' | 'kind' | 'group' | 'level' | 'tier' | 'hasExamples' | 'status' | 'description' | 'keywords'> & {
  sections: Array<{ id: string; title: string }>;
};
