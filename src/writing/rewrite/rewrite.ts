/**
 * AI CHẤM + VIẾT LẠI: dán chữ → AI viết lại theo bộ luật và chỉ từng lỗi của bản gốc kèm mã luật.
 * Máy kiểm (lint/) soát cả bản gốc lẫn bản sửa; bản sửa còn lỗi PHẢI → AI sửa thêm 1 vòng. Lời dặn AI: prompt-fix.md
 */
import { renderBundle } from '../core/bundle.ts';
import { pickRules, loadModule, today, type Module, type Resolved } from '../core/packs.ts';
import { subOf } from '../core/layout.ts';
import { oneLine } from '../edit/rules.ts';
import { lintOne, type LintItem, type LintRow, type Violation } from '../lint/lint.ts';
import { askJson, block, fence, fillPrompt, ID_IN, list, obj, S, type Engine } from '../ai/engine.ts';

const FIX_SCHEMA = obj({
  items: list(obj({ index: { type: 'integer' }, type: S, rewrite: S, issues: list(obj({ quote: S, rule: S, why: S, fix: S })), note: S })),
});
type AiIssue = { quote: string; rule: string; why: string; fix: string };
type AiItem = { index: number; type: string; rewrite: string; issues: AiIssue[]; note: string };

export type FixInput = {
  domain?: string | null;
  /** slug sub-domain chọn tay · bỏ trống = máy tự nhận từng câu · [] = chỉ nền domain */
  subs?: string[] | null;
  items: LintItem[];
  /** bối cảnh: màn nào, cho ai, ràng buộc (vd nút trên thẻ sản phẩm 160px) */
  brief?: string;
  /** góp ý của chủ SP cho lần sửa trước — previous[i] = bản sửa trước của câu i */
  feedback?: { text?: string; previous?: string[] };
};
export type FixIssue = {
  quote: string; rule: string; title: string; why: string; fix: string;
  /** ai = AI đọc ra · machine = máy soát bắt · both = cả hai */
  by: 'ai' | 'machine' | 'both';
  level: 'lỗi' | 'cảnh báo' | 'góp ý';
  /** lỗi không luật nào nói — ứng viên "Ghi thành luật" */
  unruled: boolean;
};
export type FixItem = {
  text: string; type: string; rewrite: string; note: string; changed: boolean;
  /** sub-domain đã áp cho câu này (slug) */
  subs: string[];
  issues: FixIssue[];
  /** máy soát bản gốc · máy soát bản sửa */
  before: LintRow; after: LintRow;
};
export type FixResult = { name: string; domain: string | null; items: FixItem[]; rounds: number; engine: Engine; ms: number; run: string };

/** "E-commerce" · domain trống = "Nền (mọi domain)" */
export const moduleName = (m: Module) => m.domain?.name ?? 'Nền (mọi domain)';
const subNames = (m: Module, slugs: string[]) => m.subs.filter((p) => slugs.includes(subOf(p.scope)!)).map((p) => p.name);
const quoteOf = (msg: string) => msg.match(/(?:có|khớp|thay) "([^"]+)"/)?.[1] ?? '';

