#!/usr/bin/env node
// Bộ sinh token utility + chart của ZEN Kaiz (plan-zen Z3).
// Nguồn: modules/design-system/zen-kaiz/tokens/utility.json
// Ra:    tokens/utility.css (:root — primitive, KHÔNG sinh class; tên theo luật token plan-token-naming N3: --zen-<họ>-<mức> · --zen-chart-*)
//        dùng: bg-(color:--zen-blue-500) · fill-(color:--zen-chart-1)
//        docs/data/tokens.generated.ts — chỉ thay 2 khoá `utility` + `chart`; các khoá khác là bản sinh từ Figma
//        (ZEN-KAIZ-DS@f2eced4), giữ nguyên — sửa token Figma thì sửa tokens.css + khoá tương ứng cùng lúc.
//        docs/data/token-list.generated.ts — danh sách token semantic theo luật tên (plan-token-naming N5) đọc từ tokens/tokens.css:
//        tên token · class · nhóm · mô tả vai trò (src/lib/store/token-roles.ts) · giá trị Light / Dark — cho trang Token Naming
// Dùng:  node modules/design-system/scripts/gen-zen-tokens.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const Z = path.join(root, 'modules/design-system/zen-kaiz');
const SRC = path.join(Z, 'tokens/utility.json');
const CSS = path.join(Z, 'tokens/utility.css');
const GEN = path.join(Z, 'docs/data/tokens.generated.ts');
const LIST = path.join(Z, 'docs/data/token-list.generated.ts');
const TOKENS_CSS = path.join(Z, 'tokens/tokens.css');
const { lawToken, describeRole, TOKEN_GROUPS } = await import('../../../src/lib/store/token-roles.ts');
const check = process.argv.includes('--check');

const src = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const fams = Object.keys(src.families);
const levels = Object.keys(src.families[fams[0]]);
const genRaw = fs.readFileSync(GEN, 'utf8');
const data = JSON.parse(genRaw.slice(genRaw.indexOf('{'), genRaw.lastIndexOf('}') + 1));
const { main, neighbors, grid, axis } = src.chart;
// Dải 12 bước Light/Dark: Brand… ở projectRamps (Base), Plum/Crimson… ở ramps (Global) — bản Figma đóng băng trong tokens.generated.ts
const step = (ramp, n, mode) => {
  const r = data.projectRamps[ramp]?.[mode] ?? data.ramps[ramp]?.[mode];
  if (!r) throw new Error(`không có dải ${ramp}`);
  const c = r[n - 1];
  return { alias: `${ramp}/${n}`, val: typeof c === 'object' ? c.val : c };
};
const series = main.steps.map((n, i) => ({ cssVar: `--zen-chart-${i + 1}`, light: step(main.ramp, n, 'Light'), dark: step(main.ramp, n, 'Dark') }));
const alts = neighbors.map((x, i) => ({ cssVar: `--zen-chart-alt_${i + 1}`, light: step(x.ramp, x.step, 'Light'), dark: step(x.ramp, x.step, 'Dark'), note: x.note }));
const chartVars = [...series, ...alts];

// ---- CSS ----
const L = [
  '/* FILE SINH TỰ ĐỘNG bởi modules/design-system/scripts/gen-zen-tokens.mjs từ tokens/utility.json — KHÔNG SỬA TAY',
  `   Utility (Z-E): ${fams.length} họ × ${levels.length} mức, primitive không đổi theo mode — component KHÔNG dùng thẳng (ghi lý do trong doc.md).`,
  `   Chart: 1 màu chính ${main.ramp} --zen-chart-1…${series.length} (đậm = nhấn → nhạt = mờ) · màu kề --zen-chart-alt_1…${alts.length} (${neighbors.map((x) => x.ramp).join(', ')}) chỉ khi cần định nghĩa khác màu · grid · axis.`,
  '   Nguồn utility: ' + src.source + ' */',
  ':root {',
];
for (const f of fams) for (const l of levels) L.push(`  --zen-${f}-${l}: ${src.families[f][l]};`);
for (const t of chartVars) L.push(`  ${t.cssVar}: ${t.light.val}; /* ${t.light.alias} */`);
L.push(`  --zen-chart-grid: ${grid};`, `  --zen-chart-axis: ${axis};`, '}', '', '[data-theme="dark"] {');
for (const t of chartVars) L.push(`  ${t.cssVar}: ${t.dark.val}; /* ${t.dark.alias} */`);
L.push('}', '');
const css = L.join('\n');

