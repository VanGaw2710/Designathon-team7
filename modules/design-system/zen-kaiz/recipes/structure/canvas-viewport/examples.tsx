'use client';

import { CanvasViewport } from '@zen/recipes/structure/canvas-viewport/CanvasViewport';
import { Badge } from '@zen/foundation/badge/Badge';

/* DỰNG — dữ liệu mock: 4 màn mobile của 1 luồng, xếp ngang cách 80 */
const SCREENS = [
  { id: 'home', title: 'Trang chủ', status: 'Xong' },
  { id: 'plp', title: 'Danh mục', status: 'Đang dựng' },
  { id: 'pdp', title: 'Chi tiết sản phẩm', status: 'Đang dựng' },
  { id: 'cart', title: 'Giỏ hàng', status: 'Chưa làm' },
];
const W = 390;
const H = 844;
const GAP = 80;

export function Demo() {
  return (
    <CanvasViewport
      className="h-120 w-[40rem] max-w-full rounded-zen-xl border zen-border-neutral_pale"
      contentSize={{ w: SCREENS.length * W + (SCREENS.length - 1) * GAP, h: H + 40 }}
      label="Luồng mua hàng"
      dataId="canvas-viewport-demo"
    >
      {SCREENS.map((s, i) => (
        <div key={s.id} data-id={`canvas-viewport-demo-frame-${s.id}`} className="absolute flex flex-col gap-2" style={{ left: i * (W + GAP), top: 0, width: W }}>
          <div className="flex items-center gap-2 text-zen-subheading zen-object-primary">
            {s.title}
            <Badge>{s.status}</Badge>
          </div>
          <div className="rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-3 shadow-zen-bottom_02" style={{ height: H }} />
        </div>
      ))}
    </CanvasViewport>
  );
}
