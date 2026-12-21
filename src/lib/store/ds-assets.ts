/**
 * Asset cho chế độ Asset của tab Design System (PLAN §5.11 B) — CHỈ ĐỌC:
 *   ZEN Kaiz · Ảnh demo = ZEN_ASSETS_DIR/<thư mục>/<file> (avatars · images · logo) → chép link /zen/…
 *   ZEN Kaiz · Font     = họ font trong token typography (`families` của tokens.generated) → chép biến CSS khai trong @theme của
 *                         ZEN_TOKENS_FILE (`--font-sans: …, "Inter", …`); họ không có biến → chép tên họ
 *   ĐMX · Ảnh           = cây dsAssetsDir('ds-dmx') trừ store/ · shots/ → chép link /ds-assets/ds-dmx/…
 *                         + kho STORE_DIR/manifest.json (root.ts · assets.ts) → chép link /assets/… (nhóm = DS, plan-modules P7)
 * Icon ZEN (1.585 glyph) KHÔNG qua đây — client đọc thẳng src/lib/asset-icons.ts (chỉ chunk trang Asset).
 * Lên live: route đọc đĩa lúc chạy → next.config.ts khai outputFileTracingIncludes cho /design-system/asset.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { tokens } from '../../../modules/design-system/zen-kaiz/docs/data/tokens.generated.ts';
import { ASSETS_DIR, type AssetEntry } from './assets.ts';
import { getLibraries } from './libraries.ts';
import { abs, DS_DEFAULT_ID, dsAssetsDir, ZEN_ASSETS_DIR, ZEN_TOKENS_FILE } from './root.ts';

export type AssetKind = 'icon' | 'anh' | 'font';

/** 1 ô trong lưới Asset — dữ liệu thuần (server → client) */
export type AssetItem = {
  /** Đuôi data-id `…-item-{id}` */
  id: string;
  /** Nhóm (ASSET_GROUPS ở src/lib/ds-nav.ts) */
  group: string;
  kind: AssetKind;
  /** Tên dưới ô */
  name: string;
  /** Chữ chép khi bấm ô */
  copy: string;
  /** Ảnh: link xem trước */
  src?: string;
  /** Font: giá trị font-family để vẽ chữ mẫu */
  font?: string;
  /** Chữ thêm cho tooltip + ô tìm */
  hint?: string;
};

const IMAGE = /\.(?:jpe?g|png|webp|avif|gif|svg)$/i;
const idOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const byName = (a: string, b: string) => a.localeCompare(b, 'vi', { numeric: true });

/** Ảnh trong thư mục assets của 1 DS (quét cả cây) — `skip`: thư mục cấp 1 bỏ qua */
async function folderImages(dir: string, group: string, idPrefix: string, urlPrefix: string, skip: string[] = []): Promise<AssetItem[]> {
  const out: AssetItem[] = [];
  const walk = async (rel: string) => {
    const entries = await readdir(path.join(dir, rel), { withFileTypes: true }).catch(() => []);
    for (const e of entries.sort((a, b) => byName(a.name, b.name))) {
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (!(rel === '' && skip.includes(e.name))) await walk(p);
      } else if (IMAGE.test(e.name)) out.push({ id: `${idPrefix}-${idOf(p)}`, group, kind: 'anh', name: p, copy: `${urlPrefix}/${p}`, src: `${urlPrefix}/${p}`, hint: rel });
    }
  };
  await walk('');
  return out;
}

const zenImages = () => folderImages(abs(ZEN_ASSETS_DIR), 'zen-kaiz', 'zen', '/zen');

/** Ảnh ĐMX theo thư mục (brands · coreflow · media…) → link /ds-assets/ds-dmx/… —
 *  bỏ store/ (kho băm, đọc qua manifest ở projectImages) và shots/ (ảnh chụp màn của Flow viewer, không phải asset DS) */
const dmxImages = () =>
  folderImages(abs(dsAssetsDir(DS_DEFAULT_ID)), DS_DEFAULT_ID, `${DS_DEFAULT_ID}-f`, `/ds-assets/${DS_DEFAULT_ID}`, ['store', 'shots']);

