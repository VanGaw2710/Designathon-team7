/**
 * Lõi kho ảnh băm (plan-modules P5 — tách từ assets-add.mjs). Dùng chung: `modules/design-system/scripts/assets-add.mjs` · `modules/design-system/scripts/img-webp.mjs`.
 *   const store = await openStore(); const entry = await store.add(buf, from); … await store.save();
 * Raster → WebP 480 / 960 / 1440 nhỏ hơn ảnh gốc + 1 bản đúng cỡ gốc (tối đa 2880, KHÔNG phóng to); GIF động giữ động.
 * SVG → chép nguyên `<hash>.svg`. id = 16 hex đầu sha256 nội dung → cùng ảnh chỉ lưu 1 lần.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

process.env.WORKSPACE_ROOT ||= process.cwd();
const { abs, STORE_DIR, STORE_FILES_DIR } = await import('../../../../src/lib/store/root.ts');

export const WIDTHS = [480, 960, 1440];
export const MAX = 2880;

export async function openStore() {
  const dir = abs(STORE_DIR);
  const files = abs(STORE_FILES_DIR);
  const manifestFile = path.join(dir, 'manifest.json');
  const manifest = JSON.parse(await readFile(manifestFile, 'utf8').catch(() => '{}'));
  await mkdir(files, { recursive: true });
  const today = new Date().toLocaleDateString('sv'); // giờ máy (toISOString là UTC — lệch ngày)
  let added = 0;
  return {
    manifest,
    get added() {
      return added;
    },
    /** Thêm 1 ảnh (Buffer) → entry manifest (`src` = link mặc định). `svg` theo đuôi file gốc */
    async add(buf, from, { svg = false } = {}) {
      const id = createHash('sha256').update(buf).digest('hex').slice(0, 16);
      let entry = manifest[id];
      if (!entry) {
        if (svg) {
          await writeFile(path.join(files, `${id}.svg`), buf);
          entry = { kind: 'local', src: `/assets/${id}.svg` };
        } else {
          const animated = ((await sharp(buf, { animated: true }).metadata()).pages ?? 1) > 1;
          const { width, height } = await sharp(buf).metadata();
          const top = Math.min(width, MAX);
          const widths = [...WIDTHS.filter((w) => w < top), top];
          for (const w of widths) {
            await sharp(buf, { animated }).resize({ width: w }).webp({ quality: 85, alphaQuality: 100, effort: 6 }).toFile(path.join(files, `${id}-${w}.webp`));
          }
          entry = { kind: 'local', src: `/assets/${id}-${top}.webp`, widths, w: top, h: Math.round((height * top) / width) };
        }
        entry.from = [];
        entry.added = today;
        manifest[id] = entry;
        added++;
      }
      if (from && !entry.from.includes(from)) entry.from.push(from);
      return entry;
    },
    async save() {
      const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
      await writeFile(manifestFile, JSON.stringify(sorted, null, 2) + '\n');
      return Object.keys(sorted).length;
    },
  };
}
