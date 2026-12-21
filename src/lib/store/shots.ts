/**
 * Ảnh Tổng quan của Flow viewer (v2, 2026-11-23 — mỗi luồng 1 trang Tổng quan = ảnh chụp tĩnh, không iframe):
 *   shotsDir(flow) (root.ts)/manifest.json + {state}-{bp}.webp (2x) + {state}-{bp}-thumb.webp (0.5x — lúc zoom nhỏ).
 * Chụp bằng `node modules/prototype/scripts/flow-shots.ts` (playwright-core + Chrome trên máy + sharp — chỉ chạy ở máy dev, ảnh commit vào git để live có).
 * Store đọc cho trang Tổng quan + route /shots; hàm ghi chỉ script gọi (mọi đường ghi nội dung đi qua src/lib/store/).
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { shotBreakpoint } from '../device.ts';
import type { Flow, FlowState } from './flows.ts';
import { protoTree } from './proto-tree.ts';
import { abs, ROOT, SCREENS_DIR, shotsDir } from './root.ts';
import { parseScreenPath } from './screens.ts';

/** Đổi cách chụp (vùng, cỡ, chất lượng, lớp ẩn…) → tăng số này là mọi ảnh thành cũ, script chụp lại hết */
export const SHOT_REV = 1;

export type Shot = {
  /** Băm đầu vào: cây file prototype (store/proto-tree.ts, có CSS) + path + bp + focus + SHOT_REV — khớp thì không chụp lại */
  input: string;
  /** Băm ảnh 2x — `?v=` trong link ảnh (cache 1 năm) */
  v: string;
  /** Cỡ dải ảnh theo px CSS (ảnh 2x gấp đôi) */
  w: number;
  h: number;
  /** data-id đã dùng làm vùng chụp — rỗng = cả trang */
  focus: string[];
  /** Cả trang dài hơn giới hạn chụp → ảnh bị cắt ở đáy */
  cut?: boolean;
  /** Chụp được nhưng có điều cần soát (vd không thấy focus → chụp cả trang) */
  warn?: string;
  /** Lúc chụp (ISO) */
  at: string;
  bytes: { full: number; thumb: number };
};
export type ShotsManifest = { rev: number; shots: Record<string, Shot> };

const dirOf = (flowId: string) => abs(shotsDir(flowId));
const ID = /^[\w-]+$/;
const NAME = /^[\w-]+-\d+(?:-thumb)?\.webp$/;

export const shotKey = (state: string, bp: number) => `${state}@${bp}`;
export const shotFile = (state: string, bp: number, thumb = false) => `${state}-${bp}${thumb ? '-thumb' : ''}.webp`;
/** Link ảnh — route /shots (repo có cổng mật khẩu thì ảnh nằm sau cổng như cả workspace) */
export const shotSrc = (flowId: string, state: string, bp: number, v: string, thumb = false) => `/shots/${flowId}/${shotFile(state, bp, thumb)}?v=${v}`;

export async function getShots(flowId: string): Promise<ShotsManifest | null> {
  if (!ID.test(flowId)) return null;
  try {
    const m = JSON.parse(await readFile(path.join(dirOf(flowId), 'manifest.json'), 'utf8')) as ShotsManifest;
    return m && typeof m.shots === 'object' ? m : null;
  } catch {
    return null;
  }
}

/** File ảnh cho route /shots/{flow}/{file} — tên lạ / không có → null */
export async function readShotFile(flowId: string, name: string): Promise<Buffer | null> {
  if (!ID.test(flowId) || !NAME.test(name)) return null;
  return readFile(path.join(dirOf(flowId), name)).catch(() => null);
}

const sha = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');

/** Băm cây file của 1 prototype (đường dẫn + nội dung từng file). Cache theo lần chạy — script gọi lại cho mọi state cùng file gốc */
const treeCache = new Map<string, Promise<string>>();
/** Mọi file trong thư mục màn TSX (P13) — `index.tsx` · `screen.md` · file phụ. Không đi theo import vào ds-dmx: đổi DS → chụp `--force` */
async function screenFiles(name: string): Promise<string[]> {
  const dir = `${SCREENS_DIR}/${name}`;
  const list = await readdir(abs(dir), { recursive: true, withFileTypes: true }).catch(() => []);
  return list.filter((e) => e.isFile()).map((e) => path.posix.join(path.relative(ROOT, e.parentPath).split(path.sep).join('/'), e.name));
}

