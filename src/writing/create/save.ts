/**
 * GHI bộ luật mới: phần người đã tick (web) hoặc gói luật agent soạn (tool uxw_create) → kế hoạch ghi → edit/modules.ts ghi trọn 1 lần.
 * Luật vào trạng thái ĐỀ XUẤT: áp ngay khi soát / sửa chữ, chủ SP duyệt sau. Nguồn ghi đúng sự thật: AI gợi ý từ đâu, không gắn nguồn chưa kiểm.
 */
import { writeJson } from '../ai/background.ts';
import { listDomains, slugify, subScope } from '../core/layout.ts';
import { loadModule, merge, today } from '../core/packs.ts';
import { block } from '../ai/engine.ts';
import { saveModule, type ModulePlan, type PartContent } from '../edit/modules.ts';
import { oneLine } from '../edit/rules.ts';
import { cleanContent, type Basis, type RawContent } from './clean.ts';
import { DOMAIN_PART, draftFile, getDraft, type Saved } from './draft.ts';

/** Những gì người dùng giữ lại — số thứ tự trong gợi ý của từng phần. Phần không có mặt = bỏ cả phần */
export type Picks = {
  domain?: { name?: string; prefix?: string; scope?: string; context?: string };
  parts: Record<string, { name?: string; scope?: string; keywords?: string[]; voice?: boolean; tones: number[]; glossary: number[]; rules: number[] }>;
};

const SOURCE: Record<Basis, string> = { practice: 'theo thông lệ ngành, chưa kiểm nguồn', page: 'theo chữ trên trang [[page]]', copy: 'theo câu chữ chủ SP đưa' };

export async function saveDraft(id: string, picks: Picks): Promise<Saved> {
  const d = await getDraft(id);
  if (!d?.outline) throw new Error('Không thấy nháp này');
  if (d.saved) throw new Error('Nháp này đã lưu rồi');
  const { domain, page } = d.outline;
  const date = today();
  const keep = <T>(xs: T[], idx: number[] = []) => xs.filter((_, i) => idx.includes(i));
  let terms = 0;
  const contentOf = (key: string): PartContent | undefined => {
    const p = picks.parts[key];
    const s = d.parts.find((x) => x.key === key)?.suggestion;
    if (!p || !s) return undefined;
    const glossary = keep(s.glossary, p.glossary);
    terms += glossary.length;
    return {
      voice: p.voice ? s.voice : [], tones: keep(s.tones, p.tones), glossary,
      rules: keep(s.rules, p.rules).map((r) => ({ ...r, source: `AI gợi ý ${date}, ${SOURCE[page ? r.basis : r.basis === 'page' ? 'practice' : r.basis]}` })),
    };
  };
  const plan: ModulePlan = {
    slug: domain.slug, page: page ?? undefined, base: contentOf(DOMAIN_PART),
    create: domain.isNew
      ? {
          name: oneLine(picks.domain?.name) || domain.name, prefix: oneLine(picks.domain?.prefix).toUpperCase() || domain.prefix, url: page?.url,
          scope: block(picks.domain?.scope) || domain.scope, context: block(picks.domain?.context) || domain.context,
        }
      : undefined,
    subs: d.parts.filter((p) => p.key !== DOMAIN_PART && picks.parts[p.key]).map((p) => {
      const k = picks.parts[p.key];
      const name = oneLine(k.name) || p.name;
      return {
        slug: p.key, content: contentOf(p.key),
        create: p.isNew ? { name, scope: oneLine(k.scope) || p.scope || p.suggestion?.scope || name, keywords: k.keywords ?? p.suggestion?.keywords ?? p.keywords } : undefined,
      };
    }),
  };
  if (!plan.create && !plan.subs.length && !plan.base) throw new Error('Chưa chọn phần nào để lưu');
  const r = await saveModule(plan);
  const saved: Saved = { date, slug: r.slug, name: r.name, added: r.added, terms, warnings: r.warnings };
  await writeJson(draftFile(id, 'saved'), saved);
  return saved;
}

/** Gói luật do agent soạn cùng chủ SP trong chat (skill uxw-create) — cùng máy lọc, cùng cách ghi với web */
export type Proposal = {
  /** slug domain có sẵn — hoặc để trống và khai `create` */
  domain?: string;
  create?: { name: string; slug?: string; prefix: string; url?: string; scope: string; context?: string };
  base?: RawContent;
  subs?: ({ slug?: string; name?: string; scope?: string; keywords?: string[] } & RawContent)[];
  /** dòng Nguồn cho luật không tự ghi `source` */
  source?: string;
};

export async function createFromProposal(p: Proposal) {
  const slug = p.create ? oneLine(p.create.slug) || slugify(p.create.name) : oneLine(p.domain);
  if (!slug) throw new Error('Cần domain (slug có sẵn) hoặc create: { name, prefix, scope }');
  if (!p.create && !(await listDomains()).includes(slug)) throw new Error(`Chưa có domain "${slug}" — domain mới thì dùng create`);
  const m = await loadModule(p.create ? null : slug);
  const dropped: string[] = [];
  const notes: string[] = []; // luật vẫn ghi nhưng người nên xem lại
  const fallback = oneLine(p.source) || `Chủ SP chốt ${today()}`;
  /** sub: null = nền domain · '' = sub-domain mới · slug = sub-domain đang có */
  const ready = (raw: RawContent, sub: string | null): PartContent => {
    const r = cleanContent(raw, merge(m, sub ? [sub] : []), sub === null ? 'domain' : 'sub');
    dropped.push(...r.dropped);
    notes.push(...r.content.rules.flatMap((x) => x.notes.map((n) => `Luật "${x.title}" — ${n}`)));
    return { ...r.content, rules: r.content.rules.map((x) => ({ ...x, source: x.source || fallback })) };
  };
  const subs = (p.subs ?? []).map((s) => {
    const key = oneLine(s.slug) || slugify(oneLine(s.name));
    const exists = m.subs.some((x) => x.scope === subScope(slug, key));
    return { slug: key, content: ready(s, exists ? key : ''), create: exists ? undefined : { name: oneLine(s.name) || key, scope: oneLine(s.scope), keywords: s.keywords ?? [] } };
  });
  const r = await saveModule({ slug, create: p.create && { ...p.create, name: oneLine(p.create.name), prefix: oneLine(p.create.prefix).toUpperCase() }, base: p.base && ready(p.base, null), subs });
  return { ...r, dropped, warnings: [...notes, ...r.warnings] };
}
