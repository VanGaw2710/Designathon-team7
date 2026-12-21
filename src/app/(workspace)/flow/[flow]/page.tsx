import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { FlowOverview, type OverviewItem } from '@zen/snowflake/workspace/flow-overview/FlowOverview';
import { getFlows } from '@/lib/store/flows';
import { getShots, shotKey, shotSrc, shotStatus } from '@/lib/store/shots';

type Params = { flow: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { flow: id } = await params;
  const flow = (await getFlows()).find((f) => f.id === id);
  return { title: flow ? `Tổng quan · ${flow.title}` : 'Flow viewer' };
}

/**
 * /flow/{flow} = trang TỔNG QUAN của luồng (Flow viewer v2, 2026-11-23 user): ảnh chụp mọi màn (modules/design-system/ds-dmx/assets/shots/{flow}/, modules/prototype/scripts/flow-shots.ts),
 * bấm đúp ảnh → /flow/{flow}/{state} (1 iframe tương tác). Side panel ở flow/layout.tsx · Thông tin luồng (cột phải) ở flow/[flow]/layout.tsx.
 * Luồng CHƯA chụp ảnh → về màn đầu.
 */
export default async function FlowOverviewPage({ params }: { params: Promise<Params> }) {
  const { flow: flowId } = await params;
  const flows = await getFlows();
  const flow = flows.find((f) => f.id === flowId);
  if (!flow) notFound();
  const shots = await getShots(flow.id);
  if (!shots) redirect(`/flow/${flow.id}/${flow.states[0].id}`);
  const stale = new Set((await shotStatus(flow, shots)).stale);

  const items: OverviewItem[] = flow.states.map((s, si) => ({
    id: s.id,
    title: s.title,
    no: si + 1,
    href: `/flow/${flow.id}/${s.id}`,
    shots: Object.fromEntries(
      s.breakpoints.flatMap((bp) => {
        const sh = shots.shots[shotKey(s.id, bp)];
        return sh ? [[bp, { thumb: shotSrc(flow.id, s.id, bp, sh.v, true), full: shotSrc(flow.id, s.id, bp, sh.v), h: sh.h, at: sh.at, warn: sh.warn, cut: sh.cut, stale: stale.has(shotKey(s.id, bp)) }]] : [];
      }),
    ),
  }));

  return <FlowOverview key={flow.id} dataId="flow-overview" flowTitle={flow.title} group={flow.group} items={items} />;
}
