/**
 * Soát token TĨNH của 1 state prototype (đọc file, không chạy trình duyệt) — cho MCP / CLI / skill.
 * Đọc HTML của state + CSS nó nạp (`<link>` trong DEMOS_DIR, `<style>`, `style=""`):
 *   token = biến `--*` khai trên selector chứa `:root` / `html` · mã màu (#hex, rgb, hsl) trong khai báo thường
 *   → khớp giá trị 1 token màu → gợi ý `var(--token)` · không khớp → "chưa đặt tên" (hardcode).
 * Giới hạn: quét CẢ file CSS (không biết selector nào thật sự hiện trên màn), chỉ soát màu.
 * Cần chính xác theo element (cả typography, spacing) → mode Dev selection trên Flow viewer (src/lib/dev-inspect.ts).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DEMOS_PREFIX, getFlows } from './flows.ts';
import { ROOT } from './root.ts';

export type ColorUse = { file: string; selector: string; property: string; value: string; token: string | null };
export type LintResult = {
  flow: string;
  state: string;
  files: string[];
  tokens: Record<string, string>;
  colors: ColorUse[];
  unnamed: number;
  note: string;
};

const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;

/** Chuẩn hoá để so: #abc → #aabbcc, chữ thường, bỏ khoảng trắng */
function norm(c: string) {
  let v = c.toLowerCase().replace(/\s+/g, '');
  if (/^#[0-9a-f]{3,4}$/.test(v)) v = '#' + [...v.slice(1)].map((x) => x + x).join('');
  return v.replace(/^(#[0-9a-f]{6})ff$/, '$1');
}

function rules(css: string) {
  const out: { selector: string; body: string }[] = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (let m; (m = re.exec(src)); ) out.push({ selector: m[1].trim().replace(/^@media[^{]*$/, '').trim(), body: m[2] });
  return out;
}

const decls = (body: string) =>
  body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const i = d.indexOf(':');
    return { prop: d.slice(0, i).trim(), value: d.slice(i + 1).trim() };
  }).filter((d) => d.prop && d.value);

export async function lintState(flowId: string, stateId: string): Promise<LintResult> {
  const flow = (await getFlows()).find((f) => f.id === flowId);
  if (!flow) throw new Error(`Không có flow "${flowId}"`);
  const state = flow.states.find((s) => s.id === stateId);
  if (!state) throw new Error(`Flow "${flowId}" không có state "${stateId}" — có: ${flow.states.map((s) => s.id).join(', ')}`);
  if (!state.inspectable) throw new Error(`State "${stateId}" là URL ngoài — không soát được`);
  if (state.app) throw new Error(`State "${stateId}" là route app (${state.path}) — không có file prototype để soát`);

  const htmlFile = state.path.replace(/^\.?\//, '').split(/[?#]/)[0];
  const html = await readFile(path.join(ROOT, htmlFile), 'utf8');
  const sheets: { file: string; css: string }[] = [];
  for (const m of html.matchAll(/<link[^>]+rel=["']?stylesheet[^>]*>/gi)) {
    const href = m[0].match(/href=["']([^"']+)["']/)?.[1];
    if (!href || /^(https?:)?\/\//.test(href)) continue;
    const file = path.posix.normalize(path.posix.join(path.posix.dirname(htmlFile), href));
    if (!file.startsWith(DEMOS_PREFIX)) continue;
    sheets.push({ file, css: await readFile(path.join(ROOT, file), 'utf8').catch(() => '') });
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) sheets.push({ file: `${htmlFile} <style>`, css: m[1] });
  for (const m of html.matchAll(/<([a-z0-9-]+)[^>]*\sstyle=["']([^"']*)["']/gi)) sheets.push({ file: `${htmlFile} style=""`, css: `<${m[1]}>{${m[2]}}` });

  const tokens: Record<string, string> = {};
  for (const s of sheets)
    for (const r of rules(s.css))
      if (/(^|[\s,])(:root|html)\b/.test(r.selector)) for (const d of decls(r.body)) if (d.prop.startsWith('--')) tokens[d.prop] = d.value;

  const byColor = new Map<string, string>();
  for (const [name, v] of Object.entries(tokens)) if (/^(#|rgb|hsl)/i.test(v) && !byColor.has(norm(v))) byColor.set(norm(v), name);

  const colors: ColorUse[] = [];
  for (const s of sheets)
    for (const r of rules(s.css))
      for (const d of decls(r.body)) {
        if (d.prop.startsWith('--')) continue;
        for (const c of d.value.match(COLOR) ?? [])
          colors.push({ file: s.file, selector: r.selector, property: d.prop, value: c, token: byColor.get(norm(c)) ?? null });
      }

  return {
    flow: flowId,
    state: stateId,
    files: [htmlFile, ...new Set(sheets.map((s) => s.file).filter((f) => !f.startsWith(htmlFile)))],
    tokens,
    colors,
    unnamed: colors.filter((c) => !c.token).length,
    note: 'Soát tĩnh: quét cả file CSS mà state nạp, chỉ soát màu. Chính xác theo element → mode Dev selection trên Flow viewer.',
  };
}
