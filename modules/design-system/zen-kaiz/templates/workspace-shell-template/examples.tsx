'use client';

import { useState } from 'react';
import { WorkspaceShellTemplate } from '@zen/templates/workspace-shell-template/WorkspaceShellTemplate';
import { CanvasViewport } from '@zen/recipes/structure/canvas-viewport/CanvasViewport';
import { List } from '@zen/recipes/structure/list/List';
import { ZenLogo } from '@zen/recipes/ui/zen-logo/ZenLogo';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import {
  IconDataflow01Line,
  IconDataflow01Solid,
  IconHome02Line,
  IconHome02Solid,
  IconLayoutRightLine,
  IconLightbulbLine,
  IconLightbulbSolid,
  IconPaletteLine,
  IconPaletteSolid,
  IconShare01Line,
} from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const TABS = [
  { id: 'overview', label: 'Tổng quan', icon: IconHome02Line, iconActive: IconHome02Solid },
  { id: 'flow', label: 'Flow', icon: IconDataflow01Line, iconActive: IconDataflow01Solid },
  { id: 'ds', label: 'Design System', icon: IconPaletteLine, iconActive: IconPaletteSolid },
  { id: 'research', label: 'Research', icon: IconLightbulbLine, iconActive: IconLightbulbSolid },
];
const FLOWS = [
  { id: 'buy', title: 'Mua hàng', subtitle: '6 màn', group: 'Khách hàng' },
  { id: 'trade', title: 'Thu cũ đổi mới', subtitle: '4 màn', group: 'Khách hàng' },
  { id: 'track', title: 'Theo dõi đơn', subtitle: '3 màn', group: 'Sau mua' },
];
const WIDTHS = { wide: 'w-[64rem]', narrow: 'w-[36rem]' } as const;

/** Khung 1 tab workspace: rail 4 tab · side panel luồng · header · canvas chấm · inspector — đổi bề rộng để thấy rail + panel thành Drawer */
export function Demo() {
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  const [tab, setTab] = useState('flow');
  const [flow, setFlow] = useState('buy');
  const [inspector, setInspector] = useState(false);
  const current = FLOWS.find((f) => f.id === flow)!;
  return (
    <div className="flex max-w-full flex-col items-start gap-3" data-id="workspace-shell-template-demo">
      <Segmented value={w} onChange={(v) => setW(v as keyof typeof WIDTHS)} options={[{ value: 'wide', label: '64rem' }, { value: 'narrow', label: '36rem' }]} />
      <div className={`${WIDTHS[w]} max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale`}>
        <WorkspaceShellTemplate
          className="h-140"
          compactBelow={720}
          tabs={TABS}
          tab={tab}
          onTabChange={setTab}
          logo={<ZenLogo variant="mark" size={28} />}
          railFooter={<Avatar name="Văn Gấu" size="sm" />}
          panelTitle="Luồng"
          panel={<List label="Luồng" selection="single" value={flow} onValueChange={setFlow} items={FLOWS} dataId="workspace-shell-template-demo-flows" />}
          title={current.title}
          actions={[{ id: 'share', label: 'Chia sẻ', icon: IconShare01Line, onSelect: () => {}, primary: true }]}
          trailing={<IconButton icon={IconLayoutRightLine} label={inspector ? 'Ẩn inspector' : 'Hiện inspector'} level={inspector ? 'secondary' : 'flat'} size="sm" onClick={() => setInspector((o) => !o)} dataId="workspace-shell-template-demo-inspector-toggle" />}
          inspector={<p className="text-zen-body_sm zen-object-tertiary">{current.subtitle} · cập nhật hôm nay</p>}
          inspectorTitle={current.title}
          inspectorOpen={inspector}
          onInspectorOpenChange={setInspector}
          dataId="workspace-shell-template-demo-shell"
        >
          <CanvasViewport className="h-full" controls={false} contentSize={{ w: 600, h: 400 }} dataId="workspace-shell-template-demo-canvas">
            <div className="grid grid-cols-3 gap-6" style={{ width: 600 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-44 rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-3 shadow-zen-bottom_01" />
              ))}
            </div>
          </CanvasViewport>
        </WorkspaceShellTemplate>
      </div>
    </div>
  );
}
