/**
 * /design-system/{lib}/llms.txt — chỉ mục thư viện ZEN cho AI (plan-zen Z8, mẫu `llms.txt` của Astryx).
 * Văn bản thuần: mỗi component 1 dòng `tên · tầng · import · mô tả · file doc.md` + link trang docs. AI đọc file này trước rồi mở đúng doc.md.
 * Dựng từ registry đã sinh (không đọc fs lúc chạy) — đổi doc.md thì chạy `node modules/design-system/scripts/gen-docs-registry.mjs`.
 */
import { componentDocs } from '@zen/docs/data/component-docs.generated';
import { registry } from '@zen/docs/data/registry.generated';
import { DS_TIER, ZEN_DOC_TIERS } from '@/lib/ds-nav';
import { getLibraries } from '@/lib/store/libraries';

export async function GET(_req: Request, { params }: { params: Promise<{ lib: string }> }) {
  const { lib } = await params;
  const library = (await getLibraries()).find((l) => l.id === lib);
  if (!library || library.placeholder) return new Response('Không có thư viện này\n', { status: 404 });

  const base = `/design-system/${lib}`;
  const importOf = (slug: string) => componentDocs[slug]?.importCode.split('\n').find((l) => l.startsWith('import')) ?? '';
  const line = (e: (typeof registry)[number]) => {
    const imp = e.kind === 'component' ? importOf(e.slug) : '';
    return [`- [${e.name}](${base}/${e.slug}): ${e.description}`, imp && `  import: \`${imp}\``, `  doc: ${e.docPath}`].filter(Boolean).join('\n');
  };
  const comps = registry.filter((e) => e.kind === 'component');
  const out = [
    `# ${library.label} — Design System`,
    '',
    `> ${comps.length} component xếp 7 tầng (Token → Foundation → Recipe UI / Structure → Snowflake → Template). Component chỉ dùng token semantic; không hardcode hex / px.`,
    '> Đọc doc.md của component trước khi dùng: khoá `aid_*` (Dùng khi · Không dùng khi · Anatomy), Props, Do / Don\'t. Ví dụ chạy được ở `examples.tsx` cùng thư mục.',
    '',
    `Trang tổng quan: ${base}`,
    `Luật tầng: modules/design-system/${lib}/CLAUDE.md`,
    '',
    ...(['start', 'foundation'] as const).flatMap((k) => [`## ${DS_TIER[k]}`, '', ...registry.filter((e) => e.kind === k).map(line), '']),
    ...ZEN_DOC_TIERS.flatMap((t) => {
      const items = comps.filter((e) => e.tier === t.id);
      return items.length ? [`## Components · ${t.title} (${t.no})`, '', `${t.hint}.`, '', ...items.map(line), ''] : [];
    }),
  ].join('\n');

  return new Response(out, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
