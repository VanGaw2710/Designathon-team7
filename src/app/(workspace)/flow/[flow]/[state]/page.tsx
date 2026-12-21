import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FlowViewer } from '@zen/snowflake/workspace/flow-viewer/FlowViewer';
import { getFlows } from '@/lib/store/flows';
import { stateLabel } from '@/lib/flow-nav';
import { flowGraph } from '@/lib/flow-graph';
import { getNotes } from '@/lib/store/notes';
import { getLibrary } from '@/lib/store/project';
import { getShots } from '@/lib/store/shots';

type Params = { flow: string; state: string };

async function load(params: Promise<Params>) {
  const { flow: flowId, state: stateId } = await params;
  const flows = await getFlows();
  const flow = flows.find((f) => f.id === flowId);
  const si = flow ? flow.states.findIndex((s) => s.id === stateId) : -1;
  return { flows, flow, state: flow?.states[si], no: si + 1 };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { flow, state, no } = await load(params);
  // v3: số trong flow ("2. Xác nhận đơn hàng"), bỏ mã "1.2"
  return { title: state && flow ? `${stateLabel(no, state.title)} · ${flow.title}` : 'Flow viewer' };
}

/**
 * Trang 1 màn của Flow viewer: canvas riêng, 1 iframe tương tác + hàng điều khiển cố định + toolbar 4 mode (Default · Note · Comment · Dev).
 * Side panel ở flow/layout.tsx · cột phải (Inspect / Thông tin luồng) ở flow/[flow]/layout.tsx — đổi màn chỉ dựng lại phần này.
 */
export default async function FlowStatePage({ params }: { params: Promise<Params> }) {
  const { flows, flow, state, no } = await load(params);
  if (!flow || !state) notFound();
  // Thẻ Mô tả bước (plan-flow-graph G2): đồ thị cả dự án — Bước trước gồm cả đường từ luồng khác
  const graph = flowGraph(flows).get(flow.id, state.id);
  const [notes, library, shots] = await Promise.all([state.inspectable ? getNotes(flow.id, state.id) : [], getLibrary(), getShots(flow.id)]);

  return (
    <FlowViewer
      key={`${flow.id}/${state.id}`}
      dataId="flow-viewer"
      flowId={flow.id}
      flowTitle={flow.title}
      group={flow.group}
      hasOverview={!!shots}
      stateNo={no}
      state={state}
      notes={notes}
      // QC 2026-12-20 đợt 9 #9: mã yêu cầu của bước → bấm mở tài liệu đầu tiên của flow (`docs[0]`)
      step={graph ? { graph, total: flow.states.length, req: state.req, reqDoc: library.find((d) => d.id === flow.docs[0]) ?? null } : undefined}
      docs={library.map((d) => ({ id: d.id, title: d.title, href: d.href }))}
      editable={process.env.NODE_ENV === 'development'}
    />
  );
}
