'use client';

import { useState } from 'react';
import { FlowViewerTemplate } from '@zen/templates/flow-viewer-template/FlowViewerTemplate';
import { List } from '@zen/recipes/structure/list/List';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Badge } from '@zen/foundation/badge/Badge';
import { IconInfoCircleLine, IconLinkExternalLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock: 4 màn mobile 390 × 844 */
const SCREENS = [
  { id: 'home', title: 'Trang chủ', subtitle: 'Xong' },
  { id: 'plp', title: 'Danh mục', subtitle: 'Đang dựng' },
  { id: 'pdp', title: 'Chi tiết sản phẩm', subtitle: 'Đang dựng' },
  { id: 'cart', title: 'Giỏ hàng', subtitle: 'Chưa làm' },
];
const W = 390;
const H = 844;
const GAP = 80;

/** Trang xem luồng: cột màn · canvas chấm (cuộn = pan, Ctrl/Cmd + cuộn = zoom) · toolbar mode giữa trên · inspector */
export function Demo() {
  const [picked, setPicked] = useState('plp');
  const [mode, setMode] = useState('view');
  const [info, setInfo] = useState(false);
  const screen = SCREENS.find((s) => s.id === picked)!;
  return (
    <div className="w-[64rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale" data-id="flow-viewer-template-demo">
      <FlowViewerTemplate
        className="h-140"
        compactBelow={720}
        panelHeader={<div className="text-zen-subheading zen-object-primary">Mua hàng</div>}
        panel={<List label="Màn" selection="single" value={picked} onValueChange={setPicked} items={SCREENS} dataId="flow-viewer-template-demo-screens" />}
        contentSize={{ w: SCREENS.length * W + (SCREENS.length - 1) * GAP, h: H + 40 }}
        toolbar={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'view', label: 'Xem' }, { value: 'note', label: 'Ghi chú' }, { value: 'dev', label: 'Dev' }]} />}
        actions={
          <>
            <IconButton icon={IconInfoCircleLine} label="Thông tin luồng" size="sm" level={info ? 'secondary' : 'flat'} onClick={() => setInfo((o) => !o)} dataId="flow-viewer-template-demo-info" />
            <IconButton icon={IconLinkExternalLine} label="Mở tab mới" size="sm" level="flat" dataId="flow-viewer-template-demo-open" />
          </>
        }
        inspector={<p className="text-zen-body_sm zen-object-tertiary">Đang xem: {screen.title} · {screen.subtitle}</p>}
        inspectorTitle="Thông tin luồng"
        inspectorOpen={info}
        onInspectorOpenChange={setInfo}
        dataId="flow-viewer-template-demo-page"
      >
        {SCREENS.map((s, i) => (
          <div key={s.id} data-id={`flow-viewer-template-demo-frame-${s.id}`} className="absolute flex flex-col gap-2" style={{ left: i * (W + GAP), top: 0, width: W }}>
            <div className="flex items-center gap-2 text-zen-subheading zen-object-primary">
              {s.title}
              <Badge tone={s.id === picked ? 'accent' : 'neutral'}>{s.subtitle}</Badge>
            </div>
            <button
              type="button"
              aria-label={`Chọn ${s.title}`}
              onClick={() => setPicked(s.id)}
              className={`rounded-zen-3xl border zen-bg-layer-3 shadow-zen-bottom_02 ${s.id === picked ? 'zen-border-brand-primary' : 'zen-border-neutral_pale'}`}
              style={{ height: H, width: W }}
            />
          </div>
        ))}
      </FlowViewerTemplate>
    </div>
  );
}