/** Gộp lỗi AI đọc ra với lỗi máy bắt: cùng mã luật thì thành 1 dòng "Máy + AI" */
function mergeIssues(res: Resolved, ai: AiIssue[], machine: Violation[]): FixIssue[] {
  const byId = new Map(res.rules.map((r) => [r.id, r]));
  const out: FixIssue[] = [];
  for (const a of ai) {
    const raw = oneLine(a.rule);
    const id = raw.toUpperCase().match(ID_IN)?.[0] ?? '';
    const r = id ? byId.get(id) : undefined;
    const glossary = !r && /thuật ngữ/i.test(raw);
    out.push({
      quote: oneLine(a.quote), rule: r ? r.id : glossary ? 'thuật ngữ' : '', title: r?.title ?? (glossary ? 'Bảng thuật ngữ' : ''),
      why: `${oneLine(a.why)}${id && !r ? ` (AI trỏ mã ${id} — không áp cho câu này)` : ''}`,
      fix: oneLine(a.fix), by: 'ai', level: r ? (r.level === 'PHẢI' ? 'lỗi' : 'cảnh báo') : glossary ? 'cảnh báo' : 'góp ý', unruled: !r && !glossary,
    });
  }
  for (const v of machine) {
    const hit = out.find((i) => i.by !== 'machine' && i.rule && i.rule === v.rule);
    if (hit) {
      hit.by = 'both';
      hit.level = v.level;
      hit.quote ||= quoteOf(v.message);
      continue;
    }
    const r = byId.get(v.rule);
    out.push({
      quote: quoteOf(v.message), rule: v.rule, title: r?.title ?? (v.rule === 'thuật ngữ' ? 'Bảng thuật ngữ' : v.rule),
      why: r && v.message.startsWith(r.title) ? v.message.slice(r.title.length).replace(/^\s*—\s*/, '') : v.message,
      fix: '', by: 'machine', level: v.level, unruled: false,
    });
  }
  const rank = { lỗi: 0, 'cảnh báo': 1, 'góp ý': 2 } as const;
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}

const violationsMd = (vs: Violation[]) => (vs.length ? vs.map((v) => `- ${v.rule} (${v.level}): ${v.message}`).join('\n') : '(không có)');
const unwrap = (s: unknown) => block(s).replace(/^["“](.*)["”]$/s, '$1');

