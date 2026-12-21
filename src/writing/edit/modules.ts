/**
 * Tạo domain / sub-domain và ghi trọn 1 gói luật vào — "Tạo mới" trên web, skill uxw-create và research đều ghi qua đây.
 * Ghi nhiều file như 1 lần: hỏng ở bước nào, hoặc kho luật phát sinh lỗi khuôn, thì trả mọi file về như cũ.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildBundles } from '../core/bundle.ts';
import { BASE_PREFIX, bundleFile, fileFor, listDomains, listSubs, PREFIX_RE, SLUG_RE, subScope, templateFile } from '../core/layout.ts';
import { loadPack, packText, today } from '../core/packs.ts';
import { checkWriting } from '../lint/check.ts';
import { addLibraryItem, addTimelineItem } from '../../lib/store/mutations.ts';
import { getLibrary } from '../../lib/store/project.ts';
import { ROOT } from '../../lib/store/root.ts';
import { transaction, type Tx } from '../../lib/store/transaction.ts';
import { insertRuleBlocks, setSection, upsertTable } from './markdown.ts';
import { idAllocator, KIND_LETTER, ruleBlock, type RuleDraft } from './rules.ts';

const snapshot = async () => new Map((await checkWriting()).problems.map((p) => [`${p.file}|${p.message}`, p] as const));

/**
 * Ghi 1 gói vào bộ luật rồi kiểm cả kho: phát sinh lỗi khuôn → trả mọi file cũ.
 * Trả các cảnh báo MỚI trong modules/ (vd 2 luật vừa ghi vướng nhau) — không chặn, để người xem lại.
 */
export async function commitRules(write: (tx: Tx) => Promise<void>): Promise<string[]> {
  const had = await snapshot();
  return transaction(write, async () => {
    const fresh = [...(await snapshot())].filter(([k]) => !had.has(k)).map(([, p]) => p);
    const errors = fresh.filter((p) => p.level === 'error');
    if (errors.length) throw new Error(`Ghi xong kho luật lỗi ${errors.length} chỗ (vd ${errors[0].file}${errors[0].line ? `:${errors[0].line}` : ''}: ${errors[0].message}) — đã trả file cũ`);
    return fresh.filter((p) => p.level === 'warn' && p.file.includes('/domains/')).map((p) => p.message);
  });
}

/* ---------- gói luật ---------- */
/** Luật đã qua prepareRule + câu ghi ở dòng Nguồn */
export type ReadyRule = RuleDraft & { source: string };
export type PartContent = {
  /** dòng của mục Giọng nền — chỉ domain, và chỉ ghi khi mục đó đang trống */
  voice?: string[];
  tones?: { situation: string; voice: string; example: string }[];
  glossary?: { use: string; avoid: string[]; note: string }[];
  rules?: ReadyRule[];
};
export type ModulePlan = {
  /** có `create` = domain mới; không có = domain đang có (slug) */
  slug: string;
  create?: { name: string; prefix: string; url?: string; scope: string; context?: string };
  /** luật nền của domain */
  base?: PartContent;
  subs: { slug: string; create?: { name: string; scope: string; keywords: string[] }; content?: PartContent }[];
  /** nguồn đã đọc (trang web) → research.md; luật dẫn bằng chữ `[[page]]` trong `source` sẽ được thay bằng mã nguồn */
  page?: { title: string; url: string };
};

const fill = async (name: 'domain' | 'sub-domain' | 'research', vars: Record<string, string>) =>
  (await readFile(path.join(ROOT, templateFile(name)), 'utf8')).replace(/\{\{(\w+)\}\}/g, (m, k: string) => vars[k] ?? m);
const inline = (s: string) => s.replace(/[\r\n]+/g, ' ').replace(/[,[\]]/g, ' ').replace(/\s+/g, ' ').trim();

/** Kiểm slug + prefix của domain sắp tạo — trả lỗi rõ cho người nhập */
export async function assertNewDomain(slug: string, prefix: string) {
  if (!SLUG_RE.test(slug)) throw new Error(`slug "${slug}" — chữ thường không dấu, số, nối bằng - (vd ecommerce, logistic)`);
  if (!PREFIX_RE.test(prefix) || prefix === BASE_PREFIX) throw new Error(`prefix "${prefix}" — 2–6 chữ in hoa / số, khác "C" (vd EC, LOGIST)`);
  const have = await listDomains();
  if (have.includes(slug)) throw new Error(`Đã có domain "${slug}" — muốn thêm thì chọn "Thêm vào domain có sẵn"`);
  for (const d of have) if ((await loadPack(d)).prefix === prefix) throw new Error(`prefix ${prefix} đã dùng cho domain "${d}"`);
}

