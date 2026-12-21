/**
 * DỰNG — khung 1 tab Phase 0: side panel (đầu = tên tab + tên dự án, v3 2026-11-29) + vùng nội dung trống.
 * Các phase sau thay phần thân bằng nội dung thật (PLAN §5).
 */
import type { ReactNode } from 'react';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import type { IconGlyph } from '@zen/foundation/icon/types';
import { SidePanel } from '@zen/snowflake/workspace/side-panel/SidePanel';
import type { Project } from '@/lib/store/project';
import { TAB_LABEL, type TabId } from '@/lib/tabs';

export type TabPlaceholderProps = {
  /** Tiền tố data-id — vd "overview" */
  dataId: string;
  /** Tab đang ở — tiêu đề đầu side panel */
  tab: TabId;
  /** Page (server) đọc qua getProject() rồi truyền xuống */
  project: Project;
  icon: IconGlyph;
  title: string;
  description: ReactNode;
  panel?: ReactNode;
};

export function TabPlaceholder({ dataId, tab, project, icon, title, description, panel }: TabPlaceholderProps) {
  return (
    <>
      <SidePanel dataId={`${dataId}-panel`} title={TAB_LABEL[tab]} meta={project.name}>
        {panel}
      </SidePanel>
      <main data-id={`${dataId}-content`} className="ws-float flex min-w-0 flex-1 items-center justify-center overflow-auto p-6">
        <EmptyState dataId={`${dataId}-empty`} icon={icon} title={title} description={description} />
      </main>
    </>
  );
}
