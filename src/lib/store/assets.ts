/**
 * Kho ảnh của repo: <STORE_FILES_DIR>/<hash>-<cỡ>.webp · <hash>.svg + <STORE_DIR>/manifest.json (root.ts · PROPOSAL §4.3).
 * Ghi kho bằng CLI `node modules/design-system/scripts/assets-add.mjs` (đổi WebP cần sharp — chỉ chạy ở máy), store chỉ ĐỌC cho route /assets.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { abs, STORE_DIR, STORE_FILES_DIR } from './root.ts';

/** Thư mục manifest.json của kho */
export const ASSETS_DIR = abs(STORE_DIR);
/** Thư mục file ảnh của kho */
export const ASSETS_FILES_DIR = abs(STORE_FILES_DIR);
const FILES_DIR = ASSETS_FILES_DIR;
const NAME = /^[0-9a-f]{16}(?:-\d+\.webp|\.svg)$/;

export type AssetEntry = {
  kind: 'local' | 'remote';
  src: string;
  widths?: number[];
  w?: number;
  h?: number;
  alt?: string;
  /** Đường dẫn cũ (tính từ `--base` của assets-add) — link cũ /assets/<from> 308 sang `src` */
  from?: string[];
  added: string;
};

let cache: { manifest: Record<string, AssetEntry>; legacy: Map<string, string> } | null = null;

async function load() {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const manifest = JSON.parse(await readFile(path.join(ASSETS_DIR, 'manifest.json'), 'utf8').catch(() => '{}')) as Record<string, AssetEntry>;
  const legacy = new Map<string, string>();
  for (const e of Object.values(manifest)) for (const f of e.from ?? []) legacy.set(f, e.src);
  return (cache = { manifest, legacy });
}

/** File trong kho theo tên `<hash>-<cỡ>.webp` / `<hash>.svg` — tên sai mẫu trả null (chặn ../) */
export async function readAssetFile(name: string): Promise<Buffer | null> {
  if (!NAME.test(name)) return null;
  return readFile(path.join(FILES_DIR, name)).catch(() => null);
}

/** Link mới cho đường dẫn cũ (vd `img/hero.png`) */
export async function legacyAssetSrc(from: string): Promise<string | undefined> {
  return (await load()).legacy.get(from);
}