/** Ghi cả module (domain + sub-domain) trong 1 lần. Trả mã luật đã cấp theo từng bộ */
export async function saveModule(plan: ModulePlan) {
  const date = today();
  const { slug } = plan;
  if (plan.create) await assertNewDomain(slug, plan.create.prefix);
  else if (!(await listDomains()).includes(slug)) throw new Error(`Chưa có domain "${slug}"`);
  const haveSubs = plan.create ? [] : await listSubs(slug);
  for (const s of plan.subs) {
    if (!SLUG_RE.test(s.slug)) throw new Error(`slug sub-domain "${s.slug}" — chữ thường không dấu, số, nối bằng -`);
    if (s.create && haveSubs.includes(s.slug)) throw new Error(`Đã có sub-domain "${s.slug}" trong ${slug}`);
    if (!s.create && !haveSubs.includes(s.slug)) throw new Error(`Domain "${slug}" chưa có sub-domain "${s.slug}"`);
  }
  const prefix = plan.create?.prefix ?? (await loadPack(slug)).prefix;
  const name = plan.create?.name ?? (await loadPack(slug)).name;
  const nextId = await idAllocator(prefix);
  const added: Record<string, string[]> = {};
  const files: string[] = [];

  const warnings = await commitRules(async (tx) => {
    if (plan.create) {
      let src = await fill('domain', { NAME: name, PREFIX: prefix, URL: plan.create.url ?? '', DATE: date, SCOPE: plan.create.scope.trim(), CONTEXT: plan.create.context?.trim() ?? '' });
      if (!plan.create.url) src = src.replace(/^url:.*\n/m, '');
      await tx.create(fileFor(slug, 'about'), src);
      files.push(fileFor(slug, 'about'));
    }
    for (const s of plan.subs)
      if (s.create) {
        const file = fileFor(subScope(slug, s.slug), 'about');
        await tx.create(file, await fill('sub-domain', { NAME: s.create.name, DOMAIN: name, DATE: date, KEYWORDS: s.create.keywords.map(inline).filter(Boolean).join(', '), SCOPE: s.create.scope.trim() }));
        files.push(file);
      }

    let pageId = '';
    const usesPage = [plan.base, ...plan.subs.map((s) => s.content)].some((c) => c?.rules?.some((r) => r.source.includes('[[page]]')));
    if (plan.page && usesPage) {
      const file = fileFor(slug, 'research');
      const known = plan.create ? undefined : (await loadPack(slug)).sources.find((x) => x.link === plan.page!.url);
      pageId = known?.id ?? nextId('S');
      if (!known) {
        const fresh = plan.create || !(await loadPack(slug)).docs.some((d) => d.file === file);
        if (fresh) {
          await tx.create(file, await fill('research', { NAME: name, PREFIX: prefix, DATE: date }));
          files.push(file);
        }
        await tx.edit(file, (src) => upsertTable(src, 'Nguồn', ['Mã', 'Nguồn', 'Link'], [[pageId, `${plan.page!.title}, xem ${date}`, plan.page!.url]]));
      }
    }

    const write = async (scope: string, c: PartContent | undefined, isDomain: boolean) => {
      if (!c) return;
      const ids: string[] = [];
      const voiceTaken = !plan.create && isDomain ? !!packText(await loadPack(scope), 'Giọng nền') : false;
      await tx.edit(fileFor(scope, 'rules'), (src) => {
        let s = src;
        if (isDomain && c.voice?.length && !voiceTaken) s = setSection(s, 'Giọng nền', c.voice.join('\n'));
        s = upsertTable(s, 'Giọng theo tình huống', ['Tình huống', 'Giọng', 'Ví dụ'], (c.tones ?? []).map((t) => [t.situation, t.voice, t.example]));
        s = upsertTable(s, 'Thuật ngữ', ['Dùng', 'Tránh', 'Ghi chú'], (c.glossary ?? []).map((g) => [g.use, g.avoid.join(', '), g.note]));
        const blocks = (c.rules ?? []).map((r) => {
          const id = nextId(KIND_LETTER[r.file]);
          ids.push(id);
          return ruleBlock(id, r, r.source.replace('[[page]]', pageId ? `[${pageId}]` : 'trang đã đọc'));
        });
        return blocks.length ? insertRuleBlocks(s, blocks) : s;
      });
      added[scope] = ids;
    };
    await write(slug, plan.base, true);
    for (const s of plan.subs) await write(subScope(slug, s.slug), s.content, false);
  });

  const bundles = await buildBundles(slug);
  if (plan.create) await register(slug, name);
  return { slug, name, prefix, added, files, bundles, warnings, rules: Object.values(added).flat().length };
}

/** Đăng ký ở tab Tổng quan: tài liệu bản gộp + 1 mục timeline chờ duyệt */
async function register(slug: string, name: string) {
  const id = `uxw-${slug}`;
  if ((await getLibrary()).some((d) => d.id === id)) return;
  await addLibraryItem({ id, title: `Bộ luật UX writing — ${name}`, href: bundleFile(slug), type: 'Note' });
  await addTimelineItem({ month: today().slice(0, 7), screen: `Bộ luật ${name}`, status: 'review', link: `/writing/rules/${slug}`, docs: [id] });
}
