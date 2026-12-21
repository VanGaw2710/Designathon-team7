// Sinh registry docs ZEN Kaiz (trang /design-system/zen-kaiz/<slug>). Chạy lại sau khi sửa doc.md / examples.tsx / trang docs .md của ZEN.
// Nguồn (plan-zen Z2 — 7 tầng): trang Bắt đầu · Foundation = zen-kaiz/docs/{start,foundations}/*.md + zen-kaiz/docs/examples/<slug>.tsx;
//   trang component = doc.md (khoá `slug`) + examples.tsx trong thư mục tầng (zen-kaiz/{foundation,recipes/ui,recipes/structure,…}/<tên>/) — đọc qua src/lib/store/ds-zen.ts.
// Gốc chép từ ~/ZEN-KAIZ-DS/scripts/gen-registry.mjs — bỏ phần bản gộp cho AI; link /docs/* → /design-system/zen-kaiz/*. ZEN sở hữu ở workspace từ 2026-12-14 (D3'').
// - modules/design-system/zen-kaiz/docs/data/registry.generated.ts  : metadata + rule HTML + code từng section
// - modules/design-system/zen-kaiz/docs/data/nav.generated.ts       : mục lục
// - modules/design-system/zen-kaiz/docs/data/loaders.generated.ts   : dynamic import example theo slug (code-split từng trang)
// - modules/design-system/zen-kaiz/docs/data/component-docs.generated.ts : trang component v2 (props sinh từ TypeScript)
// ds-tiers-check báo khi các file này lệch đĩa (chạy script với --check: chỉ so, không ghi).
// Quy ước section: trong .md dùng "## @ExportName Tiêu đề" ↔ "export function ExportName()" trong example.
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import ts from 'typescript';

import { fileURLToPath } from 'node:url';
import { createPropsReader, extractExports } from './lib/docs-gen.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
process.env.WORKSPACE_ROOT ||= root;
const { getZenComponents } = await import('../../../src/lib/store/ds-zen.ts');
const Z = 'modules/design-system/zen-kaiz';
const DATA = `${Z}/docs/data`;
const CHECK = process.argv.includes('--check');
/** Ghi file sinh — `--check`: chỉ gom tên file lệch */
const stale = [];
const emit = (rel, text) => {
  const f = path.join(root, rel);
  const prev = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  if (prev === text) return;
  stale.push(rel);
  if (!CHECK) fs.writeFileSync(f, text);
};
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  if (!m) return { meta, body: src };
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: src.slice(m[0].length) };
}

function parseSections(body) {
  const parts = body.split(/^## @/m);
  const overview = parts.shift().trim();
  const sections = parts.map((p) => {
    const nl = p.indexOf('\n');
    const head = (nl < 0 ? p : p.slice(0, nl)).trim();
    const sp = head.indexOf(' ');
    return { id: sp < 0 ? head : head.slice(0, sp), title: sp < 0 ? head : head.slice(sp + 1).trim(), rule: (nl < 0 ? '' : p.slice(nl + 1)).trim() };
  });
  return { overview, sections };
}

/* Mục "## Do / Don't" của overview → field doDont (types.ts sync từ ZEN bắt buộc, cùng quy ước gen-registry của ZEN:
   bullet mở đầu **Don't:** = Don't, còn lại = Do). Giữ nguyên overview: trang foundation vẫn hiện mục này trong phần chữ. */
function extractDoDont(overview) {
  const m = overview.match(/^## Do \/ Don't[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  if (!m) return [];
  return m[1].split('\n').filter((l) => /^\s*[-*]\s+/.test(l)).map((l) => {
    const t = l.replace(/^\s*[-*]\s+/, '').trim();
    return { do: !/^\*\*Don'?t:?\*\*/i.test(t), html: marked.parseInline(t.replace(/^\*\*(Do|Don'?t):?\*\*:?\s*/i, '')) };
  });
}