export async function rewrite(input: FixInput): Promise<FixResult> {
  const items = (input.items ?? []).map((it) => ({ type: oneLine(it?.type), text: block(it?.text) })).filter((it) => it.text);
  if (!items.length) throw new Error('Cần ít nhất 1 câu chữ để sửa');
  if (items.length > 20) throw new Error('Tối đa 20 câu 1 lần');
  const m = await loadModule(oneLine(input.domain) || null);
  const rulesOf = pickRules(m, input.subs);
  /** luật áp cho câu i — sub-domain nhận theo BẢN GỐC (bản sửa đổi từ ngữ nhưng vẫn cùng 1 câu) */
  const resOf = (i: number, type = items[i].type) => rulesOf({ text: items[i].text, type: type || undefined });
  const lintAs = (i: number, text: string, type = items[i].type) => lintOne(resOf(i, type), { text, type: type || undefined });
  const typeKeys = new Set(resOf(0).types.map((t) => t.key));
  const first = items.map((it, i) => lintAs(i, it.text));
  const types = items.every((it) => it.type) ? [...new Set(items.map((it) => it.type))] : undefined;
  const fb = block(input.feedback?.text);

  const ask = async (round: 1 | 2, idx: number[], typeOf: (i: number) => string, prev: string[], left: Violation[][]) => {
    const subsOf = (i: number) => resOf(i, typeOf(i)).subs.map((p) => subOf(p.scope)!);
    const itemsMd = idx.map((i) => {
      const names = subNames(m, subsOf(i));
      const out = [
        `### Câu ${i + 1}`,
        `Loại chữ: ${typeOf(i) || 'chưa ghi — tự nhận (chọn mã trong bảng Loại chữ)'}`,
        `Thuộc: ${m.domain ? `${m.domain.name}${names.length ? ` › ${names.join(', ')}` : ' (chỉ nền của domain)'}` : 'nền'}`,
        'Bản gốc:', fence(items[i].text),
        'Máy đã bắt trên bản gốc:', violationsMd(first[i].violations),
      ];
      if (prev[i] && prev[i] !== items[i].text) out.push('Bản sửa trước:', fence(prev[i]));
      if (left[i]?.length) out.push('Máy còn bắt trên bản sửa trước:', violationsMd(left[i]));
      return out.join('\n');
    });
    const prompt = await fillPrompt('rewrite/prompt-fix.md', {
      NAME: moduleName(m), ITEMS: itemsMd.join('\n\n'),
      BUNDLE: renderBundle(m, { date: today(), subs: [...new Set(idx.flatMap(subsOf))], types }),
      CONTEXT: block(input.brief) || '(không ghi — suy từ loại chữ và bộ luật)',
      FEEDBACK: fb
        ? `${fb}\n\nTheo góp ý cho mọi câu, trừ khi góp ý trái luật PHẢI — khi đó giữ luật và nói ở \`note\`. Góp ý nói điều luật chưa có → vẫn theo góp ý, ghi \`issues\` với \`rule\` = \`chưa có luật\`.`
        : '(không có)',
      ROUND: round === 2
        ? '\n**Vòng 2** — bản sửa vòng trước máy còn bắt lỗi (mục "Máy còn bắt trên bản sửa trước" của từng câu). Sửa lại cho hết lỗi đó, giữ phần đã đúng. `issues` vẫn nói về BẢN GỐC — chỉ thêm lỗi vòng trước bỏ sót.'
        : '',
    });
    const r = await askJson<{ items: AiItem[] }>(`fix-${m.domain?.scope ?? 'nen'}`, prompt, FIX_SCHEMA);
    // AI đánh số sai thì lấy theo thứ tự
    const got = new Map<number, AiItem>();
    (r.data.items ?? []).forEach((x, k) => got.set(Number.isInteger(x?.index) && idx.includes(x.index - 1) ? x.index - 1 : idx[k], x));
    return { ...r, got };
  };

  const r1 = await ask(1, items.map((_, i) => i), (i) => items[i].type, input.feedback?.previous ?? [], []);
  const rows = items.map((it, i) => {
    const a = r1.got.get(i);
    const aiType = oneLine(a?.type);
    return { type: it.type || (typeKeys.has(aiType) ? aiType : ''), rewrite: unwrap(a?.rewrite) || it.text, note: oneLine(a?.note), issues: a?.issues ?? [] };
  });
  let after = rows.map((r, i) => lintAs(i, r.rewrite, r.type));
  let { ms, engine } = r1;
  let rounds = 1;
  const bad = after.map((a, i) => (a.ok ? -1 : i)).filter((i) => i >= 0);
  if (bad.length) {
    try {
      const r2 = await ask(2, bad, (i) => rows[i].type, rows.map((r) => r.rewrite), after.map((a) => a.violations.filter((v) => v.level === 'lỗi')));
      ms += r2.ms;
      engine = r2.engine;
      rounds = 2;
      for (const i of bad) {
        const a = r2.got.get(i);
        if (!a) continue;
        rows[i].rewrite = unwrap(a.rewrite) || rows[i].rewrite;
        rows[i].note = oneLine(a.note) || rows[i].note;
        const seen = new Set(rows[i].issues.map((x) => `${oneLine(x.rule)}|${oneLine(x.quote)}`));
        rows[i].issues.push(...(a.issues ?? []).filter((x) => !seen.has(`${oneLine(x.rule)}|${oneLine(x.quote)}`)));
      }
      after = rows.map((r, i) => lintAs(i, r.rewrite, r.type));
    } catch {
      /* vòng 2 hỏng → giữ kết quả vòng 1 (máy vẫn báo lỗi còn lại) */
    }
  }
  return {
    name: moduleName(m), domain: m.domain?.scope ?? null, rounds, engine, ms, run: r1.run,
    items: rows.map((r, i) => {
      const before = r.type === items[i].type ? first[i] : lintAs(i, items[i].text, r.type);
      return {
        text: items[i].text, type: r.type, rewrite: r.rewrite, note: r.note, changed: r.rewrite !== items[i].text, subs: before.subs,
        issues: mergeIssues(resOf(i, r.type), r.issues, before.violations), before, after: after[i],
      };
    }),
  };
}
