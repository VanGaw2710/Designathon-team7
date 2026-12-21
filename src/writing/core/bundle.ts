/**
 * Bản gộp: nền + domain + sub-domain xếp theo tầng trong 1 tài liệu Markdown.
 *  - AI đọc bản này khi viết lại / gợi ý luật · agent đọc qua uxw_context · người đọc ở modules/ux-writing/bundles/ (máy sinh, không sửa tay)
 * Luật bị sub-domain thay vẫn nằm ở tầng của nó kèm dòng "Ngoại lệ" — câu thuộc sub-domain khác vẫn theo luật gốc.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from '../../lib/store/root.ts';
import { createFile, editText } from '../../lib/store/write.ts';
import { BASE, bundleFile, domainOf, listDomains, subOf } from './layout.ts';
import { appliesTo, loadModule, packText, today, type Module, type Pack } from './packs.ts';
import { letterOf, type Doc, type Rule } from './parse.ts';

const tableMd = (cols: string[], rows: string[][]) =>
  [`| ${cols.join(' | ')} |`, `|${cols.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');
/** hạ heading con 1 bậc để nằm dưới heading của bản gộp */
const demote = (s: string) => s.replace(/^(#{3,})\s/gm, '#$1 ');
/** Mục máy tự dựng lại ở dưới — phần còn lại của file là mô tả, chép nguyên */
const BUILT = new Set(['', 'giọng nền', 'giọng theo tình huống', 'loại chữ', 'luật', 'thuật ngữ', 'nguồn', 'mẫu chữ thật', 'phát hiện', 'chưa xác minh', 'để dành cho luật riêng']);

function ruleMd(r: Rule, except: string[]) {
  const tag = [r.level, r.applies === 'all' ? 'tất cả' : r.applies.join(', '), r.proposed ? 'ĐỀ XUẤT — chưa duyệt' : ''].filter(Boolean).join(' · ');
  return [
    `#### ${r.id} · ${r.title}`, `- ${tag}`,
    ...(r.why ? [`- Vì sao: ${r.why}`] : []),
    ...r.good.map((g) => `- Đúng: ${g}`),
    ...r.bad.map((b) => `- Sai: ${b}`),
    ...r.checks.map((c) => `- Soát: \`${c.raw}\``),
    ...(r.source ? [`- Nguồn: ${r.source}`] : []),
    ...(r.replaces.length ? [`- Thay cho: ${r.replaces.join(', ')}`] : []),
    ...except.map((x) => `- Ngoại lệ: ${x}`),
    '',
  ];
}

/**
 * subs: slug các sub-domain cần đưa vào đầy đủ (bỏ trống = mọi sub-domain) — sub-domain còn lại chỉ liệt kê tên + phạm vi.
 * types: lọc theo loại chữ.
 */
export function renderBundle(m: Module, opts: { date: string; subs?: string[]; types?: string[] }) {
  const types = opts.types?.map((t) => t.trim()).filter(Boolean);
  const full = opts.subs ? m.subs.filter((p) => opts.subs!.includes(subOf(p.scope)!)) : m.subs;
  const rest = m.subs.filter((p) => !full.includes(p));
  const layers: { pack: Pack; title: string; note: string }[] = [
    { pack: m.base, title: 'Nền', note: 'Áp cho mọi câu chữ, mọi domain.' },
    ...(m.domain ? [{ pack: m.domain, title: `Domain ${m.domain.name}`, note: `Áp cho mọi câu chữ của ${m.domain.name}.` }] : []),
    ...full.map((p) => ({ pack: p, title: `Sub-domain ${p.name} (\`${subOf(p.scope)}\`)`, note: 'CHỈ áp cho câu chữ thuộc lĩnh vực này.' })),
  ];
  // domain thay luật nền → bỏ hẳn luật nền đó · sub-domain thay → giữ, ghi ngoại lệ
  const dropped = new Map((m.domain?.rules ?? []).flatMap((r) => r.replaces.map((id) => [id, r.id] as const)));
  const except = new Map<string, string[]>();
  for (const p of full) for (const r of p.rules) for (const id of r.replaces) except.set(id, [...(except.get(id) ?? []), `câu thuộc ${p.name} thì theo ${r.id}`]);
  const rulesOf = (p: Pack) => p.rules.filter((r) => !dropped.has(r.id) && appliesTo(r, types));
  const shown = layers.flatMap((l) => rulesOf(l.pack));
  const used = new Set(shown.flatMap((r) => r.refs));
  const errors = [m.base, ...(m.domain ? [m.domain] : []), ...m.subs].flatMap((p) => p.problems).filter((x) => x.level === 'error').length;

  const out: string[] = [];
  const push = (...l: string[]) => out.push(...l);
  push('<!-- FILE MÁY SINH (uxw_build) — KHÔNG sửa tay. Sửa file nguồn trong modules/ux-writing/base/ hoặc modules/ux-writing/domains/ rồi chạy: node modules/ux-writing/scripts/uxw.ts uxw_build -->');
  push(`# Bộ luật UX writing — ${m.domain?.name ?? 'Nền (mọi domain)'}`, '');
  push(`> **File sinh ${opts.date}** — ${layers.map((l) => `${l.title.replace(/ \(`.*`\)/, '')} ${rulesOf(l.pack).length} luật`).join(' · ')}${types?.length ? ` · lọc loại chữ: ${types.join(', ')}` : ''}.`);
  push('> Tầng sau cộng thêm vào tầng trước. Trùng ý thì tầng sau thắng (`Thay cho`), rồi tới PHẢI, rồi tới NÊN. Luật ĐỀ XUẤT chưa duyệt vẫn áp.');
  if (errors) push(`> **${errors} lỗi khuôn file** — chạy \`node modules/ux-writing/scripts/uxw.ts uxw_check\` trước khi tin bộ luật này.`);
  push('');

  const describe = (doc: Doc | undefined) => {
    for (const s of doc?.sections ?? []) {
      const t = s.lines.map((l) => l.text).join('\n').trim();
      if (t && !BUILT.has(s.title.toLowerCase())) push(`### ${s.title}`, demote(t), '');
    }
  };
  for (const { pack: p, title, note } of layers) {
    push(`## ${title}`, '', note, '');
    describe(p.docs[0]);
    const voice = packText(p, 'Giọng nền');
    if (voice) push('### Giọng nền', voice, '');
    if (p.tones.length) push('### Giọng theo tình huống', tableMd(['Tình huống', 'Giọng', 'Ví dụ'], p.tones.map((t) => [t.situation, t.voice, t.example])), '');
    const shownTypes = p.types.filter((t) => !types?.length || types.includes(t.key));
    if (shownTypes.length) push('### Loại chữ', tableMd(['Mã', 'Loại chữ', 'Ví dụ'], shownTypes.map((t) => [`\`${t.key}\``, t.name, t.example])), '');
    const rules = rulesOf(p);
    for (const [L, head] of [['V', 'Luật giọng'], ['F', 'Luật định dạng'], ['R', 'Luật viết']] as const) {
      const list = rules.filter((r) => letterOf(r.id) === L);
      if (list.length) push(`### ${head}`, '', ...list.flatMap((r) => ruleMd(r, except.get(r.id) ?? [])));
    }
    if (!rules.length) push('_Chưa có luật riêng._', '');
    if (p.glossary.length) push('### Thuật ngữ', tableMd(['Dùng', 'Tránh', 'Ghi chú'], p.glossary.map((g) => [g.use, g.avoid.join(', '), g.note])), '');
  }

  if (rest.length) {
    push('## Sub-domain khác (chưa đưa luật vào bản này)', '');
    push(tableMd(['Sub-domain', 'Phạm vi', 'Luật'], rest.map((p) => [`${p.name} (\`${subOf(p.scope)}\`)`, packText(p, 'Phạm vi').replace(/\s+/g, ' '), String(p.rules.length)])), '');
  }
  if (dropped.size) push('## Luật nền bị domain thay', '', ...[...dropped].map(([id, by]) => `- \`${id}\` → \`${by}\``), '');
  const sources = [m.base, ...(m.domain ? [m.domain] : [])].flatMap((p) => p.sources).filter((s) => used.has(s.id));
  if (sources.length) push('## Nguồn đã dẫn', '', tableMd(['Mã', 'Nguồn', 'Link'], sources.map((s) => [s.id, s.name, s.link])), '');
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

/* ---------- modules/ux-writing/bundles/ ---------- */
/** Bộ có bản gộp: nền + mỗi domain (kèm mọi sub-domain) */
export const bundleScopes = async () => [BASE, ...(await listDomains())];

const readBundle = (scope: string) => readFile(path.join(ROOT, bundleFile(scope)), 'utf8').catch(() => null);
/** Ngày sinh ghi ở đầu bản gộp đang có */
const bornOn = (text: string) => text.match(/File sinh (\d{4}-\d{2}-\d{2})/)?.[1] ?? '';

/**
 * Sinh lại bản gộp. Sửa nền → mọi bản (domain nào cũng chứa nền) · sửa domain / sub-domain → đúng bản của domain đó.
 * Luật không đổi thì giữ nguyên file, kể cả ngày sinh: chạy lại vào hôm khác không tạo thay đổi vô nghĩa trong Git
 */
export async function buildBundles(scope?: string) {
  const domain = scope ? domainOf(scope) : null;
  const files: string[] = [];
  for (const s of domain ? [domain] : await bundleScopes()) {
    const file = bundleFile(s);
    const m = await loadModule(domainOf(s));
    const cur = await readBundle(s);
    files.push(file);
    if (cur != null && renderBundle(m, { date: bornOn(cur) }) === cur) continue;
    const text = renderBundle(m, { date: today() });
    if (!(await createFile(file, text))) await editText(file, () => text, async () => undefined);
  }
  return files;
}

/** ok · missing (chưa sinh) · stale (file nguồn đổi sau lần sinh, hoặc bản gộp bị sửa tay) */
export async function bundleStatus(scope: string): Promise<'ok' | 'missing' | 'stale'> {
  const cur = await readBundle(scope);
  if (cur == null) return 'missing';
  return renderBundle(await loadModule(domainOf(scope)), { date: bornOn(cur) }) === cur ? 'ok' : 'stale';
}