/** Trang nguồn: { kind, slug, meta, body, exFile, loader } */
const pages = [];
for (const [kind, dir] of [['start', `${Z}/docs/start`], ['foundation', `${Z}/docs/foundations`]]) {
  for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, '');
    const { meta, body } = parseFrontmatter(read(`${dir}/${f}`));
    pages.push({ kind, slug, meta, body, exFile: `${Z}/docs/examples/${slug}.tsx`, loader: `@zen/docs/examples/${slug}`, docPath: `${dir}/${f}` });
  }
}
const s = (v) => (typeof v === 'string' ? v : '');
for (const c of await getZenComponents()) {
  if (c.error) throw new Error(c.error);
  if (!c.docsSlug) continue; // comp phụ (trang_docs) / chưa có trang
  const d = c.data;
  const meta = { name: s(d.ten), group: s(d.group), level: s(d.level), order: s(d.order), figma: s(d.figma), status: s(d.status), description: s(d.vai_tro), keywords: s(d.keywords) };
  pages.push({ kind: 'component', slug: c.docsSlug, meta, body: c.body, exFile: `${c.dir}/examples.tsx`, loader: `${c.importPath}/examples`, tier: c.tier, docPath: `${c.dir}/doc.md` });
}
/* Rule "không emoji / ký tự biểu tượng làm icon": tên trang Figma có emoji (📐 Corner Radius, ❖ Button…) —
   tự bỏ ở trường figma, và cảnh báo nếu nội dung .md (ngoài code) còn emoji để sửa tận gốc. */
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]\u{FE0F}?\s*/gu;
const stripEmoji = (s) => String(s || '').replace(EMOJI, '').trim();
const emojiInProse = (md) => md.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').match(EMOJI);

const entries = [];
{
  for (const { kind, slug, meta, body, exFile, loader, tier = '', docPath } of pages) {
    const emo = emojiInProse(body);
    if (emo) console.warn(`! ${slug}: còn emoji trong nội dung (${[...new Set(emo.map((x) => x.trim()))].join(' ')}) — rule cấm emoji làm icon`);
    const { overview, sections } = parseSections(body);
    const ex = fs.existsSync(path.join(root, exFile)) ? extractExports(read(exFile)) : { out: {}, helpers: '' };
    const missing = sections.filter((s) => !ex.out[s.id]).map((s) => s.id);
    if (missing.length && fs.existsSync(path.join(root, exFile))) console.warn(`! ${slug}: thiếu export ${missing.join(', ')}`);
    entries.push({
      kind,
      slug,
      name: meta.name || slug,
      group: meta.group || (kind === 'component' ? 'Components' : kind === 'foundation' ? 'Foundation' : 'Bắt đầu'),
      level: meta.level || '',
      tier,
      docPath,
      order: Number(meta.order || 100),
      figma: stripEmoji(meta.figma),
      status: meta.status || '',
      description: meta.description || '',
      keywords: meta.keywords || '',
      notice: meta.notice ? { title: meta.noticeTitle || meta.name || slug, badge: meta.noticeBadge || '', text: meta.notice, href: meta.noticeHref || '', label: meta.noticeLabel || 'Mở trang' } : null,
      hasExamples: fs.existsSync(path.join(root, exFile)),
      loader,
      overviewMd: overview,
      overviewHtml: overview ? marked.parse(overview) : '',
      doDont: extractDoDont(overview),
      helpers: ex.helpers,
      sections: sections.map((s) => ({ id: s.id, title: s.title, ruleMd: s.rule, ruleHtml: marked.parse(s.rule || ''), code: ex.out[s.id] || '' })),
    });
  }
}
const kindOrder = { start: 0, foundation: 1, component: 2 };
entries.sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind] || a.order - b.order || a.name.localeCompare(b.name));

