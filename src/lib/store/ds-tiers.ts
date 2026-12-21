/**
 * Luật tầng DS ĐMX (plan-modules P7 · modules/design-system/README.md §C–§D) — lõi chung của `modules/design-system/scripts/ds-tiers-check.mjs` và `ws_check`.
 * Gán tầng cho mỗi file theo đường dẫn → đọc `import` / `export … from` / `import()` → soát:
 *   - bảng import một chiều (§C) · Screen không import Recipe Structure · Foundation / Recipe không đụng data
 *   - không import vòng (duyệt đồ thị file trong ds-dmx + screens)
 *   - ds-dmx / screens không import ZEN (trừ thư viện icon `@zen/foundation/icon` — icon dùng chung mọi DS), không import DS khác, không import khung app (`@/…`)
 *   - khung app (từ Z7 ở zen-kaiz/snowflake/workspace) không import ds-dmx — luật 'brand' của checkZen
 *   - mỗi thư mục component: gốc gắn `data-ds="<ten>"` (hoặc truyền `dataDs`) · có `index.ts` · `doc.md` đủ khoá · `tang` khớp thư mục · Recipe UI có `examples.tsx` · Snowflake nằm dưới 1 context
 *   - `docs/examples.generated.ts` · `docs/component-meta.generated.ts` khớp đĩa (thiếu / thừa → chạy `node modules/design-system/scripts/gen-ds-registry.mjs`)
 *   - màn TSX (screens.ts › checkScreens): screen.md · route `/s/<tên>` sinh khớp · flow.md trỏ đúng màn
 *   - `tokens/tokens.json` khớp CSS token (lệch → chạy `node modules/design-system/scripts/dmx-tokens-json.mjs`)
 * ZEN Kaiz (plan-zen Z2 — cùng 7 tầng, `checkZen`): import một chiều trong zen-kaiz · không import ĐMX / khung app · thư mục component đủ
 *   `index.ts` + `doc.md` (khoá §D, `tang` khớp thư mục) · Recipe UI có examples · registry docs ZEN khớp đĩa (`gen-docs-registry.mjs --check`)
 * Tên token (plan-token-naming N4 — `token-naming.ts`): tên cũ · token không tồn tại · trộn ZEN ↔ ĐMX
 * Báo `file:dòng`. Chỉ đọc.
 */
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { COMPONENT_TIERS, DMX_TIERS, DOC_REQUIRED, getDmxComponents, renderExamplesRegistry, type DmxTierId } from './ds-dmx.ts';
import { readDmxTokens, renderTokensJson } from './ds-dmx-tokens.ts';
import { getFlows } from './flows.ts';
import { SCAFFOLDS } from './screen-scaffold.ts';
import { checkScreens } from './screens.ts';
import { checkTokenNaming } from './token-naming.ts';
import { getZenComponents, ZEN_TIERS, type ZenTierId } from './ds-zen.ts';
import { abs, DS_DIR, flowFile, DS_DMX_DIR, DS_DMX_EXAMPLES_FILE, DS_DMX_META_FILE, DS_DMX_TOKENS_JSON, moduleOn, ROOT, SCREENS_DIR, ZEN_DIR } from './root.ts';

export type TierViolation = { level: 'error' | 'warn'; file: string; line?: number; rule: string; message: string };

/** Lớp của 1 file: 1 trong 8 tầng · data · docs (bảng example) · workspace (khung app) · zen · brand khác · app (`src/`) */
type Layer = DmxTierId | 'data' | 'docs' | 'workspace' | 'zen' | 'brand' | 'app';

/** Thư viện icon = thư viện riêng, không thuộc DS nào → mọi DS được dùng chung (user chốt 2026-12-20, QC đợt 3 #14):
 *  ĐMX import được `@zen/foundation/icon`, ZEN import được `@dmx/foundation/icon`. Các phần khác của 2 DS vẫn không import qua lại */
const SHARED_ICON_DIRS = () => [`${ZEN_DIR}/foundation/icon`, `${DS_DMX_DIR}/foundation/icon`];
const isSharedIcon = (rel: string) => SHARED_ICON_DIRS().some((d) => rel === d || rel.startsWith(`${d}/`));
const WORKSPACE_DIR = 'src/components/workspace'; // trống từ plan-zen Z7 (dời vào zen-kaiz/snowflake/workspace) — giữ để file mới đặt nhầm vẫn bị soát
const CODE = /\.(?:tsx?|mts|jsx?|mjs)$/;

