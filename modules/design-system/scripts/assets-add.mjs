#!/usr/bin/env node
/**
 * Kho ảnh của repo (workspace — PROPOSAL §4.3 · back-port từ DMX-AI-UI 2026-11-22).
 *   node modules/design-system/scripts/assets-add.mjs <file|thư mục>… [--base <thư mục>]
 * Mỗi ảnh: băm nội dung (16 hex) → đã có trong manifest thì chỉ in link · chưa có thì ghi vào STORE_FILES_DIR (src/lib/store/root.ts):
 *   - PNG / JPG / WebP → WebP các cỡ 480 / 960 / 1440 nhỏ hơn ảnh gốc + 1 bản đúng cỡ gốc (tối đa 2880 — hero nét trên retina).
 *     KHÔNG phóng to. Link mặc định (`src`) = bản lớn nhất → hiện y như ảnh gốc
 *   - SVG → giữ vector, chép nguyên `<hash>.svg` (đổi sang WebP là mất nét)
 * Ghi STORE_DIR/manifest.json (id = hash). `--base`: ghi đường dẫn gốc (tính từ base) vào `from` →
 * route /assets trả 308 từ link cũ sang link mới (src/app/assets/[...path]/route.ts).
 * Link trong repo KHÔNG ghi domain: /assets/<hash>-<cỡ>.webp
 * Lõi kho: modules/design-system/scripts/lib/asset-store.mjs (dùng chung với img-webp.mjs — plan-modules P5)
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { openStore } from './lib/asset-store.mjs';

const RASTER = /\.(png|jpe?g|webp|gif)$/i;

const args = process.argv.slice(2);
const bi = args.indexOf('--base');
const base = bi >= 0 ? path.resolve(args.splice(bi, 2)[1]) : null;
if (!args.length) {
  console.error('Dùng: node modules/design-system/scripts/assets-add.mjs <file|thư mục>… [--base <thư mục>]');
  process.exit(1);
}

const walk = async (p) =>
  (await stat(p)).isDirectory()
    ? (await Promise.all((await readdir(p)).sort().map((n) => walk(path.join(p, n))))).flat()
    : [p];

const store = await openStore();
for (const file of (await Promise.all(args.map((a) => walk(path.resolve(a))))).flat()) {
  const svg = /\.svg$/i.test(file);
  if (!svg && !RASTER.test(file)) continue;
  const from = base ? path.relative(base, file).split(path.sep).join('/') : path.basename(file);
  const entry = await store.add(await readFile(file), from, { svg });
  console.log(`${entry.src}\t${from}`);
}
const total = await store.save();
console.error(`${store.added} ảnh mới · manifest ${total} ảnh`);