async function zenFonts(): Promise<AssetItem[]> {
  const css = await readFile(abs(ZEN_TOKENS_FILE), 'utf8').catch(() => '');
  const theme = css.match(/@theme(?:\s+static)?\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  /** họ font → biến CSS (`--font-sans: var(--font-inter), "Inter", …` → Inter → --font-sans) */
  const varOf = new Map<string, string>();
  for (const m of theme.matchAll(/(--font-[a-z0-9-]+):\s*([^;]+);/g)) {
    const family = m[2].match(/"([^"]+)"/)?.[1];
    if (family && !varOf.has(family)) varOf.set(family, m[1]);
  }
  const roles = new Map<string, string[]>();
  for (const [role, family] of Object.entries(tokens.families as Record<string, string>)) roles.set(family, [...(roles.get(family) ?? []), role]);
  return [...roles].map(([family, rs]) => {
    const v = varOf.get(family);
    return { id: `font-${idOf(family)}`, group: 'zen-kaiz', kind: 'font', name: family, copy: v ? `var(${v})` : family, font: v ? `var(${v})` : family, hint: rs.join(' · ') };
  });
}

async function projectImages(): Promise<AssetItem[]> {
  const manifest = JSON.parse(await readFile(path.join(ASSETS_DIR, 'manifest.json'), 'utf8').catch(() => '{}')) as Record<string, AssetEntry>;
  return Object.entries(manifest)
    .map(([hash, e]) => {
      // Xem trước = bản nhỏ nhất (webp nhiều cỡ), chép = link mặc định (bản lớn nhất)
      const small = e.widths?.length ? e.src.replace(/-\d+\.webp$/, `-${Math.min(...e.widths)}.webp`) : e.src;
      // Kho băm thuộc DS mặc định; repo tắt ds-dmx (kho chuyển sang zen-kaiz) → nhóm «Dự án», không ghi nhầm ĐMX
      return { id: `ds-dmx-${hash}`, group: DS_DEFAULT_ID === 'ds-dmx' ? 'ds-dmx' : 'du-an', kind: 'anh' as const, name: e.from?.[0] ?? e.alt ?? path.basename(e.src), copy: e.src, src: small, hint: e.alt };
    })
    .sort((a, b) => byName(a.name, b.name));
}

/** Mọi asset trừ icon, theo thứ tự cây (nhóm → loại) */
export async function getDsAssets(): Promise<AssetItem[]> {
  const [images, fonts, dmx, project] = await Promise.all([zenImages(), zenFonts(), dmxImages(), projectImages()]);
  return [...dmx, ...project, ...images, ...fonts];
}

/* ---------- Route /ds-assets/<ds>/<path> (plan-modules P4) — ảnh của 1 DS: dsAssetsDir(ds) ---------- */

export type DsAssetFile = { body: Buffer; mtimeMs: number; size: number };

/**
 * Đọc 1 file ảnh trong `modules/design-system/<ds>/assets/`. `ds` phải có trong libraries.json (hoặc là DS mặc định);
 * chặn thoát thư mục (`..`, đường tuyệt đối). Không có / không hợp lệ → null (route trả 404).
 */
export async function readDsAsset(ds: string, parts: string[]): Promise<DsAssetFile | null> {
  if (!/^[a-z0-9-]+$/.test(ds) || !parts.length) return null;
  const allowed = new Set([DS_DEFAULT_ID, ...(await getLibraries().catch(() => [])).map((l) => l.id)]);
  if (!allowed.has(ds)) return null;
  if (parts.some((p) => !p || p === '.' || p === '..' || p.includes('/') || p.includes('\\') || p.includes('\0'))) return null;
  const base = abs(dsAssetsDir(ds));
  const file = path.join(base, ...parts);
  if (!file.startsWith(base + path.sep)) return null;
  try {
    const st = await stat(file);
    if (!st.isFile()) return null;
    return { body: await readFile(file), mtimeMs: st.mtimeMs, size: st.size };
  } catch {
    return null;
  }
}