/** Tầng được import — cùng tầng luôn được (trừ Screen), không vòng soát riêng */
const ALLOWED: Partial<Record<Layer, Layer[]>> = {
  token: ['token'],
  foundation: ['token', 'foundation'],
  'recipe-ui': ['token', 'foundation', 'recipe-ui', 'recipe-structure'],
  'recipe-structure': ['token', 'foundation', 'recipe-ui', 'recipe-structure'],
  snowflake: ['token', 'foundation', 'recipe-ui', 'recipe-structure', 'snowflake', 'data'],
  template: ['token', 'foundation', 'recipe-ui', 'recipe-structure', 'snowflake', 'template', 'data'],
  screen: ['token', 'foundation', 'recipe-ui', 'snowflake', 'template', 'data'],
  data: ['data'],
};

const TITLE: Record<string, string> = { ...Object.fromEntries(DMX_TIERS.map((t) => [t.id, t.title])), data: 'data', docs: 'docs', zen: 'ZEN', brand: 'DS khác', app: 'khung app (@/…)', workspace: 'khung workspace' };

/** Tên màn chứa file (`modules/prototype/screens/<tên>/…`) */
const screenOf = (rel: string) => rel.slice(SCREENS_DIR.length + 1).split('/')[0];
const under = (rel: string, dir: string) => rel === dir || rel.startsWith(`${dir}/`);

/** Lớp theo đường dẫn tương đối gốc repo (dấu `/`) — null = ngoài phạm vi soát */
function layerOf(rel: string): Layer | null {
  if (under(rel, ZEN_DIR)) return 'zen';
  if (under(rel, `${DS_DMX_DIR}/data`)) return 'data';
  if (under(rel, `${DS_DMX_DIR}/docs`)) return 'docs';
  for (const t of DMX_TIERS) if (under(rel, t.dir)) return t.id;
  if (under(rel, DS_DMX_DIR)) return 'docs'; // README, assets… không phải code tầng
  if (under(rel, DS_DIR)) return 'brand';
  if (under(rel, WORKSPACE_DIR)) return 'workspace';
  if (under(rel, 'src')) return 'app';
  return null;
}

/** Alias (tsconfig.json) → đường tương đối gốc repo. Trả null cho gói ngoài (react, next…) */
function resolveSpec(spec: string, fromRel: string): string | null {
  if (spec.startsWith('.')) return path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec));
  if (spec === '@dmx/tokens') return `${DS_DMX_DIR}/tokens/index.css`;
  const dmx = spec.match(/^@dmx\/(foundation|recipes\/ui|recipes\/structure|snowflake|templates|data|docs)(\/.*)?$/);
  if (dmx) return `${DS_DMX_DIR}/${dmx[1]}${dmx[2] ?? ''}`;
  if (spec.startsWith('@dmx/')) return `${DS_DMX_DIR}/${spec.slice(5)}`;
  if (spec.startsWith('@screens/')) return `${SCREENS_DIR}/${spec.slice('@screens/'.length)}`;
  if (spec === '@zen/tokens') return `${ZEN_DIR}/tokens/tokens.css`;
  if (spec.startsWith('@zen/')) return `${ZEN_DIR}/${spec.slice(5)}`;
  if (spec.startsWith('@/')) return `src/${spec.slice(2)}`;
  return null;
}

/** File thật của 1 đích import (để dựng đồ thị vòng) — không thấy thì giữ nguyên đường */
function fileOf(rel: string): string {
  for (const ext of ['', '.tsx', '.ts', '/index.ts', '/index.tsx']) if (existsSync(abs(rel + ext)) && (ext || CODE.test(rel) || rel.endsWith('.css'))) return rel + ext;
  return rel;
}

const IMPORT_RE = /(?:^|[\s;])(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

/** Mọi import của 1 file kèm số dòng */
function importsOf(src: string): Array<{ spec: string; line: number }> {
  const out: Array<{ spec: string; line: number }> = [];
  const lines = src.split('\n');
  lines.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith('//') || t.startsWith('*')) return;
    for (const m of l.matchAll(IMPORT_RE)) out.push({ spec: m[1] ?? m[2], line: i + 1 });
  });
  return out;
}

async function walk(rel: string, acc: string[] = []): Promise<string[]> {
  for (const e of await readdir(abs(rel), { withFileTypes: true }).catch(() => [])) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'assets') continue;
    const p = `${rel}/${e.name}`;
    if (e.isDirectory()) await walk(p, acc);
    else if (CODE.test(e.name)) acc.push(p);
  }
  return acc;
}

