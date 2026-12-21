/**
 * Luật ảnh của repo (plan-modules P5) — lõi DÙNG CHUNG cho tool `modules/design-system/scripts/img-webp.mjs`, hook `.claude/hooks/img-check.mjs`, `ws_check`.
 *   L1 chỗ:        mọi file ảnh nằm trong `modules/design-system/<ds>/assets/`
 *   L2 định dạng:  ảnh raster luôn `.webp` · SVG giữ SVG (Q7) · `.ico` chỉ cho favicon theo quy ước Next.js
 *   Video (mp4 · webm · mov): không phải ảnh → chỉ nhắc khi nằm ngoài DS, không tự dời
 * Danh sách file = `git ls-files -co --exclude-standard` (file đã track + file mới chưa ignore) → nhanh (< 300ms cho hook).
 * Không có git (Vercel) → trả rỗng. Chỉ đọc, không ghi gì.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { DS_DIR, ROOT } from './root.ts';

/** Raster đổi được sang webp (heic: sharp thường không đọc được → tool báo, không xoá) */
export const RASTER_EXT = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'tif', 'tiff', 'avif', 'heic'];
const IMAGE_EXT = new Set([...RASTER_EXT, 'webp', 'svg', 'ico']);
const VIDEO_EXT = new Set(['mp4', 'webm', 'mov']);

/** Vùng riêng của repo dự án không theo luật ảnh — `package.json` › `"workspace": { "imgExclude": ["thu-muc/"] }`
 *  (port từ DMX-AI-UI P15 2026-12-14). Vd app riêng của team gọi ảnh theo `public/` của nó — dời đi là vỡ app.
 *  Khai ở package.json vì nâng khung không đè file đó */
function repoExclude(): string[] {
  try {
    const list = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).workspace?.imgExclude;
    return Array.isArray(list) ? list.filter((p): p is string => typeof p === 'string' && p.length > 0).map((p) => `${p.replace(/\/+$/, '')}/`) : [];
  } catch {
    return [];
  }
}
/** Không soát: thư viện · bản build · worktree · bản gốc chỉ đọc kéo từ cloud · vùng riêng repo */
export const IMG_EXCLUDE = ['node_modules/', '.next/', '.git/', '.claude/worktrees/', 'context/source-of-truth/', ...repoExclude()];
/** Icon / ảnh chia sẻ theo quy ước Next.js trong src/app/ */
const NEXT_ICON = /^src\/app\/(?:.+\/)?(?:favicon\.ico|(?:icon|apple-icon|opengraph-image|twitter-image)\d*\.[a-z]+)$/i;
const IN_DS = new RegExp(`^${DS_DIR}/([a-z0-9-]+)/assets/`);

export type ImgRule = 'L1' | 'L2' | 'video';
export type ImgViolation = {
  /** Đường dẫn tương đối gốc repo, dấu `/` */
  file: string;
  rule: ImgRule;
  /** error = phải sửa (tool --apply) · warn = chỉ nhắc */
  level: 'error' | 'warn';
  message: string;
};

export const extOf = (file: string) => file.slice(file.lastIndexOf('.') + 1).toLowerCase();
/** DS chứa file (`ds-dmx` …) hoặc null nếu file nằm ngoài thư mục ảnh DS */
export const dsOf = (file: string) => IN_DS.exec(file)?.[1] ?? null;

/** 1 file → vi phạm hoặc null. Không đọc đĩa */
export function classifyImage(file: string): ImgViolation | null {
  const ext = extOf(file);
  if (!IMAGE_EXT.has(ext) && !VIDEO_EXT.has(ext)) return null;
  if (IMG_EXCLUDE.some((p) => file.startsWith(p)) || NEXT_ICON.test(file)) return null;
  const ds = dsOf(file);
  if (VIDEO_EXT.has(ext))
    return ds ? null : { file, rule: 'video', level: 'warn', message: 'video nằm ngoài thư mục DS — dời tay vào ds-dmx/assets/media/' };
  if (ext === 'ico') return { file, rule: 'L2', level: 'error', message: '.ico chỉ dùng cho favicon trong src/app/ — đổi sang webp / svg hoặc bỏ' };
  if (!ds) return { file, rule: 'L1', level: 'error', message: `ảnh nằm ngoài thư mục DS${ext === 'webp' || ext === 'svg' ? '' : ` + chưa webp (.${ext})`}` };
  if (ext === 'webp' || ext === 'svg') return null;
  return { file, rule: 'L2', level: 'error', message: `ảnh .${ext} trong DS — phải là .webp` };
}

/** Mọi file của repo (track + mới chưa ignore), tương đối gốc repo. Không có git → [] */
export function listRepoFiles(root = ROOT): string[] {
  try {
    const out = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
    return [...new Set(out.split('\0').filter(Boolean))];
  } catch {
    return [];
  }
}

/** Soát cả repo (hoặc 1 vùng `scope`, tương đối gốc repo). File git còn liệt kê nhưng đã xoá trên đĩa → bỏ qua */
export function checkImages(opts: { root?: string; scope?: string; exists?: (file: string) => boolean } = {}): ImgViolation[] {
  const scope = opts.scope?.replace(/^\.?\/+|\/+$/g, '');
  return listRepoFiles(opts.root)
    .filter((f) => !scope || f === scope || f.startsWith(`${scope}/`))
    .map(classifyImage)
    .filter((v): v is ImgViolation => !!v && (!opts.exists || opts.exists(v.file)))
    .sort((a, b) => a.file.localeCompare(b.file));
}
