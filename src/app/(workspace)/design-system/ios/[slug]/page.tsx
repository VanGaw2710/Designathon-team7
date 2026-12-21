import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconChevronLeftLineSmall, IconChevronRightLineSmall } from '@zen/foundation/icon/icons';
import { DocSection } from '@zen/docs/DocSection';
import { DsModeSwitch } from '@zen/snowflake/workspace/ds-mode-switch/DsModeSwitch';
import { libraryEntryHrefs } from '../../entry';
import { LibrarySwitch } from '@zen/snowflake/workspace/library-switch/LibrarySwitch';
import { PanelStats } from '@zen/snowflake/workspace/panel-stats/PanelStats';
import { DsNavPanel } from '@zen/snowflake/workspace/ds-nav-panel/DsNavPanel';
import { IosDocPreview } from '@zen/snowflake/workspace/ios-doc-preview/IosDocPreview';
import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import { DS_TIER } from '@/lib/ds-nav';
import { IOS_ENTRIES, IOS_LIB, iosTiers } from '@/lib/ios-ds';
import { getLibraries } from '@/lib/store/libraries';
import { getProject } from '@/lib/store/project';
import { TAB_LABEL } from '@/lib/tabs';

type Params = { slug: string };

export function generateStaticParams() {
  return IOS_ENTRIES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const e = IOS_ENTRIES.find((x) => x.slug === slug);
  return { title: e ? `${e.name} · Design System` : 'Design System', description: e?.description };
}

/** Thư viện iOS · Device (QC 2026-11-29): cùng khung trang docs ZEN — mục lục trái · tiêu đề + mô tả · section Hiển thị | Rule | Code · Trước / Tiếp */
export default async function IosDocPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const i = IOS_ENTRIES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const e = IOS_ENTRIES[i];
  const [prev, next] = [IOS_ENTRIES[i - 1], IOS_ENTRIES[i + 1]];
  const [project, libraries] = await Promise.all([getProject(), getLibraries()]);
  const library = libraries.find((l) => l.id === IOS_LIB);
  const d = 'design-system-doc';

  return (
    <>
      <SidePanel
        collapsible={false} /* QC 2026-11-29 (đợt 9): tab DS không có nút thu side panel */
        dataId="design-system-panel"
        title={TAB_LABEL['design-system']}
        meta={project.name}
        actions={<LibrarySwitch dataId="design-system-library" libraries={libraries} active={IOS_LIB} hrefs={await libraryEntryHrefs(libraries)} />}
        toolbar={<DsModeSwitch dataId="design-system-mode" libraryHref={`/design-system/${IOS_LIB}`} />}
        footer={<PanelStats dataId="design-system-panel-stats" items={[`${IOS_ENTRIES.length} component`, `${IOS_ENTRIES.reduce((n, x) => n + x.sections.length, 0)} ví dụ`]} />}
      >
        <DsNavPanel tiers={iosTiers()} placeholder="Tìm component iOS…" />
      </SidePanel>
      <main data-id={`${d}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
        <article data-id={`${d}-${e.slug}`} className="mx-auto max-w-5xl px-8 pt-6 pb-16">
          <nav aria-label="Breadcrumb" data-id={`${d}-breadcrumb`} className="mb-3 flex items-center gap-1 text-zen-body_sm zen-object-tertiary">
            <span>{library?.label ?? 'iOS'}</span>
            <Icon glyph={IconChevronRightLineSmall} size={16} />
            <span>{DS_TIER.component}</span>
            <Icon glyph={IconChevronRightLineSmall} size={16} />
            <span className="zen-object-primary">{e.name}</span>
          </nav>
          <header data-id={`${d}-header`} className="mb-8">
            <h2 data-id={`${d}-title`} className="text-zen-heading_1 font-zen-semibold zen-object-primary">{e.name}</h2>
            <p className="mt-2 max-w-2xl text-zen-body_lg zen-object-secondary">{e.description}</p>
            <div data-id={`${d}-meta`} className="mt-4 flex flex-wrap gap-2 text-zen-body_sm">
              <span className="rounded-zen-pill zen-bg-neutral_subtle px-2.5 py-0.5 font-zen-medium">{e.level}</span>
              <span className="rounded-zen-pill border zen-border-neutral_subtle px-2.5 py-0.5 zen-object-secondary">Apple iOS</span>
            </div>
          </header>
          <div className="flex flex-col gap-12">
            {e.sections.map((s, idx) => (
              <DocSection key={s.id} id={s.id} index={idx} title={s.title} ruleHtml={s.rule} code={s.code}>
                <IosDocPreview slug={e.slug} id={s.id} />
              </DocSection>
            ))}
          </div>
          <div data-id={`${d}-pager`} className="mt-16 flex items-center justify-between gap-4 border-t zen-border-neutral_pale pt-6">
            {prev ? (
              <Link data-id={`${d}-prev`} href={`/design-system/${IOS_LIB}/${prev.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
                <Icon glyph={IconChevronLeftLineSmall} />
                <span><span className="block text-zen-body_sm zen-object-tertiary">Trước</span><span className="font-zen-medium">{prev.name}</span></span>
              </Link>
            ) : <span />}
            {next && (
              <Link data-id={`${d}-next`} href={`/design-system/${IOS_LIB}/${next.slug}`} className="flex items-center gap-2 rounded-zen-2xl px-3 py-2 text-right transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_pale">
                <span><span className="block text-zen-body_sm zen-object-tertiary">Tiếp</span><span className="font-zen-medium">{next.name}</span></span>
                <Icon glyph={IconChevronRightLineSmall} />
              </Link>
            )}
          </div>
        </article>
      </main>
    </>
  );
}