export async function checkDsTiers(): Promise<TierViolation[]> {
  const out: TierViolation[] = [];
  const files = [...(await walk(DS_DMX_DIR)), ...(await walk(SCREENS_DIR)), ...(await walk(WORKSPACE_DIR))];
  const graph = new Map<string, Array<{ to: string; line: number }>>();

  for (const file of files) {
    const from = layerOf(file);
    if (!from) continue;
    const src = await readFile(abs(file), 'utf8').catch(() => '');
    for (const { spec, line } of importsOf(src)) {
      const target = resolveSpec(spec, file);
      if (!target) continue;
      const to = layerOf(target);
      if (!to) continue;
      const v = (rule: string, message: string) => out.push({ level: 'error', file, line, rule, message: `${message} — import '${spec}'` });

      if (from === 'workspace') {
        if (under(target, DS_DMX_DIR)) v('khung-app', 'khung app src/components/workspace không import ds-dmx (chỉ route src/app/(ds-dmx) được)');
        continue;
      }
      if (from === 'docs') continue; // bảng example import mọi tầng là đúng vai
      if (to === 'zen' && isSharedIcon(target)) continue; // icon dùng chung
      if (to === 'zen') { v('zen', `${TITLE[from]} không import ZEN — ZEN chỉ dựng khung workspace`); continue; }
      if (to === 'brand') { v('brand', `${TITLE[from]} không import DS khác (brand này không import brand kia)`); continue; }
      if (to === 'app' || to === 'workspace') { v('khung-app', `${TITLE[from]} không import khung app — ds-dmx tự đứng được`); continue; }
      if (to === 'docs') { v('docs', `${TITLE[from]} không import docs/ (bảng example chỉ dùng cho trang docs)`); continue; }
      if (from === 'screen' && to === 'recipe-structure') { v('screen-structure', 'Screen không dùng Recipe Structure trực tiếp — đi qua Snowflake / Template'); continue; }
      if (from === 'screen' && to === 'screen' && screenOf(fileOf(target)) !== screenOf(file)) { v('screen-screen', 'Screen không import Screen khác'); continue; }
      const allowed = ALLOWED[from as DmxTierId | 'data'];
      if (allowed && !allowed.includes(to) && !(from === 'screen' && to === 'screen')) {
        v('mot-chieu', `${TITLE[from]} không được import ${TITLE[to]} (import một chiều từ dưới lên — §C)`);
        continue;
      }
      const toFile = fileOf(target);
      if (CODE.test(toFile)) graph.set(file, [...(graph.get(file) ?? []), { to: toFile, line }]);
    }
  }

  // Vòng import: DFS 3 màu, mỗi vòng báo 1 lần ở cạnh đóng vòng
  const color = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const seen = new Set<string>();
  const dfs = (n: string) => {
    color.set(n, 1);
    stack.push(n);
    for (const { to, line } of graph.get(n) ?? []) {
      if (color.get(to) === 1) {
        const cycle = [...stack.slice(stack.indexOf(to)), to];
        const key = [...cycle].sort().join('|');
        if (!seen.has(key)) {
          seen.add(key);
          out.push({ level: 'error', file: n, line, rule: 'vong', message: `import vòng: ${cycle.map((f) => path.posix.relative(DS_DMX_DIR, f)).join(' → ')}` });
        }
      } else if (!color.has(to)) dfs(to);
    }
    stack.pop();
    color.set(n, 2);
  };
  for (const n of graph.keys()) if (!color.has(n)) dfs(n);

  // Thư mục component + doc.md
  const comps = await getDmxComponents();
  for (const c of comps) {
    const doc = `${c.dir}/doc.md`;
    const v = (rule: string, message: string, file = doc, level: 'error' | 'warn' = 'error') => out.push({ level, file, rule, message });
    if (!existsSync(abs(c.dir, 'index.ts'))) v('cau-truc', 'thiếu index.ts (export công khai — §D)', c.dir);
    if (!c.hasDoc) { v('doc', 'thiếu doc.md (frontmatter §D)', c.dir); continue; }
    if (c.error) { v('doc', c.error); continue; }
    for (const k of DOC_REQUIRED) if (!c.data[k]) v('doc', `doc.md thiếu khoá "${k}"`);
    if (c.data.tang && c.data.tang !== c.tier) v('doc', `tang "${c.data.tang}" không khớp thư mục (${c.tier})`);
    if (c.status && !['nhap', 'chot'].includes(c.status)) v('doc', `muc "${c.status}" — chỉ nhap · chot`);
    if (c.tier === 'snowflake' && c.data.context !== c.context) v('doc', `snowflake: context "${c.data.context ?? ''}" phải trùng thư mục "${c.context}"`);
    // data-ds (P13+): gốc component ghi tên DS → Inspect / mode Dev biết phần tử thuộc component nào (cả bản build, không dò React)
    const main = `${c.dir}/${c.name}.tsx`;
    if (c.data.khong_data_ds === undefined && existsSync(abs(main))) {
      const src = await readFile(abs(main), 'utf8');
      const name = c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const tagged = new RegExp(`data-ds="${name}"|data-ds=\\{dataDs \\?\\? '${name}'\\}|dataDs(?:="| = ')${name}["']`).test(src);
      if (!tagged) v('data-ds', `gốc component chưa gắn data-ds="${c.name}" (gốc là component khác → truyền dataDs="${c.name}"); cố ý không gắn → doc.md khai khong_data_ds: <lý do>`, main);
    }
    if (c.tier === 'recipe-ui' && !c.hasExamples) v('examples', 'Recipe UI phải có examples.tsx bày đủ mọi trường hợp', c.dir);
    else if (!c.hasExamples) v('examples', 'chưa có examples.tsx — trang docs không có demo', c.dir, 'warn');
  }
  // Snowflake nằm dưới 1 context: file code đặt thẳng ở snowflake/ hoặc snowflake/<context>/ là sai chỗ
  const snow = DMX_TIERS.find((t) => t.id === 'snowflake')!.dir;
  for (const f of files) if (under(f, snow) && f.split('/').length - snow.split('/').length < 3)
    out.push({ level: 'error', file: f, rule: 'cau-truc', message: 'snowflake phải ở snowflake/<context>/<tên>/ — đặt vào 1 context' });
  // Code đặt thẳng ở gốc tầng (không trong thư mục component)
  for (const t of COMPONENT_TIERS.filter((x) => x !== 'snowflake')) {
    const dir = DMX_TIERS.find((x) => x.id === t)!.dir;
    for (const f of files) if (path.posix.dirname(f) === dir) out.push({ level: 'error', file: f, rule: 'cau-truc', message: `mỗi component 1 thư mục: ${dir}/<tên>/` });
  }
  // Repo tắt module ds-dmx: bỏ phần soát riêng ĐMX (registry · tokens.json · khuôn màn · màn TSX dựng trên ĐMX), vẫn soát ZEN + tên token
  if (!moduleOn('ds-dmx')) return [...out, ...(await checkZen()), ...(await checkTokenNaming())];
  // Bảng example lệch đĩa
  const want = renderExamplesRegistry(comps);
  const have = await readFile(abs(DS_DMX_EXAMPLES_FILE), 'utf8').catch(() => '');
  if (want !== have) out.push({ level: 'error', file: DS_DMX_EXAMPLES_FILE, rule: 'registry', message: 'bảng example lệch đĩa — chạy node modules/design-system/scripts/gen-ds-registry.mjs' });
  const metaStale = await generatedStale('gen-dmx-docs.mjs');
  if (metaStale) out.push({ level: 'error', file: DS_DMX_META_FILE, rule: 'registry', message: `bảng demo + props ĐMX lệch code — chạy node modules/design-system/scripts/gen-ds-registry.mjs (${metaStale})` });
  // tokens.json lệch CSS token (P10)
  const tokWant = renderTokensJson(await readDmxTokens());
  const tokHave = await readFile(abs(DS_DMX_TOKENS_JSON), 'utf8').catch(() => '');
  if (tokWant !== tokHave) out.push({ level: 'error', file: DS_DMX_TOKENS_JSON, rule: 'tokens-json', message: 'tokens.json lệch CSS token — chạy node modules/design-system/scripts/dmx-tokens-json.mjs' });

  // Template ↔ khuôn màn (screen-scaffold.ts): Template mới chưa có khuôn → ws_screen_add không tạo được màn trên nó
  for (const c of comps.filter((x) => x.tier === 'template'))
    if (!SCAFFOLDS[path.posix.basename(c.dir)]) out.push({ level: 'warn', file: c.dir, rule: 'screen-khuon', message: 'Template chưa có khuôn màn — thêm mục vào src/lib/store/screen-scaffold.ts › SCAFFOLDS' });
  for (const t of Object.keys(SCAFFOLDS))
    if (!comps.some((x) => x.tier === 'template' && path.posix.basename(x.dir) === t)) out.push({ level: 'error', file: 'src/lib/store/screen-scaffold.ts', rule: 'screen-khuon', message: `khuôn "${t}" không còn Template trong ds-dmx/templates — xoá mục khỏi SCAFFOLDS` });
  // Màn TSX (P13): đủ file · screen.md đủ khoá + 6 mục · route sinh khớp · flow.md trỏ đúng màn / trạng thái
  const flows = await getFlows().catch(() => []);
  out.push(...(await checkScreens(flows.flatMap((f) => f.states.map((s) => ({ file: flowFile(f.id), state: s.id, path: s.path }))))));

  out.push(...(await checkZen()));
  out.push(...(await checkTokenNaming()));
  return out;
}

