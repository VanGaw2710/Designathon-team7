/**
 * Token DS ĐMX (plan-modules P10) — đọc 5 file lớp trong `ds-dmx/tokens/` → danh sách token có lớp, nhóm, giá trị đã giải.
 * Dùng chung: `modules/design-system/scripts/dmx-tokens-json.mjs` (sinh `tokens.json`) · `ds-tiers.ts` (soát tokens.json lệch CSS) · trang `/design-system/ds-dmx/tokens` (đọc tokens.json).
 * CSS là nguồn sự thật; tokens.json là bản sinh cho trang docs + Inspect — KHÔNG sửa tay.
 */
import { readFile } from 'node:fs/promises';
import { describeRole, lawToken, type TokenGroup } from './token-roles.ts';
import { abs, DS_DMX_TOKENS_DIR as DMX_TOKENS_DIR, DS_DMX_TOKENS_JSON as DMX_TOKENS_JSON } from './root.ts';

export type DmxTokenLayer = 'primitive' | 'theme' | 'semantic' | 'utility' | 'legacy';

export type DmxToken = {
  name: string;
  layer: DmxTokenLayer;
  /** Nhóm hiển thị: color-bg · color-text · color-border · color-object · radius · shadow · text · animate · spacing… · primitive: sắc (blue, gray…) */
  group: string;
  /** Giá trị ghi trong CSS */
  value: string;
  /** Giá trị cuối sau khi giải hết `var(--…)` */
  resolved: string;
  /** Biến được trỏ trực tiếp (nếu value = `var(--x)`) */
  ref?: string;
  comment?: string;
  /** Lớp semantic (plan-token-naming N5): tên token theo luật · class dùng được · nhóm của luật · mô tả vai trò */
  token?: string;
  cls?: string;
  law?: TokenGroup;
  desc?: string;
};

export { DMX_TOKENS_JSON };

const FILES: Array<[DmxTokenLayer, string]> = [
  ['primitive', 'primitive.css'],
  ['theme', 'theme-dmx.css'],
  ['semantic', 'semantic.css'],
  ['utility', 'utility.css'],
  ['legacy', 'legacy-alias.css'],
];

const VAR_RE = /^\s*(--[a-z0-9_-]+):\s*(.+?);\s*(?:\/\*\s*(.*?)\s*\*\/)?\s*$/;

function groupOf(name: string, layer: DmxTokenLayer): string {
  if (layer === 'primitive') return name.match(/^--dmx-([a-z]+)/)?.[1] ?? 'khac';
  if (layer === 'theme') return 'brand';
  // tên token mới (plan-token-naming N2): --background-color-* · --object-color-* (chữ + icon) · --border-color-*
  const color = name.match(/^--(background|object|border)-color-/);
  if (color) return `color-${color[1] === 'background' ? 'bg' : color[1]}`;
  const legacyColor = name.match(/^--color-(bg|text|border|object)-/);
  if (legacyColor) return `color-${legacyColor[1]}`;
  const ns = name.match(/^--(inset-shadow|drop-shadow|shadow|radius|text|font|animate|ease|spacing|container|height|color)-/);
  return ns ? (ns[1].includes('shadow') ? 'shadow' : ns[1]) : 'khac';
}

/** Đọc CSS các lớp → token (bỏ `--x-*: initial`, bỏ dòng trong @keyframes) */
export async function readDmxTokens(): Promise<DmxToken[]> {
  const out: DmxToken[] = [];
  for (const [layer, file] of FILES) {
    const css = await readFile(abs(DMX_TOKENS_DIR, file), 'utf8').catch(() => '');
    let kf = 0;
    for (const line of css.split('\n')) {
      if (/@keyframes/.test(line) || kf) {
        kf += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
        continue;
      }
      const m = line.match(VAR_RE);
      if (!m || m[2] === 'initial') continue;
      const ref = m[2].match(/^var\((--[a-z0-9_-]+)\)$/)?.[1];
      out.push({ name: m[1], layer, group: groupOf(m[1], layer), value: m[2], resolved: m[2], ...(ref ? { ref } : {}), ...(m[3] ? { comment: m[3] } : {}) });
    }
  }
  const byName = new Map(out.map((t) => [t.name, t]));
  const resolve = (v: string, depth = 0): string => (depth > 8 ? v : v.replace(/var\((--[a-z0-9_-]+)\)/g, (all, n) => (byName.has(n) ? resolve(byName.get(n)!.value, depth + 1) : all)));
  for (const t of out) {
    t.resolved = resolve(t.value);
    const law = t.layer === 'semantic' ? lawToken(t.name, 'dmx') : null;
    if (law) Object.assign(t, { token: law.token, cls: law.cls, law: law.group, desc: describeRole(law.token) });
  }
  return out;
}

/** Nội dung tokens.json — ổn định (thứ tự theo file CSS) để soát lệch bằng so chuỗi */
export function renderTokensJson(list: DmxToken[]): string {
  const count = Object.fromEntries(FILES.map(([l]) => [l, list.filter((t) => t.layer === l).length]));
  return JSON.stringify({ note: 'FILE SINH bởi modules/design-system/scripts/dmx-tokens-json.mjs từ tokens/*.css — KHÔNG SỬA TAY', count, tokens: list }, null, 1) + '\n';
}

/** Trang docs đọc bản sinh (nhẹ, không parse CSS lúc request) */
export async function getDmxTokens(): Promise<DmxToken[]> {
  const raw = await readFile(abs(DMX_TOKENS_JSON), 'utf8').catch(() => '');
  if (!raw) return readDmxTokens();
  return (JSON.parse(raw) as { tokens: DmxToken[] }).tokens;
}
