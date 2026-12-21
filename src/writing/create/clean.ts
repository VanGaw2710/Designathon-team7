/**
 * MÁY LỌC bộ luật trước khi cho người xem hay ghi: bỏ phần sai khuôn, trùng, tự mâu thuẫn — và nói rõ đã bỏ gì.
 * Dùng cho cả gợi ý của AI (suggest.ts) lẫn gói luật agent đưa vào qua tool uxw_create (save.ts).
 */
import { parseCheck, phraseRe } from '../core/checks.ts';
import type { Tier } from '../core/layout.ts';
import type { Glossary, Resolved } from '../core/packs.ts';
import { fold, type Rule } from '../core/parse.ts';
import { oneLine, prepareRule, type RuleDraft } from '../edit/rules.ts';
import { lintOne } from '../lint/lint.ts';

export type Tone = { situation: string; voice: string; example: string };
export type Term = { use: string; avoid: string[]; note: string };
/** basis: luật rút từ đâu — thông lệ ngành · trang web đã đọc · câu chữ chủ SP dán */
export type Basis = 'practice' | 'page' | 'copy';
export type RawRule = RuleDraft & { basis?: Basis; source?: string };
export type RawContent = { voice?: string[]; tones?: Tone[]; glossary?: Term[]; rules?: RawRule[] };
/** conflict: vướng luật đang áp hoặc luật mới khác — màn hình không tick sẵn, người xem rồi quyết */
export type CleanRule = RuleDraft & { basis: Basis; source?: string; notes: string[]; conflict: boolean };
export type Content = { voice: string[]; tones: Tone[]; glossary: Term[]; rules: CleanRule[] };

const asRule = (r: RuleDraft, i: number): Rule => ({
  id: `MỚI-${i}`, title: r.title, scope: '', file: '', line: 0, level: r.level as Rule['level'], applies: r.applies, why: r.why, good: r.good, bad: r.bad,
  checks: r.checks.map(parseCheck), source: '', refs: [], proposed: true, approved: '', statusLine: 0, replaces: [], keys: [],
});

export function cleanContent(raw: RawContent, res: Resolved, tier: Tier): { content: Content; dropped: string[] } {
  const dropped: string[] = [];

  /* luật: đúng khuôn (prepareRule) · không trùng luật đang áp · ví dụ Đúng không phạm luật khác */
  const titles = new Set(res.rules.map((r) => fold(r.title)));
  const rules: CleanRule[] = [];
  for (const d of raw.rules ?? []) {
    let p: ReturnType<typeof prepareRule>;
    try {
      p = prepareRule(d, res, tier);
    } catch (e) {
      dropped.push((e as Error).message);
      continue;
    }
    const { rule } = p;
    if (titles.has(fold(rule.title))) {
      dropped.push(`Luật "${rule.title}" — trùng tên luật đã có`);
      continue;
    }
    const type = rule.applies === 'all' ? undefined : rule.applies[0];
    const broken = (g: string) => lintOne(res, { text: g, type }).violations.find((v) => v.level === 'lỗi' && !rule.replaces?.includes(v.rule));
    const good = rule.good.filter((g) => !broken(g));
    if (!good.length) {
      const g = rule.good[0];
      dropped.push(`Luật "${rule.title}" — ${g ? `ví dụ Đúng "${g}" phạm ${broken(g)!.rule}` : 'không có ví dụ Đúng'}`);
      continue;
    }
    titles.add(fold(rule.title));
    const clash = p.warnings.filter((w) => /^mâu thuẫn/.test(w)).map((w) => w.replace(/^m/, 'M'));
    rules.push({
      ...rule, good, basis: d.basis ?? 'practice', ...(d.source ? { source: oneLine(d.source) } : {}),
      notes: [...p.dropped.map((x) => `Máy bỏ: ${x}`), ...clash], conflict: clash.length > 0,
    });
  }

  /* thuật ngữ: từ Tránh không được là từ đang dùng ở chỗ khác, cũng không bắt nhầm câu Đúng của luật đang áp */
  const used = new Map(res.glossary.map((g) => [fold(g.use), g] as const));
  const goods = [...res.rules, ...rules].flatMap((r) => r.good);
  const glossary: Term[] = [];
  for (const g of raw.glossary ?? []) {
    const use = oneLine(g.use);
    if (!use) continue;
    const bad = lintOne(res, { text: use }).violations.find((v) => v.level === 'lỗi');
    if (used.has(fold(use)) || glossary.some((x) => fold(x.use) === fold(use))) {
      dropped.push(`Thuật ngữ "${use}" — đã có`);
      continue;
    }
    if (bad) {
      dropped.push(`Thuật ngữ "${use}" — phạm ${bad.rule}`);
      continue;
    }
    const avoid = [...new Set((g.avoid ?? []).map((a) => oneLine(a).replace(/,/g, ' ').trim()))].filter((a) => {
      const why =
        a.length < 3 ? 'quá ngắn, dễ bắt nhầm'
          : fold(a) === fold(use) ? 'trùng chính từ dùng'
            : used.has(fold(a)) ? 'đang là từ chuẩn ở bảng khác'
              : goods.some((x) => phraseRe(a).test(x.replace(phraseRe(use, 'giu'), ''))) ? 'có trong câu Đúng của luật đang áp'
                : '';
      if (why && a) dropped.push(`Thuật ngữ "${use}": bỏ từ tránh "${a}" — ${why}`);
      return !why;
    });
    const note = oneLine(g.note);
    if (avoid.length || note) glossary.push({ use, avoid, note });
  }

  /* giọng theo tình huống: câu ví dụ phải qua luật PHẢI */
  const tones: Tone[] = [];
  for (const t of raw.tones ?? []) {
    const tone = { situation: oneLine(t.situation), voice: oneLine(t.voice), example: oneLine(t.example) };
    if (!tone.situation || !tone.voice) continue;
    const bad = lintOne(res, { text: tone.example }).violations.find((v) => v.level === 'lỗi');
    if (bad) dropped.push(`Giọng "${tone.situation}" — câu ví dụ phạm ${bad.rule}`);
    else tones.push(tone);
  }

  /* các phần mới với nhau: câu Đúng của luật này bị soát của luật kia (hay thuật ngữ mới) bắt → ghi chú để người chọn */
  const fresh = rules.map(asRule);
  const own: Resolved = { ...res, rules: fresh, glossary: glossary.map((g) => ({ ...g, scope: '', file: '', line: 0 }) satisfies Glossary) };
  rules.forEach((r, i) => {
    for (const g of r.good)
      for (const v of lintOne(own, { text: g, type: r.applies === 'all' ? undefined : r.applies[0] }).violations) {
        const other = fresh.findIndex((x) => x.id === v.rule);
        if (other === i || v.rule === 'loại chữ') continue;
        r.conflict = true;
        r.notes.push(other >= 0 ? `Vướng luật mới "${rules[other].title}": câu Đúng "${g}" bị luật đó bắt` : `Câu Đúng "${g}" phạm thuật ngữ mới: ${v.message}`);
      }
  });

  return { content: { voice: (raw.voice ?? []).map(oneLine).filter(Boolean), tones, glossary, rules }, dropped };
}