/* ───────────── ZEN Kaiz 7 tầng (plan-zen Z2) ───────────── */

/** Lớp trong zen-kaiz: tầng · lib (cn / motion / tones — dưới cùng như token) · docs (trang Bắt đầu / Foundation + registry, import mọi tầng) */
type ZenLayer = ZenTierId | 'lib' | 'docs';
const ZEN_ALLOWED: Partial<Record<ZenLayer, ZenLayer[]>> = {
  token: ['token'],
  lib: ['token', 'lib'],
  foundation: ['token', 'lib', 'foundation'],
  'recipe-ui': ['token', 'lib', 'foundation', 'recipe-ui', 'recipe-structure'],
  'recipe-structure': ['token', 'lib', 'foundation', 'recipe-ui', 'recipe-structure'],
  snowflake: ['token', 'lib', 'foundation', 'recipe-ui', 'recipe-structure', 'snowflake'],
  template: ['token', 'lib', 'foundation', 'recipe-ui', 'recipe-structure', 'snowflake', 'template'],
};
const ZEN_TITLE: Record<string, string> = { ...Object.fromEntries(ZEN_TIERS.map((t) => [t.id, `ZEN ${t.title}`])), lib: 'ZEN lib', docs: 'ZEN docs' };

/** Khối riêng của khung app (dời từ src/components/workspace — plan-zen Z7, user chốt 2026-12-14): NGOẠI LỆ được import `@/…` (store, lib) + `next/*` + `@zen/docs/*` (khung app hiển thị docs ZEN).
 *  Demo = chính trang app → không đòi examples.tsx. */
