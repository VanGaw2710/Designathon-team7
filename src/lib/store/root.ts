/**
 * Gốc repo mà store đọc / ghi + MỌI đường dẫn nội dung (plan-modules P2 — dời thư mục chỉ sửa file này).
 * Next (dev / build) chạy ở gốc repo → `process.cwd()`.
 * MCP server + CLI (`scripts/ws-*.ts`) đặt `WORKSPACE_ROOT` theo vị trí file script → chạy từ thư mục nào cũng đúng repo.
 *
 * Hằng `*_FILE` / `*_DIR` là đường dẫn TƯƠNG ĐỐI gốc repo, dấu `/` (dùng trong câu báo lỗi, href library, ghi file) —
 * cần đường tuyệt đối thì `abs(…)`. `next.config.ts` (outputFileTracingIncludes) + `globals.css` (@source) không import được → đổi tay khi dời.
 *
 * File trong src/lib/store/ import nhau bằng đường dẫn tương đối CÓ đuôi `.ts` và KHÔNG dùng alias `@/`:
 * Node (≥ 22.18, tự bỏ type) chạy thẳng được — MCP / CLI dùng chung đúng 1 lớp store với UI.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const ROOT = process.env.WORKSPACE_ROOT || process.cwd();
/** Đường tuyệt đối từ đường tương đối gốc repo */
export const abs = (...rel: string[]) => path.join(ROOT, ...rel);

/* ---------- công tắc module (2026-12-16) ---------- */
/** Module có thể tắt ở từng repo: `package.json` › `workspace.modulesOff: ["ds-dmx", "research", "product"]`.
 *  Tắt = repo không có thư mục đó · khung ẩn phần dùng nó (tab rail, Timeline, thư viện ĐMX…) · lệnh nâng của template không chép lại */
export const MODULE_IDS = ['ds-dmx', 'research', 'product'] as const;
export type ModuleId = (typeof MODULE_IDS)[number];
const modulesOff = (): ReadonlySet<string> => {
  try {
    const off = JSON.parse(readFileSync(abs('package.json'), 'utf8'))?.workspace?.modulesOff;
    return new Set(Array.isArray(off) ? off : []);
  } catch {
    return new Set();
  }
};
export const MODULES_OFF = modulesOff();
export const moduleOn = (m: ModuleId) => !MODULES_OFF.has(m);

/* ---------- context/ — thông tin dự án ---------- */
export const PROJECT_FILE = 'context/project.md';
export const LIBRARY_FILE = 'context/library.md';
export const PRD_DIR = 'context/prd';
export const OTHER_DIR = 'context/other';
/** Bản gốc kéo từ cloud — CHỈ ĐỌC (drawer tài liệu không cho sửa) */
export const SOURCE_DIR = 'context/source-of-truth';
/** Sổ nguồn — 1 mục / tài liệu kéo về (plan-modules P6): skill context-sync · gdrive-sync `--out` ghi, ws_check soát */
export const SOURCES_FILE = `${SOURCE_DIR}/sources.json`;

/* ---------- modules/ ---------- */
export const TIMELINE_FILE = 'modules/product/timeline.md';
/** [BTCK] Cổng bàn giao — kết quả skill handoff-check (modules/handoff/README.md) */
export const GATES_FILE = 'modules/handoff/gates.md';
export const FLOWS_DIR = 'modules/prototype/flows';
export const FLOW_TEMPLATE_FILE = `${FLOWS_DIR}/TEMPLATE.md`;
export const flowFile = (flow: string) => `${FLOWS_DIR}/${flow}/flow.md`;
/** Prototype trong repo — route /proto/… phục vụ thư mục này */
export const DEMOS_DIR = 'modules/prototype/demos';
export const RESEARCH_DIR = 'modules/research/items';
export const researchFile = (slug: string) => `${RESEARCH_DIR}/${slug}.json`;
/** Bộ rule NN/g của skill ux-eval — ws_check soát mã rule trong mục case */
export const UX_EVAL_RULES_FILE = 'modules/research/.claude/skills/ux-eval/rules.md';

