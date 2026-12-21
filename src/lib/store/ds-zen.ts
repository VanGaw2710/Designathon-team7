/**
 * ZEN Kaiz 7 tầng (plan-zen Z2, D3'') — đọc cây `zen-kaiz/` → danh sách component theo tầng. CHỈ ĐỌC. Cùng chuẩn §D với ĐMX
 * (`modules/design-system/README.md`): mỗi thư mục `<tầng>/<tên>/` có `index.ts` · `<Tên>.tsx` · `examples.tsx` · `doc.md`.
 * Khác ĐMX: `doc.md` mang thêm khoá trang docs ZEN (giữ trang `/design-system/zen-kaiz/<slug>` như cũ tới Z8):
 *   slug (trang docs của comp) · trang_docs (comp phụ nằm chung trang khác: IconButton → button) · level · group · order · figma · status · keywords
 *   aid_* — hướng dẫn AID (trước là guide/<slug>.json): aid_type · aid_summary · aid_usage · aid_use_when · aid_dont · aid_keywords · aid_not_props · aid_anatomy
 * Dùng chung: `modules/design-system/scripts/gen-docs-registry.mjs` (sinh registry docs) · `ds-tiers.ts` (máy kiểm) · `ds-guide.ts` (Description trang component).
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter, type Frontmatter } from './frontmatter.ts';
import { abs, ZEN_DIR } from './root.ts';

export type ZenTierId = 'token' | 'foundation' | 'recipe-ui' | 'recipe-structure' | 'snowflake' | 'template';

/** Tầng có trong zen-kaiz (T6 Screen · T7 Flow của Workspace = chính các trang app — plan-zen Z-C). `dir` tương đối gốc repo */
export const ZEN_TIERS: Array<{ id: ZenTierId; no: string; title: string; dir: string; alias: string }> = [
  { id: 'token', no: 'T1', title: 'Token', dir: `${ZEN_DIR}/tokens`, alias: '@zen/tokens' },
  { id: 'foundation', no: 'T2', title: 'Foundation', dir: `${ZEN_DIR}/foundation`, alias: '@zen/foundation' },
  { id: 'recipe-ui', no: 'T3', title: 'Recipe UI', dir: `${ZEN_DIR}/recipes/ui`, alias: '@zen/recipes/ui' },
  { id: 'recipe-structure', no: 'T3', title: 'Recipe Structure', dir: `${ZEN_DIR}/recipes/structure`, alias: '@zen/recipes/structure' },
  { id: 'snowflake', no: 'T4', title: 'Snowflake', dir: `${ZEN_DIR}/snowflake`, alias: '@zen/snowflake' },
  { id: 'template', no: 'T5', title: 'Template', dir: `${ZEN_DIR}/templates`, alias: '@zen/templates' },
];

export const ZEN_COMPONENT_TIERS: ZenTierId[] = ['foundation', 'recipe-ui', 'recipe-structure', 'snowflake', 'template'];

export type ZenComponent = {
  /** Đường trong zen-kaiz: `foundation/button` · `recipes/ui/search-bar` */
  slug: string;
  tier: ZenTierId;
  context?: string;
  /** Thư mục component, tương đối gốc repo */
  dir: string;
  name: string;
  /** Slug trang docs `/design-system/zen-kaiz/<docsSlug>` — rỗng = comp phụ / chưa có trang */
  docsSlug: string;
  /** Alias import thư mục: `@zen/foundation/button` */
  importPath: string;
  hasDoc: boolean;
  hasExamples: boolean;
  data: Frontmatter;
  body: string;
  error?: string;
};

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const dirs = async (rel: string) =>
  (await readdir(abs(rel), { withFileTypes: true }).catch(() => []))
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'vi'));

async function readComponent(tier: ZenTierId, dir: string, context?: string): Promise<ZenComponent> {
  const docFile = `${dir}/doc.md`;
  const slug = path.posix.relative(ZEN_DIR, dir);
  const base: ZenComponent = {
    slug,
    tier,
    context,
    dir,
    name: path.posix.basename(dir),
    docsSlug: '',
    importPath: `@zen/${slug}`,
    hasDoc: existsSync(abs(docFile)),
    hasExamples: existsSync(abs(dir, 'examples.tsx')),
    data: {},
    body: '',
  };
  if (!base.hasDoc) return base;
  try {
    const { data, body } = parseFrontmatter(await readFile(abs(docFile), 'utf8'), docFile);
    return { ...base, data, body, name: str(data.ten) || base.name, docsSlug: str(data.slug) };
  } catch (e) {
    return { ...base, error: (e as Error).message };
  }
}

/** Mọi component ZEN theo thứ tự tầng → (context) → tên thư mục */
export async function getZenComponents(): Promise<ZenComponent[]> {
  const out: ZenComponent[] = [];
  for (const tier of ZEN_COMPONENT_TIERS) {
    const root = ZEN_TIERS.find((t) => t.id === tier)!.dir;
    if (tier === 'snowflake') {
      for (const ctx of await dirs(root)) for (const name of await dirs(`${root}/${ctx}`)) out.push(await readComponent(tier, `${root}/${ctx}/${name}`, ctx));
    } else for (const name of await dirs(root)) out.push(await readComponent(tier, `${root}/${name}`));
  }
  return out;
}
