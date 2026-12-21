/**
 * Nạp 1 bộ luật và GỘP theo tầng: nền → domain → sub-domain. Chỉ đọc.
 *  - tầng sau CỘNG THÊM vào tầng trước; muốn đổi 1 luật tầng trước thì luật mới ghi `Thay cho: <mã>`
 *  - câu chữ thuộc sub-domain nào: người chọn, hoặc máy tự nhận bằng detectSubs (keywords + từ trong bảng Thuật ngữ của sub-domain)
 */
import { phraseRe } from './checks.ts';
import {
  BASE, BASE_PREFIX, domainOf, filesOf, fileFor, listDomains, listScopes, listSubs, subOf, subScope, tierOf, type Tier,
} from './layout.ts';
import {
  findSection, fold, letterOf, listOf, parseRules, readDoc, readTable, sectionText, str, unquote,
  type Doc, type Problem, type Rule,
} from './parse.ts';
import type { Frontmatter } from '../../lib/store/frontmatter.ts';

export type Glossary = { use: string; avoid: string[]; note: string; scope: string; file: string; line: number };
export type Tone = { situation: string; voice: string; example: string; scope: string };
export type CopyType = { key: string; name: string; example: string; scope: string };
export type Source = { id: string; name: string; link: string; scope: string; file: string; line: number };

/** 1 bộ luật = nền, hoặc nền của 1 domain, hoặc 1 sub-domain */
export type Pack = {
  scope: string; tier: Tier; name: string; prefix: string; meta: Frontmatter;
  /** sub-domain: từ giúp máy tự nhận câu chữ thuộc lĩnh vực này */
  keywords: string[];
  docs: Doc[];
  rules: Rule[]; glossary: Glossary[]; tones: Tone[]; types: CopyType[]; sources: Source[];
  problems: Problem[];
};

/** Nền + 1 domain + MỌI sub-domain của nó (domain null = chỉ nền) */
export type Module = { base: Pack; domain: Pack | null; subs: Pack[] };

/** Luật thật sự áp cho 1 câu chữ: nền + domain + các sub-domain câu đó thuộc về */
export type Resolved = {
  base: Pack; domain: Pack | null; subs: Pack[];
  rules: Rule[]; replaced: { id: string; by: string }[];
  glossary: Glossary[]; tones: Tone[]; types: CopyType[];
};

/** Ngày theo giờ máy (YYYY-MM-DD) — không dùng toISOString (lệch ngày khi gần nửa đêm giờ VN) */
export const today = () => new Date().toLocaleDateString('sv-SE');

