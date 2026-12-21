import { ResearchNavPanel } from '@zen/snowflake/workspace/research-nav-panel/ResearchNavPanel';
import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import { getProject } from '@/lib/store/project';
import { TAB_LABEL } from '@/lib/tabs';
import { getResearchList } from '@/lib/store/research';
import { moduleOn } from '@/lib/store/root';
import { notFound } from 'next/navigation';

/**
 * Khung chung tab Research (D4 ô thứ 4, 2026-11-26): side panel (tìm · chủ đề · mục lục theo loại) nằm ở LAYOUT →
 * đổi mục không dựng lại panel (giữ chữ đang tìm, chủ đề đang lọc, accordion) — như tab Flow viewer.
 */
export default async function ResearchLayout({ children }: { children: React.ReactNode }) {
  if (!moduleOn('research')) notFound(); // repo tắt module research — tab ẩn khỏi rail
  const [project, entries] = await Promise.all([getProject(), getResearchList()]);
  return (
    <>
      <SidePanel dataId="research-panel" title={TAB_LABEL['research']} meta={project.name}>
        <ResearchNavPanel entries={entries} />
      </SidePanel>
      {children}
    </>
  );
}