export function treeHash(statePath: string) {
  const screen = parseScreenPath(statePath);
  const entry = screen ? `screen:${screen.name}` : statePath.replace(/^\.?\//, '').split(/[?#]/)[0];
  let p = treeCache.get(entry);
  if (!p) {
    p = (screen ? screenFiles(screen.name) : protoTree([entry], { styles: true })).then(async (files) => {
      const parts = await Promise.all(files.sort().map(async (f) => `${f}:${sha(await readFile(path.join(ROOT, f)))}`));
      return sha(parts.join('\n'));
    });
    treeCache.set(entry, p);
  }
  return p;
}

/** Băm đầu vào của 1 ảnh — đổi file prototype (kể cả CSS, `<dc-import>` nếu có) / path / focus / cỡ → khác băm → chụp lại */
export async function shotInput(state: Pick<FlowState, 'path' | 'focus'>, bp: number) {
  return sha(JSON.stringify({ rev: SHOT_REV, path: state.path, bp, focus: state.focus, tree: await treeHash(state.path) })).slice(0, 16);
}

/* ---------- ghi — chỉ modules/prototype/scripts/flow-shots.ts ---------- */

export async function writeShotFiles(flowId: string, state: string, bp: number, full: Buffer, thumb: Buffer) {
  if (!ID.test(flowId) || !ID.test(state)) throw new Error(`Tên flow / state lạ: ${flowId}/${state}`);
  await mkdir(dirOf(flowId), { recursive: true });
  await writeFile(path.join(dirOf(flowId), shotFile(state, bp)), full);
  await writeFile(path.join(dirOf(flowId), shotFile(state, bp, true)), thumb);
}

/** Ghi manifest (key xếp theo tên — diff git gọn) rồi đọc lại kiểm */
export async function saveShots(flowId: string, m: ShotsManifest) {
  const sorted: ShotsManifest = { rev: m.rev, shots: Object.fromEntries(Object.entries(m.shots).sort(([a], [b]) => a.localeCompare(b))) };
  await mkdir(dirOf(flowId), { recursive: true });
  await writeFile(path.join(dirOf(flowId), 'manifest.json'), JSON.stringify(sorted, null, 2) + '\n');
  if (!(await getShots(flowId))) throw new Error(`Ghi ${shotsDir(flowId)}/manifest.json lỗi — đọc lại không được`);
}

/** Xoá ảnh của state × bp không còn khai trong flow.md (`keep` = shotKey). Trả danh sách key đã xoá */
export async function pruneShots(flowId: string, m: ShotsManifest, keep: Set<string>) {
  const gone = Object.keys(m.shots).filter((k) => !keep.has(k));
  for (const k of gone) delete m.shots[k];
  const files = await readdir(dirOf(flowId)).catch(() => [] as string[]);
  const want = new Set([...keep].flatMap((k) => {
    const [state, bp] = k.split('@');
    return [shotFile(state, Number(bp)), shotFile(state, Number(bp), true)];
  }));
  for (const f of files) if (NAME.test(f) && !want.has(f)) await rm(path.join(dirOf(flowId), f));
  return gone;
}

/** Id các luồng đã có ảnh — có trang Tổng quan (side panel hiện mục "Tổng quan") */
export async function flowsWithShots(flows: { id: string }[]) {
  const has = await Promise.all(flows.map(async (f) => !!(await getShots(f.id))));
  return flows.filter((_, i) => has[i]).map((f) => f.id);
}

/**
 * Soát ảnh của 1 luồng so với prototype hiện tại (bước 3 v2, 2026-11-23): `stale` = file prototype / path / focus đã đổi sau lúc chụp (băm `input` lệch)
 * → trang Tổng quan gắn nhãn "Ảnh cũ", ws_check cảnh báo. `missing` = state × bp chưa có ảnh. Key = shotKey.
 */
export async function shotStatus(flow: Pick<Flow, 'id' | 'states'>, m?: ShotsManifest | null) {
  m ??= await getShots(flow.id);
  const stale: string[] = [];
  const missing: string[] = [];
  for (const s of flow.states) {
    if (!s.inspectable) continue;
    for (const bp of s.breakpoints.filter(shotBreakpoint)) {
      const key = shotKey(s.id, bp);
      const shot = m?.shots[key];
      if (!shot) missing.push(key);
      else if (m!.rev !== SHOT_REV || shot.input !== (await shotInput(s, bp))) stale.push(key);
    }
  }
  return { stale, missing };
}