const fixLinks = (h) => h.replaceAll('href="/docs/', 'href="/design-system/zen-kaiz/');
for (const e of entries) {
  e.overviewHtml = fixLinks(e.overviewHtml);
  for (const d of e.doDont) d.html = fixLinks(d.html);
  for (const s of e.sections) s.ruleHtml = fixLinks(s.ruleHtml);
}
const reg = entries.map(({ overviewMd, loader, ...e }) => ({ ...e, sections: e.sections.map(({ ruleMd, ...s }) => s) }));
emit(
  `${DATA}/registry.generated.ts`,
  `// FILE SINH TỰ ĐỘNG bởi scripts/gen-registry.mjs — KHÔNG SỬA TAY\n/* eslint-disable */\nimport type { DocEntry } from './types';\nexport const registry: DocEntry[] = ${JSON.stringify(reg)};\n`,
);
const nav = entries.map((e) => ({ slug: e.slug, name: e.name, kind: e.kind, group: e.group, level: e.level, tier: e.tier, hasExamples: e.hasExamples, status: e.status, description: e.description, keywords: e.keywords, sections: e.sections.map((s) => ({ id: s.id, title: s.title })) }));
emit(
  `${DATA}/nav.generated.ts`,
  `// FILE SINH TỰ ĐỘNG bởi scripts/gen-registry.mjs — KHÔNG SỬA TAY\n/* eslint-disable */\nimport type { NavEntry } from './types';\nexport const nav: NavEntry[] = ${JSON.stringify(nav)};\n`,
);
const loaders = entries.filter((e) => e.hasExamples).map((e) => `  '${e.slug}': () => import('${e.loader}'),`);
emit(
  `${DATA}/loaders.generated.ts`,
  `// FILE SINH TỰ ĐỘNG bởi scripts/gen-registry.mjs — KHÔNG SỬA TAY\n/* eslint-disable */\nexport const loaders: Record<string, () => Promise<Record<string, unknown>>> = {\n${loaders.join('\n')}\n};\n`,
);

if (!CHECK) console.log(`docs registry: ${entries.length} trang · ${entries.reduce((n, e) => n + e.sections.length, 0)} section`);

/* ---------- Trang component v2 (PLAN §5.11 E — D14, 2026-11-29) → component-docs.generated.ts ----------
 * Tách overview md ZEN thành field riêng: ## Import (code) · ## Anatomy · ## Do / Don't · ## Token naming · mục còn lại (tab Properties).
 * Props sinh bằng TypeScript compiler API từ component ZEN 7 tầng modules/design-system/zen-kaiz/** (kiểu props · mặc định ở destructuring · JSDoc).
 * Type: src/lib/ds-doc.ts (types.ts của ZEN giữ type DocEntry gốc). */
const ZEN_DIR = path.join(root, Z) + path.sep;
/** Khối Import trong doc.md đã viết bằng alias @zen/… (Z2) — giữ hàm để chỗ gọi không đổi */
const toWorkspacePath = (s) => s;

