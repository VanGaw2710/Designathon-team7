/**
 * Ghi luật: kiểm luật nháp → cấp mã → chèn vào đúng file → sinh lại bản gộp. Dùng chung cho góp ý khi sửa chữ, Tạo mới, tool uxw_rule_add.
 * AI hay người viết nháp đều đi qua prepareRule: máy bỏ phần chắc chắn sai và nói rõ đã bỏ gì.
 */
import { buildBundles } from '../core/bundle.ts';
import { parseCheck, runCheck, type Check } from '../core/checks.ts';
import { BASE, domainOf, fileFor, listScopes, tierOf, type Tier } from '../core/layout.ts';
import { loadPack, resolveScope, scopeLabel, today, type Resolved } from '../core/packs.ts';
import { ID_RE, LEVELS, unquote, type Level, type Rule } from '../core/parse.ts';
import { lintOne } from '../lint/lint.ts';
import { editText } from '../../lib/store/write.ts';
import { insertRuleBlocks } from './markdown.ts';

/** Nhóm luật → chữ giữa của mã: voice V (giọng) · format F (hình thức đo được) · rules R (từ phải dùng / cấm, pháp lý, logic câu) */
export type RuleKind = 'voice' | 'format' | 'rules';
export const KIND_LETTER: Record<RuleKind, 'V' | 'F' | 'R'> = { voice: 'V', format: 'F', rules: 'R' };
export type RuleDraft = {
  file: RuleKind; title: string; level: string; applies: string[] | 'all'; why: string;
  good: string[]; bad: string[]; checks: string[]; replaces?: string[];
};

export const oneLine = (s: unknown) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const cleanList = (l: unknown) => [...new Set((Array.isArray(l) ? l : []).map((x) => unquote(oneLine(x))).filter(Boolean))];

/**
 * Kiểm + chuẩn hoá 1 luật nháp — KHÔNG ghi. `res` = luật đang áp ở scope đích, `tier` = tầng của scope đích.
 * dropped: phần máy bỏ (Soát sai cú pháp / bắt nhầm ví dụ Đúng / không bắt được ví dụ Sai · Áp cho mã lạ · Thay cho không hợp lệ)
 * warnings: phần giữ nhưng người nên xem (ví dụ Đúng vi phạm luật khác, 2 luật mâu thuẫn)
 */
