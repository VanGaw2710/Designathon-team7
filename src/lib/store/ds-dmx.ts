/**
 * DS ĐMX 7 tầng (plan-modules P7) — đọc cây `ds-dmx/` → danh sách component theo tầng. CHỈ ĐỌC.
 * Mỗi thư mục component có `doc.md` (frontmatter: modules/design-system/README.md §D). Thư mục không có `doc.md` vẫn liệt kê
 * (tên = tên thư mục) để mục lục không giấu lỗi — máy kiểm (ds-tiers.ts) báo thiếu.
 * Dùng chung: tab DS › ĐMX (mục lục) · trang docs + `llms.txt` · `ds-tiers.ts` · `modules/design-system/scripts/gen-ds-registry.mjs`.
 * Lên live: route đọc đĩa lúc chạy → next.config.ts khai outputFileTracingIncludes `ds-dmx/**\/doc.md`.
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter, type Frontmatter } from './frontmatter.ts';
import { abs, DS_DMX_DIR, SCREENS_DIR } from './root.ts';

export type DmxTierId = 'token' | 'foundation' | 'recipe-ui' | 'recipe-structure' | 'snowflake' | 'template' | 'screen' | 'flow';

/** 7 tầng (Recipe tách 2 nhánh) — thứ tự = thứ tự import được phép (dưới → trên). `dir` tương đối gốc repo */
export const DMX_TIERS: Array<{ id: DmxTierId; no: string; title: string; dir: string }> = [
  { id: 'token', no: 'T1', title: 'Token', dir: `${DS_DMX_DIR}/tokens` },
  { id: 'foundation', no: 'T2', title: 'Foundation', dir: `${DS_DMX_DIR}/foundation` },
  { id: 'recipe-ui', no: 'T3', title: 'Recipe UI', dir: `${DS_DMX_DIR}/recipes/ui` },
  { id: 'recipe-structure', no: 'T3', title: 'Recipe Structure', dir: `${DS_DMX_DIR}/recipes/structure` },
  { id: 'snowflake', no: 'T4', title: 'Snowflake', dir: `${DS_DMX_DIR}/snowflake` },
  { id: 'template', no: 'T5', title: 'Template', dir: `${DS_DMX_DIR}/templates` },
  { id: 'screen', no: 'T6', title: 'Screen', dir: SCREENS_DIR },
  { id: 'flow', no: 'T7', title: 'Flow', dir: 'modules/prototype/flows' },
];

/** Tầng có thư mục component trong ds-dmx (Token là 1 trang · Screen / Flow ở module prototype) */
export const COMPONENT_TIERS: DmxTierId[] = ['foundation', 'recipe-ui', 'recipe-structure', 'snowflake', 'template'];

export const DOC_REQUIRED = ['ten', 'tang', 'vai_tro', 'muc'] as const;

export type DmxComponent = {
  /** Đường trong tầng, dấu `/`: `foundation/button` · `snowflake/cart/cart-line-item` — cũng là URL `/design-system/ds-dmx/<slug>` */
  slug: string;
  tier: DmxTierId;
  /** Chỉ snowflake: tên thư mục context */
  context?: string;
  /** Thư mục component, tương đối gốc repo */
  dir: string;
  name: string;
  role: string;
  /** nhap · chot */
  status: string;
  hasDoc: boolean;
  hasExamples: boolean;
  data: Frontmatter;
  /** Phần thân doc.md (markdown) */
  body: string;
  /** Lỗi đọc doc.md (cú pháp frontmatter) */
  error?: string;
};

/** Thư mục tầng trong ds-dmx → đường slug (`recipes/ui` cho recipe-ui) */
export const tierSlugBase = (tier: DmxTierId) => path.posix.relative(DS_DMX_DIR, DMX_TIERS.find((t) => t.id === tier)!.dir);

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const dirs = async (rel: string) =>
  (await readdir(abs(rel), { withFileTypes: true }).catch(() => []))
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'vi'));

async function readComponent(tier: DmxTierId, dir: string, context?: string): Promise<DmxComponent> {
  const docFile = `${dir}/doc.md`;
  const base: DmxComponent = {
    slug: path.posix.relative(DS_DMX_DIR, dir),
    tier,
    context,
    dir,
    name: path.posix.basename(dir),
    role: '',
    status: '',
    hasDoc: existsSync(abs(docFile)),
    hasExamples: existsSync(abs(dir, 'examples.tsx')),
    data: {},
    body: '',
  };
  if (!base.hasDoc) return base;
  try {
    const { data, body } = parseFrontmatter(await readFile(abs(docFile), 'utf8'), docFile);
    return { ...base, data, body, name: str(data.ten) || base.name, role: str(data.vai_tro), status: str(data.muc) };
  } catch (e) {
    return { ...base, error: (e as Error).message };
  }
}

/** Mọi component trong 5 tầng có thư mục, theo thứ tự tầng → (context) → tên */
export async function getDmxComponents(): Promise<DmxComponent[]> {
  const out: DmxComponent[] = [];
  for (const tier of COMPONENT_TIERS) {
    const root = DMX_TIERS.find((t) => t.id === tier)!.dir;
    if (tier === 'snowflake') {
      for (const ctx of await dirs(root)) for (const name of await dirs(`${root}/${ctx}`)) out.push(await readComponent(tier, `${root}/${ctx}/${name}`, ctx));
    } else for (const name of await dirs(root)) out.push(await readComponent(tier, `${root}/${name}`));
  }
  return out;
}

/* ---------- Bảng example (modules/design-system/scripts/gen-ds-registry.mjs sinh, ds-tiers.ts soát lệch) ---------- */
const ALIAS: Record<string, string> = { foundation: '@dmx/foundation', 'recipes/ui': '@dmx/recipes/ui', 'recipes/structure': '@dmx/recipes/structure', snowflake: '@dmx/snowflake', templates: '@dmx/templates' };

/** Đường import 1 component: `recipes/ui/logo` → `@dmx/recipes/ui/logo` */
export const dmxImportPath = (slug: string) => {
  const base = Object.keys(ALIAS).find((k) => slug.startsWith(`${k}/`))!;
  return `${ALIAS[base]}${slug.slice(base.length)}`;
};

/** Nội dung `docs/examples.generated.ts` — `import()` ở client (DmxPreview) → mỗi example 1 chunk (bẫy import() ở server không tách chunk) */
export function renderExamplesRegistry(list: DmxComponent[]): string {
  const lines = list
    .filter((c) => c.hasExamples)
    .map((c) => `  '${c.slug}': () => import('${dmxImportPath(c.slug)}/examples'),`);
  return [
    '// FILE SINH bởi modules/design-system/scripts/gen-ds-registry.mjs từ ds-dmx/**/examples.tsx — KHÔNG SỬA TAY',
    'export const loaders: Record<string, () => Promise<Record<string, unknown>>> = {',
    ...lines,
    '};',
    '',
  ].join('\n');
}
