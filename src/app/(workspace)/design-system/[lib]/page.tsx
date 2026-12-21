import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IconPaletteLine } from '@zen/foundation/icon/icons';
import { nav } from '@zen/docs/data/nav.generated';
import { registry } from '@zen/docs/data/registry.generated';
import { tokens } from '@zen/docs/data/tokens.generated';
import { DsCatalog } from '@zen/snowflake/workspace/ds-catalog/DsCatalog';
import { DsNavPanel } from '@zen/snowflake/workspace/ds-nav-panel/DsNavPanel';
import { PanelStats } from '@zen/snowflake/workspace/panel-stats/PanelStats';
import { zenStats, zenTiers } from '@/lib/ds-nav';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { DsModeSwitch } from '@zen/snowflake/workspace/ds-mode-switch/DsModeSwitch';
import { libraryEntryHrefs } from '../entry';
import { LibrarySwitch } from '@zen/snowflake/workspace/library-switch/LibrarySwitch';
import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import { getLibraries } from '@/lib/store/libraries';
import { getProject } from '@/lib/store/project';
import { TAB_LABEL } from '@/lib/tabs';

type Params = { lib: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { lib } = await params;
  const l = (await getLibraries()).find((x) => x.id === lib);
  return { title: l ? `${l.placeholder ? '' : 'Component · '}${l.label} · Design System` : 'Design System' };
}

/** /design-system/{lib}: thư viện có docs → trang tổng quan component (plan-zen Z8, mẫu Astryx /components) · placeholder → báo chưa có nội dung (D9).
 *  Rail link thẳng tới đây qua `../entry.ts` — đổi trang đầu ở đây thì đổi cả bên đó */
export default async function LibraryPage({ params }: { params: Promise<Params> }) {
  const { lib } = await params;
  const [project, libraries] = await Promise.all([getProject(), getLibraries()]);
  const library = libraries.find((l) => l.id === lib);
  if (!library) notFound();
  if (!library.placeholder)
    return (
      <>
        <SidePanel
          collapsible={false}
          dataId="design-system-panel"
          title={TAB_LABEL['design-system']} meta={project.name}
          actions={<LibrarySwitch dataId="design-system-library" libraries={libraries} active={lib} hrefs={await libraryEntryHrefs(libraries)} />}
          toolbar={<DsModeSwitch dataId="design-system-mode" libraryHref={`/design-system/${lib}`} />}
          footer={<PanelStats dataId="design-system-panel-stats" items={zenStats(registry, tokens.typography.length)} />}
        >
          <DsNavPanel tiers={zenTiers(nav, lib)} />
        </SidePanel>
        <DsCatalog lib={lib} libLabel={library.label} entries={nav} llmsHref={`/design-system/${lib}/llms.txt`} />
      </>
    );

  return (
    <>
      <SidePanel
        collapsible={false} /* QC 2026-11-29 (đợt 9): tab DS không có nút thu side panel */
        dataId="design-system-panel"
        title={TAB_LABEL['design-system']} meta={project.name}
        actions={<LibrarySwitch dataId="design-system-library" libraries={libraries} active={lib} hrefs={await libraryEntryHrefs(libraries)} />}
        toolbar={<DsModeSwitch dataId="design-system-mode" libraryHref={`/design-system/${lib}`} />}
      />
      <main data-id="design-system-content" className="ws-float flex min-w-0 flex-1 items-center justify-center overflow-auto p-6">
        <EmptyState
          dataId="design-system-empty"
          icon={IconPaletteLine}
          title={`${library.label} — chưa có nội dung`}
          description="Thư viện này mới là placeholder — chọn lại ở dropdown góc trên bên phải (ĐMX · ZEN Kaiz · iOS)."
        />
      </main>
    </>
  );
}