// ---- tokens.generated.ts ----
data.utility = { source: src.source, levels, families: fams.map((f) => ({ name: f, steps: levels.map((l) => ({ level: l, cssVar: `--zen-${f}-${l}`, val: src.families[f][l] })) })) };
data.chart = {
  rule: src.chart._luat,
  main: main.ramp,
  series,
  alts,
  grid: { cssVar: '--zen-chart-grid', ref: grid },
  axis: { cssVar: '--zen-chart-axis', ref: axis },
};
const gen =
  '// FILE SINH TỰ ĐỘNG — khoá utility + chart: modules/design-system/scripts/gen-zen-tokens.mjs (workspace) · khoá còn lại: gen-tokens.mjs của ZEN-KAIZ-DS@f2eced4 — KHÔNG SỬA TAY\n/* eslint-disable */\nexport const tokens = ' +
  JSON.stringify(data) +
  ';\n';

// ---- token-list.generated.ts ----
// Light = @theme static + :root đầu file (bỏ @media lưới) · Dark = khối [data-theme="dark"] đầu tiên
const tcss = fs.readFileSync(TOKENS_CSS, 'utf8').replace(/@media[^{]*\{\s*:root\s*\{[^}]*\}\s*\}/g, '');
const darkAt = tcss.indexOf('[data-theme="dark"]');
const darkBlock = tcss.slice(darkAt, tcss.indexOf('}', darkAt));
const VAR = /^\s*(--[\w-]+):\s*(.+?);\s*(?:\/\*\s*(.*?)\s*\*\/)?\s*$/;
const readVars = (block) => {
  const m = new Map();
  for (const line of block.split('\n')) {
    const x = line.match(VAR);
    if (x && x[2] !== 'initial') m.set(x[1], { value: x[2], comment: x[3] });
  }
  return m;
};
const light = readVars(tcss.slice(0, darkAt));
const dark = new Map([...light, ...readVars(darkBlock)]);
const resolve = (vars, v, d = 0) => (d > 8 ? v : v.replace(/var\((--[\w-]+)\)/g, (all, n) => (vars.has(n) ? resolve(vars, vars.get(n).value, d + 1) : all)));
// biến ở :root (không ở @theme) không sinh class → class viết tắt biến
const themeAt = tcss.indexOf('@theme');
const themeVars = readVars(tcss.slice(themeAt, tcss.indexOf('\n}', themeAt)));
const SHORT = { shadow: 'shadow', text: 'text', radius: 'rounded', motion: 'ease' };
const list = [];
for (const [cssVar, { value, comment }] of light) {
  const law = lawToken(cssVar, 'zen');
  if (!law) continue;
  if (!themeVars.has(cssVar) && !law.cls.includes('(')) law.cls = `${SHORT[law.group] ?? 'bg'}-(${cssVar})`;
  const ref = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  const refLaw = ref && lawToken(ref, 'zen');
  const l = resolve(light, value);
  const dk = resolve(dark, dark.get(cssVar).value);
  list.push({ ...law, cssVar, desc: describeRole(law.token), light: l, ...(dk !== l ? { dark: dk } : {}), ...(refLaw ? { ref: refLaw.token } : {}), ...(comment ? { figma: comment } : {}) });
}
const order = TOKEN_GROUPS.map((g) => g.id);
list.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
const listTs =
  '// FILE SINH TỰ ĐỘNG bởi modules/design-system/scripts/gen-zen-tokens.mjs từ tokens/tokens.css + src/lib/store/token-roles.ts — KHÔNG SỬA TAY\n/* eslint-disable */\n' +
  'export type ZenTokenRow = { token: string; cls: string; group: string; cssVar: string; desc: string; light: string; dark?: string; ref?: string; figma?: string };\n' +
  'export const tokenGroups = ' + JSON.stringify(TOKEN_GROUPS) + ';\n' +
  'export const tokenList: ZenTokenRow[] = ' + JSON.stringify(list) + ';\n';

const out = [[CSS, css], [GEN, gen], [LIST, listTs]];
if (check) {
  const bad = out.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) {
    console.error('gen-zen-tokens: lệch nguồn → chạy node modules/design-system/scripts/gen-zen-tokens.mjs\n  ' + bad.map(([p]) => path.relative(root, p)).join('\n  '));
    process.exit(1);
  }
  console.log(`gen-zen-tokens: khớp (${fams.length * levels.length} utility · chart ${series.length} + ${alts.length} kề · ${list.length} token semantic)`);
} else {
  for (const [p, s] of out) fs.writeFileSync(p, s);
  console.log(`gen-zen-tokens: ghi ${fams.length * levels.length} utility · chart ${series.length} + ${alts.length} kề · ${list.length} token semantic → tokens/utility.css + docs/data/tokens.generated.ts + docs/data/token-list.generated.ts`);
}