/* ---------- Design System + ảnh ---------- */
export const DS_DIR = 'modules/design-system';
/** DS mặc định + giữ kho ảnh: ĐMX; repo tắt ds-dmx → ZEN */
export const DS_DEFAULT_ID = moduleOn('ds-dmx') ? 'ds-dmx' : 'zen-kaiz';
export const LIBRARIES_FILE = `${DS_DIR}/libraries.json`;
/** Kho ảnh băm (route /assets/…): manifest.json ở STORE_DIR, file ảnh ở STORE_FILES_DIR */
export const DS_ASSETS_DIR = `${DS_DIR}/${DS_DEFAULT_ID}/assets`;
export const STORE_DIR = `${DS_ASSETS_DIR}/store`;
export const STORE_FILES_DIR = STORE_DIR;
/** Chỗ thả ảnh chờ assets-add / crawler (gitignore) */
export const STORE_INBOX_DIR = `${STORE_DIR}/inbox`;
/** Ảnh Tổng quan luồng (route /shots/…) — 1 thư mục / luồng */
export const shotsDir = (flow: string) => `${DS_ASSETS_DIR}/shots/${flow}`;
/** Ảnh của 1 DS (route /ds-assets/<ds>/…) */
export const dsAssetsDir = (ds: string) => `${DS_DIR}/${ds}/assets`;
/** DS ĐMX — 7 tầng (plan-modules P7): đọc cây ở ds-dmx.ts, luật tầng ở ds-tiers.ts */
export const DS_DMX_DIR = `${DS_DIR}/ds-dmx`;
/** Bảng slug → import() example, sinh bởi modules/design-system/scripts/gen-ds-registry.mjs */
export const DS_DMX_EXAMPLES_FILE = `${DS_DMX_DIR}/docs/examples.generated.ts`;
/** Demo + props ĐMX sinh từ code (modules/design-system/scripts/gen-dmx-docs.mjs — plan-dmx-docs D1) */
export const DS_DMX_META_FILE = `${DS_DMX_DIR}/docs/component-meta.generated.ts`;
/** Token ĐMX (P10): 5 file lớp CSS + bản sinh tokens.json (modules/design-system/scripts/dmx-tokens-json.mjs) */
export const DS_DMX_TOKENS_DIR = `${DS_DMX_DIR}/tokens`;
export const DS_DMX_TOKENS_JSON = `${DS_DMX_TOKENS_DIR}/tokens.json`;
/** T6 Screen — nằm ở module prototype (Q4) */
export const SCREENS_DIR = 'modules/prototype/screens';
/** Route mỏng của từng màn (`modules/prototype/scripts/gen-screens.mjs` sinh) — nhóm (ds-dmx): root layout + token ĐMX riêng */
export const SCREEN_ROUTES_DIR = 'src/app/(ds-dmx)/s';

/* ---------- ZEN Kaiz — DS dựng khung workspace, SỞ HỮU trong workspace từ 2026-12-14 (D3'' · plan-zen), 7 tầng như ĐMX ---------- */
export const ZEN_ID = 'zen-kaiz';
export const ZEN_DIR = `${DS_DIR}/${ZEN_ID}`;
/** T1 Token — alias `@zen/tokens` (tsconfig.json) */
export const ZEN_TOKENS_FILE = `${ZEN_DIR}/tokens/tokens.css`;
/** Trang docs Bắt đầu · Foundation (.md + examples/) · khung docs · data/*.generated.ts — trang component đọc doc.md trong thư mục tầng */
export const ZEN_DOCS_DIR = `${ZEN_DIR}/docs`;
/** Registry docs ZEN do modules/design-system/scripts/gen-docs-registry.mjs sinh */
export const ZEN_DOCS_DATA_DIR = `${ZEN_DOCS_DIR}/data`;
/** Ảnh demo docs ZEN — URL /zen/… (rewrite → /ds-assets/zen-kaiz/…) */
export const ZEN_ASSETS_DIR = dsAssetsDir(ZEN_ID);

/* ---------- quyền ghi ---------- */
/** Thư mục được ghi từ UI / MCP / CLI và sửa qua drawer tài liệu — trừ READONLY_DIRS */
export const EDITABLE_PREFIXES = ['context/', 'modules/'];
/** Bản gốc kéo từ cloud — chỉ đọc (ZEN thôi là bản sync từ 2026-12-14, D3'') */
export const READONLY_DIRS = [SOURCE_DIR];
/** `rel` (tương đối gốc repo, dấu `/`) nằm trong vùng ghi được */
export const isEditable = (rel: string) => {
  const r = rel.split(path.sep).join('/');
  return !READONLY_DIRS.some((d) => r.startsWith(`${d}/`)) && EDITABLE_PREFIXES.some((p) => r.startsWith(p));
};
