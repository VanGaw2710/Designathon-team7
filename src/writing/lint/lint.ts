/**
 * MÁY KIỂM câu chữ — chạy mọi dòng `Soát` và bảng Thuật ngữ trên từng câu. Không gọi AI, chạy được ở bản production.
 * lỗi = vi phạm luật PHẢI · cảnh báo = luật NÊN hoặc thuật ngữ. Luật không có `Soát` (giọng, logic câu) máy bỏ qua — để AI / người đọc.
 */
import { phraseRe, runCheck } from '../core/checks.ts';
import { BASE, subOf } from '../core/layout.ts';
import { loadModule, pickRules, type Resolved } from '../core/packs.ts';

export type LintItem = { type?: string; text: string };
export type Violation = { rule: string; level: 'lỗi' | 'cảnh báo'; message: string };

export function lintOne(res: Resolved, item: LintItem) {
  const text = item.text.normalize('NFC');
  const type = item.type?.trim() || undefined;
  const violations: Violation[] = [];
  if (type && !res.types.some((t) => t.key === type))
    violations.push({ rule: 'loại chữ', level: 'cảnh báo', message: `"${type}" không có trong bảng Loại chữ — chỉ soát luật "tất cả"` });
  for (const r of res.rules) {
    if (!(r.applies === 'all' || (type ? r.applies.includes(type) : false))) continue;
    for (const c of r.checks) {
      const why = runCheck(c, text);
      if (why) violations.push({ rule: r.id, level: r.level === 'PHẢI' ? 'lỗi' : 'cảnh báo', message: `${r.title} — ${why}${r.proposed ? ' (luật đề xuất, chưa duyệt)' : ''}` });
    }
  }
  for (const g of res.glossary) {
    if (!g.use || !g.avoid.length) continue;
    // che chữ "Dùng" trước (vd Dùng "giỏ hàng" / Tránh "giỏ") — tên riêng có chữ hoa (iPhone) che đúng hoa thường
    const masked = text.replace(phraseRe(g.use, g.use === g.use.toLowerCase() ? 'giu' : 'gu'), (m) => '·'.repeat(m.length));
    for (const a of g.avoid) {
      const m = masked.match(phraseRe(a));
      if (m) violations.push({ rule: 'thuật ngữ', level: 'cảnh báo', message: `dùng "${g.use}" thay "${m[0]}"${g.note ? ` — ${g.note}` : ''}` });
    }
  }
  return {
    type, text, chars: [...text].length, ok: !violations.some((v) => v.level === 'lỗi'), violations,
    /** sub-domain đã áp cho câu này */
    subs: res.subs.map((p) => subOf(p.scope)!),
  };
}
export type LintRow = ReturnType<typeof lintOne>;

/** domain bỏ trống = chỉ luật nền · subs bỏ trống = máy tự nhận sub-domain cho từng câu · [] = chỉ nền + domain */
export async function lint(input: { domain?: string | null; subs?: string[] | null; items: LintItem[] }) {
  if (!input.items.length) throw new Error('Cần ít nhất 1 câu chữ: items: [{ type, text }]');
  const m = await loadModule(input.domain);
  const rulesOf = pickRules(m, input.subs);
  const items = input.items.map((it) => {
    if (typeof it?.text !== 'string' || !it.text.trim()) throw new Error('Mỗi mục cần text');
    return lintOne(rulesOf(it), it);
  });
  const count = (lv: Violation['level']) => items.reduce((n, r) => n + r.violations.filter((v) => v.level === lv).length, 0);
  return { domain: m.domain?.scope ?? BASE, ok: items.every((r) => r.ok), errors: count('lỗi'), warnings: count('cảnh báo'), items };
}
