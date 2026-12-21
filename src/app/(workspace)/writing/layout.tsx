import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import { WritingNavPanel } from '@/components/writing/WritingNavPanel/WritingNavPanel';
import { getProject } from '@/lib/store/project';
import { TAB_LABEL } from '@/lib/tabs';
import { writingTree } from '@/writing/view';

/** Khung tab UX Writing (module ux-writing): side panel cây bộ luật nằm ở LAYOUT — đổi trang không dựng lại panel */
export default async function WritingLayout({ children }: { children: React.ReactNode }) {
  const [project, tree] = await Promise.all([getProject(), writingTree()]);
  return (
    <>
      <SidePanel dataId="writing-panel" title={TAB_LABEL['writing']} meta={project.name}>
        <WritingNavPanel tree={tree} />
      </SidePanel>
      {children}
    </>
  );
}
