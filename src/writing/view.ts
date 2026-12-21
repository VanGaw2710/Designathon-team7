/**
 * Dữ liệu cho màn hình tab UX Writing: đọc bộ luật → JSON thuần cho component. Chỉ ĐỌC — ghi đi qua src/app/api/writing/route.ts.
 * (tools.ts = cửa cho agent · file này = cửa cho màn hình)
 */
import { marked } from 'marked';
import { bundleStatus } from './core/bundle.ts';
import { BASE, bundleFile, domainOf, fileFor, listDomains, listScopes, subOf, type Tier } from './core/layout.ts';
import { loadModule, loadPack, merge, packText, resolveScope, scopeLabel, summaries, type PackSummary } from './core/packs.ts';
import { letterOf, type Rule } from './core/parse.ts';

export type { Tier };
export type RuleGroup = 'V' | 'F' | 'R';
export type RuleView = {
  id: string; title: string; group: RuleGroup;
  /** bộ luật chứa luật này + tên hiển thị ("E-commerce › Payments") */
  scope: string; scopeName: string;
  level: Rule['level']; applies: string[] | 'all'; why: string;
  good: string[]; bad: string[]; checks: string[];
  source: string; proposed: boolean; approved: string; replaces: string[];
  file: string; line: number;
};
export type TypeView = { key: string; name: string; example: string };
/** own = của chính bộ đang xem, không phải thừa kế từ tầng trước */
export type ToneView = { situation: string; voice: string; example: string; scopeName: string; own: boolean };
export type GlossaryView = { use: string; avoid: string[]; note: string; scopeName: string; own: boolean };
export type PackItem = PackSummary & { href: string };

export const scopeHref = (scope: string) => `/writing/rules/${scope}`;
/** Markdown trong file luật → HTML. Chặn thẻ HTML viết thẳng trong file: nội dung có thể do AI soạn từ trang web */
const html = (md: string) => (md ? marked.parse(md.replace(/</g, '&lt;'), { async: false }) : '');
const item = (p: PackSummary): PackItem => ({ ...p, href: scopeHref(p.scope) });

/** Cây bộ luật: nền → từng domain kèm các sub-domain của nó (cột trái + trang Tổng quan) */
export async function writingTree() {
  const all = (await summaries()).map(item);
  return {
    base: all.find((p) => p.tier === 'base')!,
    domains: all.filter((p) => p.tier === 'domain').map((d) => ({ ...d, subs: all.filter((p) => p.tier === 'sub' && p.domain === d.scope) })),
  };
}
export type WritingTree = Awaited<ReturnType<typeof writingTree>>;

export type PackView = {
  scope: string; tier: Tier; name: string; prefix: string;
  about: string; keywords: string[];
  /** mục Bối cảnh, Giọng nền — HTML dựng từ Markdown */
  contextHtml: string; voiceHtml: string;
  /** file nguồn của bộ này · bản gộp có chứa nó */
  file: string; bundle: string; bundleFresh: boolean;
  /** sub-domain: domain cha */
  parent: { scope: string; name: string } | null;
  /** domain: các sub-domain */
  subs: PackItem[];
  own: RuleView[];
  /** luật thật sự áp khi viết: nền + domain + sub-domain này, đã trừ luật bị Thay cho */
  applied: RuleView[];
  replaced: { id: string; by: string }[];
  types: TypeView[]; tones: ToneView[]; glossary: GlossaryView[];
  sources: number; placeholders: number;
};

/** 1 bộ luật để xem / duyệt — null khi không có */
export async function writingPack(scope: string): Promise<PackView | null> {
  const scopes = await listScopes();
  if (!scopes.includes(scope)) return null;
  const names = new Map(await Promise.all(scopes.map(async (s) => [s, await scopeLabel(s)] as const)));
  const [pack, res, all] = await Promise.all([loadPack(scope), resolveScope(scope), summaries()]);
  const rule = (r: Rule): RuleView => ({
    id: r.id, title: r.title, group: letterOf(r.id) as RuleGroup, scope: r.scope, scopeName: names.get(r.scope) ?? r.scope,
    level: r.level, applies: r.applies, why: r.why, good: r.good, bad: r.bad, checks: r.checks.map((c) => c.raw),
    source: r.source, proposed: r.proposed, approved: r.approved, replaces: r.replaces, file: r.file, line: r.line,
  });
  const domain = domainOf(scope);
  const from = (s: string) => ({ scopeName: names.get(s) ?? s, own: s === scope });
  return {
    scope, tier: pack.tier, name: pack.name, prefix: pack.prefix, keywords: pack.keywords,
    about: packText(pack, 'Phạm vi'), contextHtml: html(packText(pack, 'Bối cảnh')), voiceHtml: html(packText(pack, 'Giọng nền')),
    file: pack.tier === 'base' ? `${fileFor(scope, 'about').replace(/[^/]+$/, '')}` : fileFor(scope, 'about'),
    bundle: bundleFile(scope), bundleFresh: (await bundleStatus(domain ?? BASE)) === 'ok',
    parent: pack.tier === 'sub' ? { scope: domain!, name: names.get(domain!)! } : null,
    subs: pack.tier === 'domain' ? all.filter((p) => p.tier === 'sub' && p.domain === scope).map(item) : [],
    own: pack.rules.map(rule), applied: res.rules.map(rule), replaced: res.replaced,
    types: res.types.map((t) => ({ key: t.key, name: t.name, example: t.example })),
    tones: res.tones.map((t) => ({ situation: t.situation, voice: t.voice, example: t.example, ...from(t.scope) })),
    glossary: res.glossary.map((g) => ({ use: g.use, avoid: g.avoid, note: g.note, ...from(g.scope) })),
    sources: pack.sources.length,
    placeholders: pack.docs.reduce((k, d) => k + (d.body.match(/DỰNG/g)?.length ?? 0), 0),
  };
}

/** Bảng Loại chữ của 1 domain (nền + domain + mọi sub-domain) — domain null = chỉ nền */
export async function copyTypes(domain: string | null): Promise<TypeView[]> {
  const m = await loadModule(domain);
  return merge(m, m.subs.map((p) => subOf(p.scope)!)).types.map((t) => ({ key: t.key, name: t.name, example: t.example }));
}

/** Dữ liệu cho trang Sửa chữ: domain + sub-domain để chọn · loại chữ · mã luật → bộ chứa nó (link từ kết quả về đúng trang) */
export async function fixSetup() {
  const tree = await writingTree();
  const ruleHome: Record<string, string> = {};
  for (const s of await listScopes()) for (const r of (await loadPack(s)).rules) ruleHome[r.id] = s;
  return {
    domains: tree.domains.map((d) => ({ slug: d.scope, name: d.name, about: d.about, subs: d.subs.map((s) => ({ slug: subOf(s.scope)!, name: s.name, about: s.about })) })),
    /** khoá: slug domain · BASE = chỉ luật nền */
    types: Object.fromEntries(await Promise.all([BASE, ...(await listDomains())].map(async (d) => [d, await copyTypes(d === BASE ? null : d)] as const))) as Record<string, TypeView[]>,
    ruleHome,
  };
}
export type FixSetup = Awaited<ReturnType<typeof fixSetup>>;
