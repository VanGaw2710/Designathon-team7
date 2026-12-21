/**
 * GÓP Ý → LUẬT: chủ SP góp ý khi sửa chữ → AI viết thành 1 luật nháp và chọn nơi ghi (nền · domain · sub-domain).
 * CHƯA ghi gì — màn hình cho xem nháp, bấm Lưu mới ghi qua edit/rules.ts (addRule). Lời dặn AI: prompt-rule.md
 */
import { renderBundle } from '../core/bundle.ts';
import { BASE, subScope } from '../core/layout.ts';
import { loadModule, packText, today } from '../core/packs.ts';
import { oneLine, previewRule, type RuleDraft } from '../edit/rules.ts';
import { askJson, block, fence, fillPrompt, ID_IN, obj, oneOf, RULE_FIELDS, S } from '../ai/engine.ts';
import { moduleName } from './rewrite.ts';

export type DraftInput = { domain?: string | null; feedback: string; sample?: { text?: string; rewrite?: string; type?: string; subs?: string[] } };

export async function draftRule(input: DraftInput) {
  const feedback = block(input.feedback);
  if (!feedback) throw new Error('Cần góp ý để viết thành luật');
  const m = await loadModule(oneLine(input.domain) || null);
  const packs = [...m.subs, ...(m.domain ? [m.domain] : []), m.base];
  const s = input.sample ?? {};
  const subs = (s.subs ?? []).filter((x) => m.domain && m.subs.some((p) => p.scope === subScope(m.domain!.scope, x)));
  const sample = [
    s.type ? `Loại chữ: ${oneLine(s.type)}` : '',
    subs.length ? `Máy nhận câu này thuộc: ${m.subs.filter((p) => subs.some((x) => p.scope.endsWith(`/${x}`))).map((p) => p.name).join(', ')}` : '',
    s.text ? `Bản gốc:\n${fence(block(s.text))}` : '',
    s.rewrite ? `Bản AI đã sửa (chủ sản phẩm góp ý trên bản này):\n${fence(block(s.rewrite))}` : '',
  ].filter(Boolean).join('\n') || '(không có)';
  const prompt = await fillPrompt('rewrite/prompt-rule.md', {
    NAME: moduleName(m), FEEDBACK: feedback, SAMPLE: sample, BUNDLE: renderBundle(m, { date: today() }),
    SCOPES: packs.map((p) => `- \`${p.scope}\` — ${p.scope === BASE ? 'nền, mọi domain' : `${p.tier === 'domain' ? 'domain' : 'sub-domain'} ${p.name}: ${oneLine(packText(p, 'Phạm vi'))}`}`).join('\n'),
  });
  const schema = obj({ scope: oneOf(packs.map((p) => p.scope)), covered_by: S, rule: obj(RULE_FIELDS), note: S });
  const ai = await askJson<{ scope: string; covered_by: string; rule: RuleDraft; note: string }>(`rule-${m.domain?.scope ?? 'nen'}`, prompt, schema);
  const preview = await previewRule(ai.data.scope, ai.data.rule);
  const cov = oneLine(ai.data.covered_by).toUpperCase().match(ID_IN)?.[0];
  const covered = packs.flatMap((p) => p.rules).find((r) => r.id === cov);
  return { ...preview, covered: covered ? { id: covered.id, title: covered.title } : null, note: oneLine(ai.data.note), engine: ai.engine, ms: ai.ms };
}