const ZEN_APP_SNOWFLAKE = `${ZEN_DIR}/snowflake/workspace`;

function zenLayerOf(rel: string): ZenLayer | null {
  if (!under(rel, ZEN_DIR)) return null;
  if (under(rel, `${ZEN_DIR}/lib`)) return 'lib';
  if (path.posix.basename(rel) === 'examples.tsx') return 'docs'; // demo trang docs — ghép mọi tầng như docs/examples cũ
  for (const t of ZEN_TIERS) if (under(rel, t.dir)) return t.id;
  return 'docs';
}

/** Bảng docs sinh từ code lệch đĩa? — chạy chính script sinh ở chế độ --check (1 nguồn logic, ~0,6s) */
const generatedStale = (script: 'gen-docs-registry.mjs' | 'gen-dmx-docs.mjs') =>
  new Promise<string | null>((resolve) =>
    execFile(process.execPath, [`${ROOT}/modules/design-system/scripts/${script}`, '--check'], { cwd: ROOT }, (err, stdout) => resolve(err ? stdout.trim() || err.message : null)),
  );

async function checkZen(): Promise<TierViolation[]> {
  const out: TierViolation[] = [];
  const files = await walk(ZEN_DIR);
  for (const file of files) {
    const from = zenLayerOf(file);
    if (!from || file.endsWith('.generated.ts')) continue;
    const src = await readFile(abs(file), 'utf8').catch(() => '');
    for (const { spec, line } of importsOf(src)) {
      const target = resolveSpec(spec, file);
      if (!target) continue;
      const v = (rule: string, message: string) => out.push({ level: 'error', file, line, rule, message: `${message} — import '${spec}'` });
      const to = zenLayerOf(target);
      if (!to) {
        if (isSharedIcon(target)) continue; // icon dùng chung
        if (under(target, DS_DIR)) v('brand', `${ZEN_TITLE[from]} không import DS khác (ĐMX…)`);
        else if (under(target, 'src') && from !== 'docs' && !under(file, ZEN_APP_SNOWFLAKE)) v('khung-app', `${ZEN_TITLE[from]} không import khung app — zen-kaiz tự đứng được (trừ snowflake/workspace)`);
        continue;
      }
      if (from === 'docs') continue;
      if (to === 'docs' && under(file, ZEN_APP_SNOWFLAKE)) continue; // khung app hiển thị docs ZEN (CodeBlock, registry…) — cùng ngoại lệ
      if (to === 'docs') { v('docs', `${ZEN_TITLE[from]} không import docs/ của ZEN`); continue; }
      if (!ZEN_ALLOWED[from]?.includes(to)) v('mot-chieu', `${ZEN_TITLE[from]} không được import ${ZEN_TITLE[to]} (import một chiều từ dưới lên — §C)`);
    }
  }
  // Thư mục component + doc.md (chuẩn §D). data-ds: ZEN chưa gắn — gom 1 dòng nhắc (làm ở Z4 / Z8)
  const comps = await getZenComponents();
  const noDataDs: string[] = [];
  for (const c of comps) {
    const doc = `${c.dir}/doc.md`;
    const v = (rule: string, message: string, file = doc, level: 'error' | 'warn' = 'error') => out.push({ level, file, rule, message });
    if (!existsSync(abs(c.dir, 'index.ts'))) v('cau-truc', 'thiếu index.ts (export công khai — §D)', c.dir);
    if (!c.hasDoc) { v('doc', 'thiếu doc.md (frontmatter §D)', c.dir); continue; }
    if (c.error) { v('doc', c.error); continue; }
    for (const k of DOC_REQUIRED) if (!c.data[k]) v('doc', `doc.md thiếu khoá "${k}"`);
    if (c.data.tang && c.data.tang !== c.tier) v('doc', `tang "${c.data.tang}" không khớp thư mục (${c.tier})`);
    if (typeof c.data.muc === 'string' && !['nhap', 'chot'].includes(c.data.muc)) v('doc', `muc "${c.data.muc}" — chỉ nhap · chot`);
    if (c.tier === 'snowflake' && c.data.context !== c.context) v('doc', `snowflake: context "${c.data.context ?? ''}" phải trùng thư mục "${c.context}"`);
    const host = typeof c.data.trang_docs === 'string' ? c.data.trang_docs : '';
    if (host && !comps.some((x) => x.docsSlug === host) && !existsSync(abs(ZEN_DIR, 'docs/foundations', `${host}.md`))) v('doc', `trang_docs "${host}" không có trang docs ZEN nào`);
    const main = `${c.dir}/${c.name}.tsx`;
    if (c.data.khong_data_ds === undefined && existsSync(abs(main)) && !(await readFile(abs(main), 'utf8')).includes(`data-ds`)) noDataDs.push(c.name);
    if (c.tier === 'recipe-ui' && !c.hasExamples) v('examples', 'Recipe UI phải có examples.tsx bày đủ mọi trường hợp', c.dir);
    else if (!c.hasExamples && !host && !under(c.dir, ZEN_APP_SNOWFLAKE)) v('examples', 'chưa có examples.tsx — trang docs không có demo', c.dir, 'warn');
  }
  if (noDataDs.length) out.push({ level: 'warn', file: ZEN_DIR, rule: 'data-ds', message: `${noDataDs.length} component ZEN chưa gắn data-ds (Inspect / mode Dev chưa nhận ra) — phần còn lại là khối snowflake/workspace, gắn cùng doc S1–S8` });
  for (const t of ZEN_TIERS.filter((x) => x.id !== 'token' && x.id !== 'snowflake'))
    for (const f of files) if (path.posix.dirname(f) === t.dir) out.push({ level: 'error', file: f, rule: 'cau-truc', message: `mỗi component 1 thư mục: ${t.dir}/<tên>/` });
  const stale = await generatedStale('gen-docs-registry.mjs');
  if (stale) out.push({ level: 'error', file: `${ZEN_DIR}/docs/data`, rule: 'registry', message: `registry docs ZEN lệch đĩa — chạy node modules/design-system/scripts/gen-docs-registry.mjs (${stale})` });
  return out;
}

export const fmtViolation = (v: TierViolation) => `${v.level === 'error' ? 'LỖI' : 'nhắc'}  ${v.file}${v.line ? `:${v.line}` : ''}  [${v.rule}] ${v.message}`;
