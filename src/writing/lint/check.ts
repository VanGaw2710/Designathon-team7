/**
 * MÁY KIỂM kho luật (uxw_check) — soát toàn bộ modules/ux-writing/ theo khuôn `.claude/rules/writing.md`. Không ném lỗi, trả danh sách vấn đề.
 * error = máy đọc sai / luật hỏng (phải sửa) · warn = nên sửa (thiếu nguồn, ví dụ tự mâu thuẫn, bản gộp cũ) · info = để biết
 */
import { access } from 'node:fs/promises';
import path from 'node:path';
import { getLibrary } from '../../lib/store/project.ts';
import { ROOT } from '../../lib/store/root.ts';
import { bundleScopes, bundleStatus } from '../core/bundle.ts';
import { runCheck } from '../core/checks.ts';
import { BASE_PREFIX, bundleFile, domainOf, fileFor, listScopes, PREFIX_RE, SLUG_RE, subOf, templateFile } from '../core/layout.ts';
import { loadPack, merge, type Pack } from '../core/packs.ts';
import { fold, ID_RE, letterOf, type Problem } from '../core/parse.ts';
import { lintOne } from './lint.ts';

export async function checkWriting() {
  const problems: Problem[] = [];
  const add = (level: Problem['level'], file: string, message: string, line?: number) => problems.push({ level, file, message, ...(line ? { line } : {}) });

  for (const t of ['domain', 'sub-domain', 'research'] as const)
    await access(path.join(ROOT, templateFile(t))).catch(() => add('error', templateFile(t), 'thiếu khung — Tạo mới sẽ hỏng'));

  const packs = await Promise.all((await listScopes()).map(loadPack));
  const base = packs[0];
  const domains = packs.filter((p) => p.tier === 'domain');
  const ownerOf = (p: Pack) => domains.find((d) => d.scope === domainOf(p.scope)) ?? null;
  for (const p of packs) problems.push(...p.problems);
  if (!base.types.length) add('error', fileFor(base.scope, 'format'), 'bảng "## Loại chữ" rỗng — "Áp cho" không có mã để dùng');

  /* domain: tên thư mục · tên · prefix — sub-domain: tên file · tên · keywords */
  const prefixes = new Map<string, string>();
  for (const p of packs.slice(1)) {
    const file = fileFor(p.scope, 'about');
    const slug = subOf(p.scope) ?? p.scope;
    if (!SLUG_RE.test(slug)) add('error', file, `tên "${slug}" — chữ thường không dấu, số, nối bằng -`);
    if (!p.meta.name) add('error', file, 'thiếu name');
    if (p.tier === 'sub') {
      if (!p.keywords.length && !p.glossary.length) add('warn', file, 'chưa có keywords lẫn thuật ngữ — máy không tự nhận được câu chữ thuộc sub-domain này, phải chọn tay khi sửa chữ');
      continue;
    }
    if (!PREFIX_RE.test(p.prefix) || p.prefix === BASE_PREFIX) add('error', file, `prefix "${p.prefix}" — 2–6 chữ in hoa / số, khác "C"`);
    else if (prefixes.has(p.prefix)) add('error', file, `prefix ${p.prefix} trùng với "${prefixes.get(p.prefix)}"`);
    else prefixes.set(p.prefix, p.scope);
  }

  /* nguồn */
  const sourceIds = new Set<string>();
  for (const p of packs)
    for (const s of p.sources) {
      const m = s.id.match(ID_RE);
      if (!m || m[1] !== p.prefix || m[2] !== 'S') add('error', s.file, `mã nguồn "${s.id}" phải dạng ${p.prefix}-SNN`, s.line);
      if (sourceIds.has(s.id)) add('error', s.file, `mã nguồn ${s.id} trùng`, s.line);
      sourceIds.add(s.id);
      if (!/^https?:\/\//.test(s.link) && !/chưa xác minh|nội bộ/i.test(s.link)) add('warn', s.file, `${s.id}: cột Link không phải URL (nguồn nội bộ thì ghi "nội bộ")`, s.line);
    }

  /* luật. Trong module được giữ mã C-… : luật chuyển từ nền xuống không đổi mã */
  const ruleIds = new Map<string, string>();
  for (const p of packs) {
    const owner = ownerOf(p);
    const above = [base, ...(p.tier === 'sub' && owner ? [owner] : [])]; // tầng trước
    const typeKeys = new Set([...above, p].flatMap((x) => x.types.map((t) => t.key)));
    const replacedBy = new Map<string, string>();
    for (const r of p.rules) {
      const m = r.id.match(ID_RE);
      if (!m || m[2] === 'S' || (m[1] !== p.prefix && m[1] !== BASE_PREFIX)) add('error', r.file, `mã "${r.id}" phải dạng ${p.prefix}-V/F/R + số`, r.line);
      const home = { V: 'voice', F: 'format', R: 'rules' }[letterOf(r.id) as 'V' | 'F' | 'R'];
      if (p.tier === 'base' && home && r.file !== fileFor(p.scope, home as 'voice')) add('error', r.file, `${r.id}: luật nền loại này phải nằm ở ${home}.md`, r.line);
      if (ruleIds.has(r.id)) add('error', r.file, `mã ${r.id} trùng (${ruleIds.get(r.id)})`, r.line);
      ruleIds.set(r.id, r.file);
      if (!r.keys.includes('Mức')) add('error', r.file, `${r.id}: thiếu "Mức"`, r.line);
      if (!r.keys.includes('Áp cho')) add('error', r.file, `${r.id}: thiếu "Áp cho"`, r.line);
      if (r.applies !== 'all')
        for (const t of r.applies) if (!typeKeys.has(t)) add('error', r.file, `${r.id}: Áp cho "${t}" không có trong bảng Loại chữ`, r.line);
      if (!r.why) add('warn', r.file, `${r.id}: thiếu "Vì sao"`, r.line);
      if (!r.good.length) add('warn', r.file, `${r.id}: thiếu ví dụ "Đúng"`, r.line);
      if (!r.source) add('warn', r.file, `${r.id}: thiếu "Nguồn" — luật không nguồn là luật cảm tính`, r.line);
      for (const ref of r.refs) if (!sourceIds.has(ref)) add('warn', r.file, `${r.id}: nguồn [${ref}] không có trong bảng Nguồn nào`, r.line);
      if (r.replaces.length && p.tier === 'base') add('error', r.file, `${r.id}: "Thay cho" chỉ dùng trong domain / sub-domain`, r.line);
      else
        for (const id of r.replaces) {
          if (!above.some((x) => x.rules.some((y) => y.id === id))) add('error', r.file, `${r.id}: Thay cho ${id} — không có luật này ở tầng trước (nền${p.tier === 'sub' ? ' / domain' : ''})`, r.line);
          if (replacedBy.has(id)) add('warn', r.file, `${id} bị thay 2 lần (${replacedBy.get(id)} · ${r.id})`, r.line);
          replacedBy.set(id, r.id);
        }
      // luật tự kiểm: ví dụ Đúng qua hết soát của chính nó, ví dụ Sai bị ít nhất 1 soát bắt
      for (const g of r.good) {
        const why = r.checks.map((c) => runCheck(c, g)).find(Boolean);
        if (why) add('warn', r.file, `${r.id}: ví dụ Đúng bị chính luật bắt (${why}) — "${g}"`, r.line);
      }
      if (r.checks.length)
        for (const b of r.bad) if (!r.checks.some((c) => runCheck(c, b))) add('warn', r.file, `${r.id}: ví dụ Sai lọt soát — sửa Soát hoặc ví dụ: "${b}"`, r.line);
    }

    /* bộ tự nhất quán: ví dụ Đúng + chữ "Dùng" của thuật ngữ không vi phạm luật PHẢI khác đang áp cùng (chỉ luật "tất cả" — luật theo loại chữ cần biết loại) */
    const res = merge({ base, domain: p.tier === 'base' ? null : owner, subs: p.tier === 'sub' ? [p] : [] }, p.tier === 'sub' ? [subOf(p.scope)!] : []);
    for (const r of p.rules)
      for (const g of r.good)
        for (const v of lintOne(res, { text: g }).violations)
          if (v.level === 'lỗi' && v.rule !== r.id) add('warn', r.file, `${r.id}: ví dụ Đúng "${g}" vi phạm ${v.rule} (${v.message})`, r.line);
    const seen = new Map<string, number>();
    for (const g of p.glossary) {
      if (!g.use) {
        add('error', g.file, 'dòng thuật ngữ thiếu cột "Dùng"', g.line);
        continue;
      }
      for (const a of g.avoid) {
        if (seen.has(fold(a))) add('warn', g.file, `"${a}" nằm ở cột Tránh của 2 dòng (dòng ${seen.get(fold(a))})`, g.line);
        seen.set(fold(a), g.line);
      }
      for (const v of lintOne(res, { text: g.use }).violations) if (v.level === 'lỗi') add('warn', g.file, `thuật ngữ "${g.use}" bị luật ${v.rule} cấm — sửa 1 trong 2`, g.line);
    }

    /* khung chép dở · chỗ chưa có thông tin · luật chờ duyệt */
    const file = fileFor(p.scope, 'about');
    const body = p.docs.map((d) => d.body).join('\n');
    if (/\{\{[A-Z]+\}\}/.test(body)) add('error', file, 'còn {{…}} chưa thay — khung chép thiếu bước');
    const draft = body.match(/DỰNG/g)?.length ?? 0;
    if (draft) add('warn', file, `còn ${draft} chỗ DỰNG — chưa có thông tin thật`);
    const proposed = p.rules.filter((r) => r.proposed).length;
    if (proposed) add('info', file, `${proposed}/${p.rules.length} luật ĐỀ XUẤT chưa duyệt — duyệt ở trang bộ luật, hoặc tool uxw_approve`);
  }

  /* bản gộp + tab Tổng quan */
  let hrefs = new Set<string>();
  try {
    hrefs = new Set((await getLibrary()).map((d) => d.href));
  } catch (e) {
    add('error', 'context/library.md', (e as Error).message);
  }
  for (const s of await bundleScopes()) {
    const st = await bundleStatus(s);
    if (st !== 'ok') add('warn', bundleFile(s), `${st === 'missing' ? 'chưa sinh' : 'cũ hơn file nguồn (hoặc bị sửa tay)'} — node modules/ux-writing/scripts/uxw.ts uxw_build`);
    if (!hrefs.has(bundleFile(s))) add('warn', 'context/library.md', `chưa đăng ký ${bundleFile(s)} — tab Tổng quan không thấy bộ luật này`);
  }

  const order = { error: 0, warn: 1, info: 2 } as const;
  problems.sort((a, b) => order[a.level] - order[b.level]);
  const count = (lv: Problem['level']) => problems.filter((x) => x.level === lv).length;
  return {
    ok: count('error') === 0, errors: count('error'), warnings: count('warn'),
    packs: packs.map((p) => ({
      scope: p.scope, name: p.name, prefix: p.prefix, rules: p.rules.length, proposed: p.rules.filter((r) => r.proposed).length,
      glossary: p.glossary.length, sources: p.sources.length,
    })),
    problems,
  };
}