function splitH2(md) {
  const [pre, ...parts] = md.split(/^## /m); // phần trước ## đầu tiên = đoạn mở đầu (title rỗng)
  const out = pre.trim() ? [{ title: '', body: pre.trim() }] : [];
  for (const part of parts) {
    const nl = part.indexOf('\n');
    out.push({ title: (nl < 0 ? part : part.slice(0, nl)).trim(), body: (nl < 0 ? '' : part.slice(nl + 1)).trim() });
  }
  return out;
}

function parsePractices(md) {
  const items = [];
  for (const line of md.split('\n')) {
    if (/^\s*[-*]\s+/.test(line)) items.push(line.replace(/^\s*[-*]\s+/, ''));
    else if (line.trim() && items.length) items[items.length - 1] += ' ' + line.trim();
  }
  return items.map((t) => {
    const m = t.match(/^\*\*\s*(Do|Don['’]t)\s*:?\s*\*\*\s*:?\s*/i);
    const kind = !m ? 'note' : /^do$/i.test(m[1]) ? 'do' : 'dont';
    return { kind, html: fixLinks(marked.parseInline(m ? t.slice(m[0].length) : t)) };
  });
}

/* TypeScript program trên mọi file component ZEN (alias @/ theo tsconfig) */
const tsconfig = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, root);
const moduleFile = (spec) => {
  const m = spec.match(/^@zen\/((?:[a-z0-9-]+\/)+)(\w+)$/);
  const f = m && path.join(ZEN_DIR, m[1], `${m[2]}.tsx`);
  return f && fs.existsSync(f) ? f : null;
};
const parseImports = (code) =>
  [...code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)].map((m) => ({
    names: m[1].split(',').map((s) => s.trim()).filter((s) => s && !s.startsWith('type ')).map((s) => s.split(/\s+as\s+/)[0]),
    from: m[2],
  }));

const compEntries = entries.filter((e) => e.kind === 'component');
const docParts = new Map(
  compEntries.map((e) => {
    const parts = splitH2(e.overviewMd);
    const imp = parts.find((p) => /^import$/i.test(p.title))?.body ?? '';
    const importCode = toWorkspacePath([...imp.matchAll(/```\w*\n([\s\S]*?)```/g)].map((m) => m[1].trim()).join('\n'));
    return [e.slug, { parts, importCode, importNote: imp.replace(/```[\s\S]*?```/g, '').trim() }];
  }),
);
/** Module chính (import đầu) của từng trang — module là trang chính của comp khác thì không lặp bảng props ở trang này */
const mainModule = new Map([...docParts].map(([slug, d]) => [slug, parseImports(d.importCode)[0]?.from]));
const program = ts.createProgram(
  [...new Set([...docParts.values()].flatMap((d) => parseImports(d.importCode).map((i) => moduleFile(i.from)).filter(Boolean)))],
  { ...tsconfig.options, noEmit: true },
);
const propsTable = createPropsReader(program, ZEN_DIR);

const SPLIT = new Set(['import', 'anatomy', "do / don't", 'token naming']);
/** Mục a11y của doc.md → tab Accessibility (plan-zen Z8) — không còn nằm ở `rest` (tab Properties) */
const A11Y = /a11y|accessib|bàn phím|tên phím/i;
const componentDocs = {};
for (const e of compEntries) {
  const { parts, importCode, importNote } = docParts.get(e.slug);
  const body = (t) => parts.find((p) => p.title.toLowerCase() === t)?.body ?? '';
  const html = (md) => (md ? fixLinks(marked.parse(md)) : '');
  const words = e.name.split(/[^A-Za-z]+/).filter((w) => w.length > 2);
  const otherMains = new Set([...mainModule].filter(([s]) => s !== e.slug).map(([, m]) => m));
  const tables = [];
  parseImports(importCode).forEach((imp, i) => {
    const file = moduleFile(imp.from);
    if (!file || (i > 0 && otherMains.has(imp.from))) return;
    for (const n of imp.names) {
      // Module phụ (không phải import đầu): chỉ lấy comp cùng họ tên trang (Button → IconButton · "Stepper & Slider" → RangeSlider), bỏ comp mượn làm ví dụ
      if (i > 0 && imp.from !== mainModule.get(e.slug) && !words.some((w) => n.includes(w))) continue;
      const t = propsTable(file, n, imp.from);
      if (t) tables.push(t);
    }
  });
  componentDocs[e.slug] = {
    slug: e.slug,
    importCode,
    importNoteHtml: html(importNote),
    anatomyHtml: html(body('anatomy')),
    practices: parsePractices(body("do / don't")),
    tokenNamingHtml: html(body('token naming')),
    a11y: parts.filter((p) => A11Y.test(p.title)).map((p) => ({ title: p.title, html: html(p.body) })),
    rest: parts.filter((p) => !SPLIT.has(p.title.toLowerCase()) && !A11Y.test(p.title)).map((p) => ({ title: p.title, html: html(p.body) })),
    props: tables,
  };
}
emit(
  `${DATA}/component-docs.generated.ts`,
  `// FILE SINH TỰ ĐỘNG bởi modules/design-system/scripts/gen-docs-registry.mjs — KHÔNG SỬA TAY (trang component v2, PLAN §5.11 E)\n/* eslint-disable */\nimport type { ComponentDoc } from '@/lib/ds-doc';\nexport const componentDocs: Record<string, ComponentDoc> = ${JSON.stringify(componentDocs)};\n`,
);
if (CHECK) {
  if (stale.length) { console.log(`lệch đĩa: ${stale.join(' · ')} — chạy node modules/design-system/scripts/gen-docs-registry.mjs`); process.exit(1); }
  console.log('docs registry ZEN: khớp');
} else console.log(`component docs: ${compEntries.length} trang · ${Object.values(componentDocs).reduce((n, d) => n + d.props.length, 0)} bảng props · ${Object.values(componentDocs).reduce((n, d) => n + d.props.reduce((k, t) => k + t.props.length, 0), 0)} prop`);
