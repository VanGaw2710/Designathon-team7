import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { nav } from '@zen/docs/data/nav.generated';
import { registry } from '@zen/docs/data/registry.generated';
import { tokens } from '@zen/docs/data/tokens.generated';
import { DsModeSwitch } from '@zen/snowflake/workspace/ds-mode-switch/DsModeSwitch';
import { PanelStats } from '@zen/snowflake/workspace/panel-stats/PanelStats';
import { libraryEntryHrefs } from '../../entry';
import { LibrarySwitch } from '@zen/snowflake/workspace/library-switch/LibrarySwitch';
import { DsNavPanel } from '@zen/snowflake/workspace/ds-nav-panel/DsNavPanel';
import { DocsArticle } from '@zen/snowflake/workspace/docs-article/DocsArticle';
import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import { zenStats, zenTiers } from '@/lib/ds-nav';
import { getLibraries } from '@/lib/store/libraries';
import { getProject } from '@/lib/store/project';
import { TAB_LABEL } from '@/lib/tabs';

type Params = { lib: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const e = registry.find((x) => x.slug === slug);
  return { title: e ? `${e.name} · Design System` : 'Design System', description: e?.description };
}

/** Tab Design System (wireframe Frame 3 `4012:99736`): side panel = mục lục docs · vùng nội dung = 1 trang docs (D8) */
export default async function DocPage({ params }: { params: Promise<Params> }) {
  const { lib, slug } = await params;
  const [project, libraries] = await Promise.all([getProject(), getLibraries()]);
  const library = libraries.find((l) => l.id === lib);
  if (!library) notFound();
  if (library.placeholder) redirect(`/design-system/${lib}`);
  const i = registry.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();

  return (
    <>
      <SidePanel
        collapsible={false} /* QC 2026-11-29 (đợt 9): tab DS không có nút thu side panel */
        dataId="design-system-panel"
        title={TAB_LABEL['design-system']} meta={project.name}
        actions={<LibrarySwitch dataId="design-system-library" libraries={libraries} active={lib} hrefs={await libraryEntryHrefs(libraries)} />}
        toolbar={<DsModeSwitch dataId="design-system-mode" libraryHref={`/design-system/${lib}`} />}
        footer={<PanelStats dataId="design-system-panel-stats" items={zenStats(registry, tokens.typography.length)} />}
      >
        <DsNavPanel tiers={zenTiers(nav, lib)} />
      </SidePanel>
      <DocsArticle
        key={slug}
        lib={lib}
        libLabel={library.label}
        entry={registry[i]}
        prev={registry[i - 1]}
        next={registry[i + 1]}
      />
    </>
  );
}
