/**
 * DỰNG — 1 trang docs ZEN trong vùng nội dung tab Design System. Chuyển từ ~/ZEN-KAIZ-DS/src/app/docs/[slug]/page.tsx,
 * bỏ DocsShell (khung workspace thay thế). Server component: mỗi section = DocSection (render · Mô tả / Code dưới — Z8),
 * example nạp ở client theo slug (DocExample — KHÔNG import loaders ở đây, xem DocExample). Phải: mục lục "Trong trang này" = OutlineNav ZEN (Z8, thay Toc riêng của lớp docs — scroll-spy cũ chọn sai mục).
 * Đầu trang: nút mode token (SettingsPanel của ZEN).
 * DS v2 (2026-11-29, D14 — PLAN §5.11 C): trang `kind: component` → DsComponentArticle (bố cục của thầy: import · Tổng quan | Properties ·
 * preview + Inspect phải, bỏ "Trong trang này"). Trang Bắt đầu / Foundation giữ nguyên trang ZEN dưới đây.
 * 2026-12-15 (plan-dmx-docs D6): khung trang (breadcrumb · tiêu đề · mục lục phải · Trước / Tiếp) tách ra DsDocPage, dùng chung ĐMX.
 */
import { Icon } from '@zen/foundation/icon/Icon';
import { IconLinkExternalLine } from '@zen/foundation/icon/icons';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { DocSection } from '@zen/docs/DocSection';
import { SettingsPanel } from '@zen/docs/SettingsPanel';
import type { DocEntry } from '@zen/docs/data/types';
import { DocExample } from '@zen/snowflake/workspace/doc-example/DocExample';
import { DsDocPage } from '@zen/snowflake/workspace/ds-doc-page/DsDocPage';
import { DsComponentArticle, type DsDocsKit } from '@zen/snowflake/workspace/ds-component-article/DsComponentArticle';
import { componentDocs } from '@zen/docs/data/component-docs.generated';
import { registry } from '@zen/docs/data/registry.generated';
import { ZEN_DOC_TIERS } from '@/lib/ds-nav';
import { previewHref } from '@/lib/ds-preview';
import { getDsGuide } from '@/lib/store/ds-guide';

const KIND = { start: 'Bắt đầu', foundation: 'Foundation', component: 'Components' } as const;

const ZEN_KIT: DsDocsKit = {
  name: 'ZEN',
  tiers: ZEN_DOC_TIERS,
  propsNote: 'Sinh từ TypeScript của component (kiểu · mặc định ở destructuring · JSDoc) — đổi code ZEN rồi sync là bảng tự đổi.',
  settings: true,
};

export type DocsArticleProps = {
  lib: string;
  libLabel: string;
  entry: DocEntry;
  prev?: Pick<DocEntry, 'slug' | 'name'>;
  next?: Pick<DocEntry, 'slug' | 'name'>;
  dataId?: string;
};

/** Trang component ZEN: đọc doc + hướng dẫn AID lúc request, ví dụ chạy thẳng trong trang */
async function ZenComponentArticle({ entry: e, ...rest }: DocsArticleProps) {
  const { guide, file, issues } = await getDsGuide(rest.lib, e.slug);
  return (
    <DsComponentArticle
      {...rest}
      entry={e}
      kit={ZEN_KIT}
      doc={componentDocs[e.slug]}
      guide={guide}
      guideFile={file}
      guideIssues={issues}
      preview={{ id: 'Demo', src: previewHref(rest.lib, e.slug) }}
      renderExample={(s) => <DocExample slug={e.slug} id={s.id} />}
      nameOf={(slug) => registry.find((x) => x.slug === slug && x.kind === 'component')?.name}
    />
  );
}

export function DocsArticle({ lib, libLabel, entry: e, prev, next, dataId = 'design-system-doc' }: DocsArticleProps) {
  if (e.kind === 'component') return <ZenComponentArticle lib={lib} libLabel={libLabel} entry={e} prev={prev} next={next} dataId={dataId} />;
  const toc = e.sections.map((s) => ({ id: s.id, title: s.title }));

  return (
    <DsDocPage
      lib={lib}
      slug={e.slug}
      crumbs={[libLabel, KIND[e.kind]]}
      title={e.name}
      lead={e.description && <p className="mt-2 max-w-2xl text-zen-body_lg zen-object-secondary">{e.description}</p>}
      actions={<SettingsPanel />}
      headerExtra={
        <>
          <div data-id={`${dataId}-meta`} className="mt-4 flex flex-wrap gap-2 text-zen-body_sm">
            {e.level && <span className="rounded-zen-pill zen-bg-neutral_subtle px-2.5 py-0.5 font-zen-medium">{e.level}</span>}
            {e.figma && <span className="rounded-zen-pill border zen-border-neutral_subtle px-2.5 py-0.5 zen-object-secondary">Figma: {e.figma}</span>}
            {e.sections.length > 0 && <span className="rounded-zen-pill border zen-border-neutral_subtle px-2.5 py-0.5 zen-object-secondary">{e.sections.length} section</span>}
          </div>
          {e.notice && (
            <a
              href={e.notice.href}
              target="_blank"
              rel="noopener noreferrer"
              data-id={`${dataId}-notice`}
              className="group/notice mt-6 flex w-full items-center gap-4 rounded-zen-3xl border zen-border-brand-primary_subtle zen-bg-brand-primary_subtle p-4 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-brand-primary_subtle_hover"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-zen-2xl zen-bg-layer-2 shadow-zen-bottom_01">
                <ZenLogo size={24} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-zen-heading_4 font-zen-semibold zen-object-primary">{e.notice.title}</span>
                  {e.notice.badge && <span className="rounded-zen-pill zen-bg-layer-2 px-2 py-0.5 text-zen-body_sm font-zen-medium zen-object-brand-primary">{e.notice.badge}</span>}
                </span>
                <span className="text-zen-body_md zen-object-secondary">{e.notice.text}</span>
              </span>
              <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-zen-pill zen-bg-brand-primary px-4 text-zen-button_md font-zen-semibold zen-object-onbrand transition-colors duration-(--transition-duration-zen-fast) group-hover/notice:zen-bg-brand-primary_hover">
                {e.notice.label}
                <Icon glyph={IconLinkExternalLine} size={16} />
              </span>
            </a>
          )}
        </>
      }
      toc={toc}
      prev={prev}
      next={next}
      dataId={dataId}
    >
      {e.overviewHtml && !e.sections.length && <div className="zen-prose mb-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: e.overviewHtml }} />}

      <div className="flex flex-col gap-12">
        {e.sections.map((s, idx) => {
          const ruleHtml = idx === 0 && e.overviewHtml ? e.overviewHtml + '<hr/>' + s.ruleHtml : s.ruleHtml;
          return (
            <DocSection key={s.id} id={s.id} index={idx} title={s.title} ruleHtml={ruleHtml} code={s.code} defaultPanel={null}>
              <DocExample slug={e.slug} id={s.id} />
            </DocSection>
          );
        })}
      </div>
    </DsDocPage>
  );
}
