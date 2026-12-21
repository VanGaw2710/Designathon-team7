/**
 * Màn TSX (tầng 6 Screen — plan-modules P13): `SCREENS_DIR/<tên>/{index.tsx, screen.md}`. CHỈ ĐỌC + sinh nội dung route.
 * Mỗi màn 1 route mỏng `SCREEN_ROUTES_DIR/<tên>/page.tsx` do `modules/prototype/scripts/gen-screens.mjs` sinh (KHÔNG 1 route chung — bẫy `import()` ở
 * server component không tách chunk → route chung nạp mọi màn). URL `/s/<tên>?state=<id>` — `state` + query còn lại truyền vào màn.
 * Dùng chung: gen-screens · ds-tiers.ts (soát lệch, gắn ws_check) · tab DS › ĐMX (tầng Screen) · shots.ts (băm ảnh Tổng quan).
 * `screen.md` = kịch bản màn, khung dữ liệu của mode Dev (backlog B1): frontmatter + 6 mục `## …` (SCREEN_SECTIONS).
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { foldText } from '../format.ts';
import { parseFrontmatter, type Frontmatter } from './frontmatter.ts';
import { abs, DS_DMX_DIR, SCREEN_ROUTES_DIR, SCREENS_DIR } from './root.ts';

export { SCREEN_ROUTES_DIR, SCREENS_DIR };
export const SCREEN_URL_PREFIX = '/s/';
export const screenUrl = (name: string, state?: string) => `${SCREEN_URL_PREFIX}${name}${state ? `?state=${state}` : ''}`;

/** 6 mục bắt buộc của thân screen.md — thứ tự = thứ tự panel bàn giao (B1) */
export const SCREEN_SECTIONS = ['Mục tiêu', 'Data chuẩn', 'Trạng thái màn', 'Tương tác', 'Ngoại lệ', 'Nghiệm thu'] as const;
export const SCREEN_REQUIRED = ['ten', 'template', 'trang_thai'] as const;

export type ScreenState = { id: string; title: string };
export type Screen = {
  /** Tên thư mục = đoạn cuối URL `/s/<tên>` */
  name: string;
  dir: string;
  title: string;
  /** Template nền (tên thư mục trong ds-dmx/templates) — rỗng nếu màn không dựng trên template */
  template: string;
  /** Trạng thái màn — phần tử đầu = mặc định (không có `?state`) */
  states: ScreenState[];
  data: Frontmatter;
  /** Mục `## …` của thân screen.md */
  sections: Array<{ title: string; markdown: string }>;
  hasIndex: boolean;
  hasDoc: boolean;
  error?: string;
};

const NAME = /^[a-z0-9][a-z0-9-]*$/;
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const key = (s: string) => foldText(s).replace(/[^a-z0-9]+/g, ' ').trim();