export function prepareRule(draft: RuleDraft, res: Resolved, tier: Tier) {
  const dropped: string[] = [];
  const warnings: string[] = [];
  const file: RuleKind = draft.file in KIND_LETTER ? draft.file : 'rules';
  const title = oneLine(draft.title).replace(/^#+\s*/, '');
  if (!title) throw new Error('Luật thiếu tiêu đề');
  const level: Level = (LEVELS as readonly string[]).includes(oneLine(draft.level)) ? (oneLine(draft.level) as Level) : 'NÊN';
  const typeKeys = new Set(res.types.map((t) => t.key));
  let applies: string[] | 'all' = 'all';
  const asked = Array.isArray(draft.applies) ? draft.applies.map(oneLine).filter(Boolean) : [];
  if (asked.length && !asked.some((t) => /^tất cả$/i.test(t))) {
    const ok = asked.filter((t) => typeKeys.has(t));
    for (const t of asked.filter((x) => !typeKeys.has(x))) dropped.push(`Áp cho "${t}" — không có trong bảng Loại chữ`);
    applies = ok.length ? [...new Set(ok)] : 'all';
  }
  const good = cleanList(draft.good);
  let bad = cleanList(draft.bad);
  let checks: Check[] = [];
  for (const raw of cleanList(draft.checks)) {
    try {
      const c = parseCheck(raw);
      if ((c.kind === 'ban-re' || c.kind === 'need-re') && /\\b/.test(c.re.source)) {
        dropped.push(`Soát ${raw} — dùng \\b (hỏng với chữ có dấu)`);
        continue;
      }
      const hit = good.find((g) => runCheck(c, g));
      if (hit) dropped.push(`Soát ${raw} — bắt nhầm ví dụ Đúng "${hit}"`);
      else checks.push(c);
    } catch (e) {
      dropped.push((e as Error).message);
    }
  }
  if (checks.length) {
    const caught = bad.filter((b) => checks.some((c) => runCheck(c, b)));
    if (!caught.length) {
      dropped.push(`Soát ${checks.map((c) => c.raw).join(' · ')} — không bắt được ví dụ Sai nào, bỏ (luật để người / AI đọc)`);
      checks = [];
    } else if (caught.length < bad.length) {
      for (const b of bad.filter((x) => !caught.includes(x))) dropped.push(`ví dụ Sai "${b}" lọt soát — bỏ ví dụ này`);
      bad = caught;
    }
  }
  let replaces: string[] = [];
  const wanted = cleanList(draft.replaces);
  if (wanted.length) {
    if (tier === 'base') dropped.push(`Thay cho ${wanted.join(', ')} — luật nền không thay luật khác`);
    else {
      const above = new Set([...res.base.rules, ...(tier === 'sub' ? (res.domain?.rules ?? []) : [])].map((r) => r.id));
      replaces = wanted.filter((id) => above.has(id));
      for (const id of wanted.filter((x) => !above.has(x))) dropped.push(`Thay cho ${id} — không có luật này ở tầng trước`);
    }
  }
  for (const g of good)
    for (const v of lintOne(res, { text: g, type: applies === 'all' ? undefined : applies[0] }).violations)
      if (v.level === 'lỗi' && !replaces.includes(v.rule)) warnings.push(`ví dụ Đúng "${g}" vi phạm ${v.rule} (${v.message})`);
  // chiều ngược: ví dụ Đúng của luật đang áp bị soát của luật mới bắt = 2 luật mâu thuẫn (cùng loại chữ)
  const overlap = (a: string[] | 'all') => a === 'all' || applies === 'all' || a.some((t) => applies.includes(t));
  for (const r of res.rules) {
    if (replaces.includes(r.id) || !overlap(r.applies)) continue;
    const hit = r.good.find((g) => checks.some((c) => runCheck(c, g)));
    if (hit) warnings.push(`mâu thuẫn ${r.id} (${r.title}): ví dụ Đúng "${hit}" của luật đó bị soát luật mới bắt — sửa / bỏ ${r.id} trước${tier === 'base' ? '' : `, hoặc ghi Thay cho: ${r.id}`}`);
  }
  if (!good.length) warnings.push('chưa có ví dụ Đúng');
  const rule: RuleDraft & { level: Level } = { file, title, level, applies, why: oneLine(draft.why), good, bad, checks: checks.map((c) => c.raw), replaces };
  return { rule, dropped, warnings };
}

/**
 * Bộ cấp mã cho 1 prefix: số lớn nhất đang có trong CẢ kho + 1, không lấp chỗ trống.
 * Quét cả kho vì luật chuyển giữa nền ↔ domain ↔ sub-domain giữ nguyên mã (mã C-… nằm cả trong modules/).
 */
export async function idAllocator(prefix: string) {
  const max: Record<string, number> = {};
  for (const p of await Promise.all((await listScopes()).map(loadPack)))
    for (const id of [...p.rules, ...p.sources].map((x) => x.id)) {
      const m = id.match(ID_RE);
      if (m && m[1] === prefix) max[m[2]] = Math.max(max[m[2]] ?? 0, Number(m[3]));
    }
  return (letter: 'V' | 'F' | 'R' | 'S') => `${prefix}-${letter}${String((max[letter] = (max[letter] ?? 0) + 1)).padStart(2, '0')}`;
}

/** Khối luật đúng khuôn `.claude/rules/writing.md` */
export function ruleBlock(id: string, r: RuleDraft, source: string) {
  return [
    `### ${id} · ${r.title}`,
    `- Mức: ${r.level}`,
    `- Áp cho: ${r.applies === 'all' ? 'tất cả' : r.applies.join(', ')}`,
    ...(r.why ? [`- Vì sao: ${r.why}`] : []),
    ...r.good.map((g) => `- Đúng: ${g}`),
    ...r.bad.map((b) => `- Sai: ${b}`),
    ...r.checks.map((c) => `- Soát: ${c}`),
    `- Nguồn: ${source}`,
    '- Trạng thái: ĐỀ XUẤT',
    ...(r.replaces?.length ? [`- Thay cho: ${r.replaces.join(', ')}`] : []),
  ];
}

export async function assertScope(scope: string) {
  if (!(await listScopes()).includes(scope)) throw new Error(`Không có bộ luật "${scope}" — đang có: ${(await listScopes()).join(', ')}`);
}

const feedbackSource = () => `Chủ SP chốt ${today()} (góp ý khi sửa chữ)`;

/** Kiểm + cấp mã thử cho 1 luật nháp — KHÔNG ghi (đổi bộ đích / mức thì gọi lại) */
export async function previewRule(scope: string, draft: RuleDraft, source = feedbackSource()) {
  await assertScope(scope);
  const res = await resolveScope(scope);
  const { rule, dropped, warnings } = prepareRule(draft, res, tierOf(scope));
  const id = (await idAllocator((await loadPack(scope)).prefix))(KIND_LETTER[rule.file]);
  return { scope, scopeName: await scopeLabel(scope), id, file: fileFor(scope, rule.file), rule, dropped, warnings, block: ruleBlock(id, rule, source).join('\n') };
}

/** Ghi 1 luật mới (ĐỀ XUẤT — vẫn áp ngay, chủ SP duyệt sau). Lỗi khuôn → trả file cũ */
export async function addRule(scope: string, draft: RuleDraft, source?: string) {
  const p = await previewRule(scope, draft, source);
  await editText(p.file, (src) => insertRuleBlocks(src.normalize('NFC'), [p.block.split('\n')]), async () => {
    const pack = await loadPack(scope);
    const err = pack.problems.find((x) => x.level === 'error' && x.file === p.file);
    if (err) throw new Error(`${err.file}${err.line ? `:${err.line}` : ''} — ${err.message}`);
    if (!pack.rules.some((r) => r.id === p.id)) throw new Error(`Ghi xong không đọc lại được ${p.id}`);
  });
  return { id: p.id, scope, scopeName: p.scopeName, file: p.file, rule: p.rule, dropped: p.dropped, warnings: p.warnings, bundles: await buildBundles(scope) };
}

/**
 * Duyệt luật ĐỀ XUẤT → "ÁP DỤNG <ngày>". ids: mã cụ thể · hoặc scope + all: true (domain = cả các sub-domain của nó).
 * Chỉ gọi khi chủ sản phẩm đã đồng ý.
 */
export async function approve(input: { ids?: string[]; scope?: string; all?: boolean }) {
  const ids = new Set((input.ids ?? []).map((s) => s.trim()).filter(Boolean));
  if (!ids.size && !(input.scope && input.all)) throw new Error('Cần ids: [mã…], hoặc scope + all: true');
  const every = await listScopes();
  if (input.scope) await assertScope(input.scope);
  const scopes = !input.scope ? every : tierOf(input.scope) === 'domain' ? every.filter((s) => domainOf(s) === input.scope) : [input.scope];
  const date = today();
  const done: string[] = [];
  const touched = new Set<string>();
  for (const s of scopes) {
    const byFile = new Map<string, Rule[]>();
    for (const r of (await loadPack(s)).rules) if (r.proposed && (input.all || ids.has(r.id))) byFile.set(r.file, [...(byFile.get(r.file) ?? []), r]);
    for (const [file, list] of byFile) {
      await editText(file, (src) => {
        const lines = src.split('\n');
        for (const r of list) {
          const i = r.statusLine - 1;
          if (!/^\s*-\s*Trạng thái\s*:\s*ĐỀ XUẤT\s*$/.test((lines[i] ?? '').normalize('NFC'))) throw new Error(`${file}:${r.statusLine} — ${r.id} vừa đổi, chạy lại`);
          lines[i] = `- Trạng thái: ÁP DỤNG ${date}`;
        }
        return lines.join('\n');
      }, async () => {
        const again = await loadPack(s);
        const left = list.filter((r) => again.rules.find((x) => x.id === r.id)?.proposed !== false);
        if (left.length) throw new Error(`Duyệt không ăn: ${left.map((r) => r.id).join(', ')}`);
      });
      done.push(...list.map((r) => r.id));
      touched.add(domainOf(s) ?? BASE);
    }
  }
  const skipped = [...ids].filter((id) => !done.includes(id));
  // nền đổi → mọi bản gộp; chỉ domain đổi → bản của domain đó
  const bundles: string[] = [];
  for (const s of touched.has(BASE) ? [BASE] : touched) bundles.push(...(await buildBundles(s)));
  return { approved: done, date, skipped, note: skipped.length ? 'mã không có hoặc không ở trạng thái ĐỀ XUẤT' : undefined, bundles };
}
