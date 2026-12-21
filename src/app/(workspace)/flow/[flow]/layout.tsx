import { notFound } from 'next/navigation';
import { FlowRightColumn } from '@zen/snowflake/workspace/flow-right-column/FlowRightColumn';
import { getFlows } from '@/lib/store/flows';
import { getLibrary } from '@/lib/store/project';
import { flowInfo } from '../flow-info';

/** Cột phải "Thông tin luồng" ở layout của luồng (v2, 2026-11-23 user) — đổi màn trong luồng không dựng lại panel */
export default async function FlowIdLayout({ children, params }: { children: React.ReactNode; params: Promise<{ flow: string }> }) {
  const { flow: flowId } = await params;
  const [flows, library] = await Promise.all([getFlows(), getLibrary()]);
  const flow = flows.find((f) => f.id === flowId);
  if (!flow) notFound();
  return <FlowRightColumn info={flowInfo(flow, library)}>{children}</FlowRightColumn>;
}