/* ---------- 1 bộ ---------- */
/** Mục bắt buộc có trong từng file của nền; domain / sub-domain gói chung 1 file nên cần đủ Phạm vi · Luật · Thuật ngữ */
export async function loadPack(scope: string): Promise<Pack> {
  const tier = tierOf(scope);
  const problems: Problem[] = [];
  const docs: Doc[] = [];
  const bySlot = new Map<string, Doc>();
  for (const f of filesOf(scope)) {
    const doc = await readDoc(f.file, problems, f.optional);
    if (!doc) continue;
    docs.push(doc);
    for (const s of f.slots) bySlot.set(s, doc);
  }
  const about = bySlot.get('about');
  const meta = about?.data ?? {};
  const base = tier === 'base';
  if (!base && about && !sectionText(findSection(about, 'Phạm vi'))) problems.push({ level: 'error', file: about.file, message: 'thiếu mục "## Phạm vi" (1–3 câu: lo chữ cho phần nào)' });

  const ruleDocs = [...new Set(['voice', 'format', 'rules'].map((s) => bySlot.get(s)).filter((d): d is Doc => !!d))];
  const rules = ruleDocs.flatMap((d) => parseRules(d, scope, problems));
  const gFile = bySlot.get('glossary');
  const glossary = readTable(gFile, 'Thuật ngữ', ['Dùng', 'Tránh', 'Ghi chú'], problems, true).map((r) => ({
    use: unquote(r.cells[0] ?? ''), avoid: (r.cells[1] ?? '').split(',').map(unquote).filter(Boolean), note: r.cells[2] ?? '',
    scope, file: gFile!.file, line: r.line,
  }));
  const tones = readTable(bySlot.get('voice'), 'Giọng theo tình huống', ['Tình huống', 'Giọng', 'Ví dụ'], problems, false)
    .map((r) => ({ situation: r.cells[0] ?? '', voice: r.cells[1] ?? '', example: r.cells[2] ?? '', scope }));
  const types = readTable(bySlot.get('format'), 'Loại chữ', ['Mã', 'Loại chữ', 'Ví dụ'], problems, base)
    .map((r) => ({ key: (r.cells[0] ?? '').replace(/`/g, ''), name: r.cells[1] ?? '', example: r.cells[2] ?? '', scope }));
  const sources = readTable(bySlot.get('research'), 'Nguồn', ['Mã', 'Nguồn', 'Link'], problems, true)
    .map((r) => ({ id: r.cells[0] ?? '', name: r.cells[1] ?? '', link: r.cells[2] ?? '', scope, file: bySlot.get('research')!.file, line: r.line }));

  const prefix = base ? BASE_PREFIX : tier === 'domain' ? str(meta.prefix) : str((await readDoc(fileFor(domainOf(scope)!, 'about'), []))?.data.prefix);
  return {
    scope, tier, prefix, meta, docs, rules, glossary, tones, types, sources, problems,
    name: base ? 'Nền' : str(meta.name) || (subOf(scope) ?? scope),
    keywords: tier === 'sub' ? listOf(meta.keywords) : [],
  };
}

/** Nội dung 1 mục mô tả của bộ (Phạm vi, Bối cảnh, Giọng nền…) */
export const packText = (p: Pack, title: string) => p.docs.map((d) => sectionText(findSection(d, title))).filter(Boolean).join('\n\n');

/* ---------- cả module ---------- */
export async function loadModule(domain?: string | null): Promise<Module> {
  const base = await loadPack(BASE);
  if (!domain || domain === BASE) return { base, domain: null, subs: [] };
  const have = await listDomains();
  if (!have.includes(domain)) throw new Error(`Chưa có domain "${domain}" — đang có: ${have.join(', ') || '(chưa có)'}. Thêm ở tab UX Writing › Tạo mới, hoặc skill uxw-create`);
  const [pack, ...subs] = await Promise.all([loadPack(domain), ...(await listSubs(domain)).map((s) => loadPack(subScope(domain, s)))]);
  return { base, domain: pack, subs };
}

/** Gộp nền + domain + các sub-domain chọn (slug). Thuần — gọi nhiều lần trên 1 module không đọc lại đĩa */
export function merge(m: Module, subs: string[] = []): Resolved {
  const picked = [...new Set(subs)].map((s) => {
    const p = m.subs.find((x) => subOf(x.scope) === s);
    if (!p) throw new Error(`${m.domain ? `Domain "${m.domain.scope}"` : 'Nền'} không có sub-domain "${s}" — đang có: ${m.subs.map((x) => subOf(x.scope)).join(', ') || '(chưa có)'}`);
    return p;
  });
  const packs = [m.base, ...(m.domain ? [m.domain] : []), ...picked];
  const by = new Map<string, string>();
  for (const p of packs) for (const r of p.rules) for (const id of r.replaces) by.set(id, r.id);
  const every = packs.flatMap((p) => p.rules);
  const kept = every.filter((r) => !by.has(r.id));

  /** Thuật ngữ theo tầng: tầng sau ghi lại 1 từ ở cột Dùng = được dùng (bỏ dòng cùng từ của tầng trước + gỡ từ đó khỏi cột Tránh) */
  let glossary: Glossary[] = [];
  for (const layer of [m.base.glossary, m.domain?.glossary ?? [], picked.flatMap((p) => p.glossary)]) {
    const mine = new Set(layer.map((g) => fold(g.use)));
    glossary = [...glossary.filter((g) => !mine.has(fold(g.use))).map((g) => ({ ...g, avoid: g.avoid.filter((a) => !mine.has(fold(a))) })), ...layer];
  }
  /** dòng sau cùng tên thay dòng trước */
  const last = <T>(rows: T[], key: (x: T) => string) => [...new Map(rows.map((x) => [fold(key(x)), x] as const)).values()];
  return {
    base: m.base, domain: m.domain, subs: picked, glossary,
    rules: ['V', 'F', 'R'].flatMap((L) => kept.filter((r) => letterOf(r.id) === L)),
    replaced: [...by].filter(([id]) => every.some((r) => r.id === id)).map(([id, b]) => ({ id, by: b })),
    tones: last(packs.flatMap((p) => p.tones), (t) => t.situation),
    types: last(packs.flatMap((p) => p.types), (t) => t.key),
  };
}

/** Sub-domain mà 1 câu chữ thuộc về (slug). Tên loại chữ tính như 1 phần của câu: loại "Khuyến mãi" → Promotions dù câu không nhắc */
export function detectSubs(m: Module, item: { text: string; type?: string }): string[] {
  const type = item.type ? [m.base, m.domain, ...m.subs].flatMap((p) => p?.types ?? []).find((t) => t.key === item.type)?.name : '';
  const hay = `${item.text}\n${type ?? ''}`.normalize('NFC');
  return m.subs
    .filter((p) => [...p.keywords, ...p.glossary.flatMap((g) => [g.use, ...g.avoid])].some((w) => w && phraseRe(w).test(hay)))
    .map((p) => subOf(p.scope)!);
}

/** Hàm chọn luật cho từng câu. subs: danh sách slug = áp đúng các sub-domain đó ([] = chỉ nền + domain) · bỏ trống = máy tự nhận từng câu */
export function pickRules(m: Module, subs?: string[] | null) {
  const cache = new Map<string, Resolved>();
  return (item: { text: string; type?: string }): Resolved => {
    const list = subs ?? detectSubs(m, item);
    const key = list.join('+');
    if (!cache.has(key)) cache.set(key, merge(m, list));
    return cache.get(key)!;
  };
}

/** Luật áp khi viết cho 1 scope: nền = chỉ nền · domain = nền + domain · sub-domain = nền + domain + sub-domain đó */
export async function resolveScope(scope: string) {
  const sub = subOf(scope);
  return merge(await loadModule(domainOf(scope)), sub ? [sub] : []);
}

/** Luật có áp cho nhóm loại chữ này không (không lọc = mọi luật) */
export const appliesTo = (r: Rule, types?: string[]) => !types?.length || r.applies === 'all' || r.applies.some((t) => types.includes(t));

/* ---------- danh sách ---------- */
export type PackSummary = {
  scope: string; tier: Tier; name: string; prefix: string; domain: string | null; about: string;
  keywords: string[]; rules: number; proposed: number; glossary: number; tones: number; sources: number; errors: number;
};

/** Phạm vi rút gọn 1 dòng — cho danh sách */
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export async function summaries(): Promise<PackSummary[]> {
  const packs = await Promise.all((await listScopes()).map(loadPack));
  return packs.map((p) => ({
    scope: p.scope, tier: p.tier, name: p.name, prefix: p.prefix, domain: domainOf(p.scope), about: oneLine(packText(p, 'Phạm vi')),
    keywords: p.keywords, rules: p.rules.length, proposed: p.rules.filter((r) => r.proposed).length,
    glossary: p.glossary.length, tones: p.tones.length, sources: p.sources.length,
    errors: p.problems.filter((x) => x.level === 'error').length,
  }));
}

/** Tên cho người đọc: "Nền" · "E-commerce" · "E-commerce › Promotions" */
export async function scopeLabel(scope: string) {
  const p = await loadPack(scope);
  return p.tier === 'sub' ? `${(await loadPack(domainOf(scope)!)).name} › ${p.name}` : p.name;
}