function sectionsOf(body: string) {
  const out: Screen['sections'] = [];
  for (const part of body.split(/^##\s+/m).slice(1)) {
    const [head, ...rest] = part.split('\n');
    out.push({ title: head.replace(/#+\s*$/, '').trim(), markdown: rest.join('\n').replace(/<!--[\s\S]*?-->/g, '').trim() });
  }
  return out;
}

async function readScreen(name: string): Promise<Screen> {
  const dir = `${SCREENS_DIR}/${name}`;
  const base: Screen = { name, dir, title: name, template: '', states: [], data: {}, sections: [], hasIndex: existsSync(abs(dir, 'index.tsx')), hasDoc: existsSync(abs(dir, 'screen.md')) };
  if (!base.hasDoc) return base;
  const file = `${dir}/screen.md`;
  try {
    const { data, body } = parseFrontmatter(await readFile(abs(file), 'utf8'), file);
    const raw = Array.isArray(data.trang_thai) ? data.trang_thai : [];
    const states = raw.map((o) => (typeof o === 'object' ? { id: str((o as Frontmatter).id), title: str((o as Frontmatter).title) || str((o as Frontmatter).id) } : { id: str(o), title: str(o) }));
    return { ...base, data, title: str(data.ten) || name, template: str(data.template), states, sections: sectionsOf(body) };
  } catch (e) {
    return { ...base, error: (e as Error).message };
  }
}

/** Mọi màn theo tên thư mục (bỏ thư mục `_…` · `.…`) */
export async function getScreens(): Promise<Screen[]> {
  const dirs = (await readdir(abs(SCREENS_DIR), { withFileTypes: true }).catch(() => []))
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort();
  return Promise.all(dirs.map(readScreen));
}

/** `/s/<tên>?state=x&id=y` → { name, state } — không phải route màn → null */
export function parseScreenPath(p: string): { name: string; state: string } | null {
  const m = p.match(/^\/s\/([^/?#]+)\/?(?:\?([^#]*))?/);
  if (!m) return null;
  return { name: m[1], state: new URLSearchParams(m[2] ?? '').get('state') ?? '' };
}

/** Nội dung route mỏng của 1 màn — gen-screens ghi, ds-tiers soát lệch */
export function renderScreenRoute(s: Pick<Screen, 'name' | 'title'>): string {
  return [
    '// FILE SINH bởi modules/prototype/scripts/gen-screens.mjs từ modules/prototype/screens/<tên>/ — KHÔNG SỬA TAY (sửa màn ở index.tsx · screen.md)',
    "import type { Metadata } from 'next';",
    `import Screen from '@screens/${s.name}';`,
    '',
    `export const metadata: Metadata = { title: ${JSON.stringify(s.title)} };`,
    '',
    'type Search = Record<string, string | string[] | undefined>;',
    '',
    'export default async function Page({ searchParams }: { searchParams: Promise<Search> }) {',
    '  const q = await searchParams;',
    "  const query = Object.fromEntries(Object.entries(q).map(([k, v]) => [k, Array.isArray(v) ? v[0] : (v ?? '')]));",
    '  return <Screen state={query.state || undefined} query={query} />;',
    '}',
    '',
  ].join('\n');
}

export const screenRouteFile = (name: string) => `${SCREEN_ROUTES_DIR}/${name}/page.tsx`;

/**
 * Đồng bộ route sinh với đĩa: màn có `index.tsx` → ghi route (chỉ khi khác) · route không còn màn → xoá. Chạy lại không đổi gì.
 * Ghi thẳng ở đây (như bảng example của gen-ds-registry): route là file SINH trong `src/app`, ngoài vùng nội dung `context/` · `modules/`.
 * Gọi từ: modules/prototype/scripts/gen-screens.mjs · mutations.addScreen (ws_screen_add).
 */
export async function syncScreenRoutes(): Promise<{ wrote: string[]; removed: string[] }> {
  const list = (await getScreens()).filter((s) => s.hasIndex && NAME.test(s.name));
  const wrote: string[] = [];
  const removed: string[] = [];
  for (const s of list) {
    const file = screenRouteFile(s.name);
    const next = renderScreenRoute(s);
    if ((await readFile(abs(file), 'utf8').catch(() => '')) === next) continue;
    await mkdir(path.dirname(abs(file)), { recursive: true });
    await writeFile(abs(file), next);
    wrote.push(file);
  }
  const names = new Set(list.map((s) => s.name));
  for (const e of await readdir(abs(SCREEN_ROUTES_DIR), { withFileTypes: true }).catch(() => []))
    if (e.isDirectory() && !names.has(e.name)) {
      await rm(abs(SCREEN_ROUTES_DIR, e.name), { recursive: true });
      removed.push(`${SCREEN_ROUTES_DIR}/${e.name}`);
    }
  return { wrote, removed };
}

export type ScreenProblem = { level: 'error' | 'warn'; file: string; rule: string; message: string };

/**
 * Soát màn: thư mục đủ file · tên hợp lệ · screen.md đủ khoá + 6 mục · template có thật · route sinh khớp đĩa (thiếu / lệch / thừa).
 * `flowPaths` (flow.md): mọi state trỏ `/s/<tên>` phải có màn đó, `?state=` phải khai trong `trang_thai`.
 */
export async function checkScreens(flowPaths: Array<{ file: string; state: string; path: string }> = []): Promise<ScreenProblem[]> {
  const out: ScreenProblem[] = [];
  const list = await getScreens();
  for (const s of list) {
    const doc = `${s.dir}/screen.md`;
    const v = (rule: string, message: string, file = doc, level: 'error' | 'warn' = 'error') => out.push({ level, file, rule, message });
    if (!NAME.test(s.name)) v('screen-ten', `tên thư mục "${s.name}" chỉ nhận a-z 0-9 - (là đoạn URL /s/<tên>)`, s.dir);
    if (!s.hasIndex) v('screen-cau-truc', 'thiếu index.tsx (export default màn)', s.dir);
    if (!s.hasDoc) { v('screen-cau-truc', 'thiếu screen.md (kịch bản màn)', s.dir); continue; }
    if (s.error) { v('screen-doc', s.error); continue; }
    for (const k of SCREEN_REQUIRED) if (!s.data[k]) v('screen-doc', `screen.md thiếu khoá "${k}"`);
    if (s.states.some((x) => !/^[\w-]+$/.test(x.id))) v('screen-doc', 'trang_thai: mỗi mục cần `id` (chữ, số, - _)');
    if (s.template && !existsSync(abs(DS_DMX_DIR, 'templates', s.template))) v('screen-doc', `template "${s.template}" không có trong ds-dmx/templates`);
    for (const want of SCREEN_SECTIONS) {
      const hit = s.sections.find((x) => key(x.title).startsWith(key(want)));
      if (!hit) v('screen-doc', `screen.md thiếu mục "## ${want}"`);
      else if (!hit.markdown) v('screen-doc', `mục "## ${want}" đang trống`, doc, 'warn');
    }
    const route = screenRouteFile(s.name);
    const have = await readFile(abs(route), 'utf8').catch(() => '');
    if (have !== renderScreenRoute(s)) v('screen-route', `route ${have ? 'lệch' : 'chưa sinh'} — chạy node modules/prototype/scripts/gen-screens.mjs`, route);
  }
  // Route thừa (màn đã xoá / đổi tên)
  const names = new Set(list.map((s) => s.name));
  for (const e of await readdir(abs(SCREEN_ROUTES_DIR), { withFileTypes: true }).catch(() => []))
    if (e.isDirectory() && !names.has(e.name)) out.push({ level: 'error', file: `${SCREEN_ROUTES_DIR}/${e.name}`, rule: 'screen-route', message: 'route không còn màn — chạy node modules/prototype/scripts/gen-screens.mjs' });
  // flow.md trỏ màn
  for (const f of flowPaths) {
    const p = parseScreenPath(f.path);
    if (!p) continue;
    const s = list.find((x) => x.name === p.name);
    if (!s) out.push({ level: 'error', file: f.file, rule: 'screen-flow', message: `state "${f.state}": không có màn ${SCREENS_DIR}/${p.name}` });
    else if (p.state && !s.states.some((x) => x.id === p.state)) out.push({ level: 'error', file: f.file, rule: 'screen-flow', message: `state "${f.state}": màn ${p.name} không có trạng thái "${p.state}" (khai ở trang_thai của screen.md)` });
  }
  return out;
}
