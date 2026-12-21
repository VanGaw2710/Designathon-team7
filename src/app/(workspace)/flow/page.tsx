import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { IconDataflow03Line } from '@zen/foundation/icon/icons';
import { TabPlaceholder } from '@zen/snowflake/workspace/tab-placeholder/TabPlaceholder';
import { getFlows } from '@/lib/store/flows';
import { getProject } from '@/lib/store/project';

export const metadata: Metadata = { title: 'Flow viewer' };

/** /flow → Tổng quan của flow đầu tiên (chưa có ảnh thì trang đó về màn đầu). Chưa có flow nào → hướng dẫn tạo modules/prototype/flows/{flow}/flow.md */
export default async function FlowPage() {
  const [project, flows] = await Promise.all([getProject(), getFlows()]);
  const first = flows.find((f) => !f.hidden);
  if (first) redirect(`/flow/${first.id}`);
  return (
    <TabPlaceholder
      tab="flow"
      project={project}
      dataId="flow"
      icon={IconDataflow03Line}
      title="Chưa có flow nào"
      description="Tạo modules/prototype/flows/{flow}/flow.md (schema: plan/PLAN-workspace.md §4) — prototype đặt trong modules/prototype/demos/."
    />
  );
}
