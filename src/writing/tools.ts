/**
 * Danh sách tool dòng lệnh cho agent — mỗi tool chỉ gọi lại 1 hàm ở ngăn tương ứng, không chứa luật xử lý nào.
 * Chạy: node modules/ux-writing/scripts/uxw.ts <tool> '<json>'. Thêm tool = thêm 1 mục ở đây.
 */
import { buildBundles, renderBundle } from './core/bundle.ts';
import { loadModule, summaries, today } from './core/packs.ts';
import { createFromProposal, type Proposal } from './create/save.ts';
import { addRule, approve, type RuleKind } from './edit/rules.ts';
import { checkWriting } from './lint/check.ts';
import { lint } from './lint/lint.ts';

type Json = Record<string, unknown>;
export type Tool = { name: string; description: string; usage: string; run: (args: Json) => Promise<unknown> };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const strs = (v: unknown) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' ? v.split(',') : []).map((s) => s.trim()).filter(Boolean);
/** subs: không truyền = null (máy tự nhận) · [] = chỉ nền domain */
const subList = (v: unknown) => (v === undefined || v === null ? null : strs(v));

export const tools: Tool[] = [
  {
    name: 'uxw_domains',
    description: 'Liệt kê bộ luật theo tầng: nền (base) → từng domain → các sub-domain của nó, kèm phạm vi, từ khoá tự nhận, số luật, số luật chưa duyệt. Gọi đầu tiên khi chưa biết có gì.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_domains`,
    run: () => summaries(),
  },
  {
    name: 'uxw_context',
    description: 'Bộ luật đã gộp để ĐỌC TRƯỚC KHI VIẾT, dạng Markdown xếp theo tầng: nền + domain + sub-domain. domain: slug (bỏ trống = chỉ nền). subs: sub-domain của chữ sắp viết → đưa luật đầy đủ; bỏ trống = chỉ liệt kê tên + phạm vi từng sub-domain để chọn. types: lọc theo mã loại chữ (button, error…).',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_context '{"domain":"ecommerce","subs":["payments"],"types":["button","error"]}'`,
    run: async (a) => renderBundle(await loadModule(str(a.domain) || null), { date: today(), subs: strs(a.subs), types: strs(a.types) }),
  },
  {
    name: 'uxw_lint',
    description: 'Soát câu chữ theo các luật máy bắt được (từ cấm, độ dài, định dạng tiền / ngày, thuật ngữ). lỗi = vi phạm luật PHẢI · cảnh báo = luật NÊN / thuật ngữ. subs bỏ trống = máy tự nhận từng câu thuộc sub-domain nào (trả trong `subs` của mỗi câu); [] = chỉ nền + domain. Máy KHÔNG chấm giọng — soát xong vẫn tự đọc lại theo bộ luật.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_lint '{"domain":"ecommerce","items":[{"type":"button","text":"Thêm vào giỏ"},{"type":"toast","text":"Đã thêm vào giỏ hàng"}]}'`,
    run: (a) => lint({
      domain: str(a.domain) || null, subs: subList(a.subs),
      items: Array.isArray(a.items) ? (a.items as Json[]).map((it) => ({ type: str(it.type) || undefined, text: String(it.text ?? '') })) : [{ type: str(a.type) || undefined, text: String(a.text ?? '') }],
    }),
  },
  {
    name: 'uxw_check',
    description: 'Kiểm cả kho luật modules/ux-writing/: khuôn file, mã trùng, "Áp cho", "Thay cho", nguồn, ví dụ Đúng / Sai tự soát, luật vướng nhau, bản gộp cũ. Gọi sau MỌI lần sửa file luật.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_check`,
    run: () => checkWriting(),
  },
  {
    name: 'uxw_build',
    description: 'Sinh lại bản gộp modules/ux-writing/bundles/. scope bỏ trống = mọi bản. Các tool ghi luật tự gọi; chỉ cần gọi tay sau khi sửa file .md.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_build`,
    run: async (a) => ({ written: await buildBundles(str(a.scope) || undefined) }),
  },
  {
    name: 'uxw_create',
    description: 'Ghi trọn gói: domain MỚI kèm sub-domain và luật (create), hoặc thêm sub-domain / luật vào domain có sẵn (domain). Máy lọc phần sai, cấp mã, ghi 1 lần — hỏng thì trả mọi file cũ. base / mỗi sub nhận: rules [{file, title, level, applies, why, good, bad, checks, replaces, source?}] · glossary [{use, avoid, note}] · tones [{situation, voice, example}] · base thêm voice [dòng]. CHỈ gọi khi chủ sản phẩm đã đồng ý nội dung (skill uxw-create).',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_create '{"domain":"ecommerce","subs":[{"name":"Returns","scope":"Đổi trả, hoàn tiền","keywords":["đổi trả","hoàn tiền"],"rules":[…]}]}'  ·  '{"create":{"name":"Tài chính","prefix":"FIN","scope":"…"},"base":{…},"subs":[…]}'`,
    run: (a) => createFromProposal(a as Proposal),
  },
  {
    name: 'uxw_rule_add',
    description: 'Ghi 1 luật MỚI — máy cấp mã, kiểm khuôn, bỏ phần sai (trả trong dropped), ghi ĐỀ XUẤT, sinh lại bản gộp. scope: base · <domain> · <domain>/<sub>. file: voice | format | rules. level: PHẢI | NÊN. applies: ["tất cả"] hoặc mã loại chữ. CHỈ gọi khi chủ sản phẩm đã đồng ý nội dung luật.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_rule_add '{"scope":"ecommerce/services","file":"rules","title":"Gọi là đổi máy, không dùng lên đời","level":"NÊN","applies":["tất cả"],"why":"…","good":["Trợ giá đến 3.000.000đ khi đổi máy"],"bad":["Lên đời iPhone 17"],"checks":["cấm \\"lên đời\\""]}'`,
    run: (a) => addRule(str(a.scope), {
      file: (str(a.file) || 'rules') as RuleKind, title: str(a.title), level: str(a.level), applies: strs(a.applies).length ? strs(a.applies) : 'all', why: str(a.why),
      // ví dụ và lệnh soát có dấu phẩy bên trong → chỉ nhận dạng danh sách, không tách chuỗi
      good: [a.good ?? []].flat().map(String), bad: [a.bad ?? []].flat().map(String), checks: [a.checks ?? []].flat().map(String), replaces: strs(a.replaces),
    }, str(a.source) || undefined),
  },
  {
    name: 'uxw_approve',
    description: 'Duyệt luật ĐỀ XUẤT → "ÁP DỤNG <ngày>". ids: danh sách mã · hoặc scope + all: true (scope là domain = cả các sub-domain của nó). CHỈ gọi khi chủ sản phẩm đã đồng ý trong chat.',
    usage: `node modules/ux-writing/scripts/uxw.ts uxw_approve '{"ids":["EC-R01"]}'  ·  '{"scope":"ecommerce/payments","all":true}'`,
    run: (a) => approve({ ids: strs(a.ids), scope: str(a.scope) || undefined, all: a.all === true }),
  },
];
