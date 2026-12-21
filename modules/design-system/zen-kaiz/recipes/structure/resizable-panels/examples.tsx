'use client';

import { useState } from 'react';
import { ResizablePanels } from '@zen/recipes/structure/resizable-panels/ResizablePanels';

function Pane({ title, note, dataId }: { title: string; note?: string; dataId?: string }) {
  return (
    <div className="flex size-full flex-col gap-1 p-4" data-id={dataId}>
      <span className="text-zen-body_md font-zen-semibold zen-object-primary">{title}</span>
      {note && <span className="text-zen-body_sm zen-object-tertiary">{note}</span>}
    </div>
  );
}

/** 3 pane ngang kiểu Flow viewer: danh sách · khung xem · inspector — cỡ được giữ khi tải lại */
export function Demo() {
  const [sizes, setSizes] = useState<number[]>([22, 53, 25]);
  return (
    <div className="flex w-[56rem] max-w-full flex-col gap-2" data-id="resizable-demo">
      <div className="h-80 overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2">
        <ResizablePanels
          defaultSizes={[22, 53, 25]}
          minSizes={[15, 30, 18]}
          maxSizes={[35, 70, 40]}
          labels={['danh sách màn', 'khung xem']}
          persistKey="docs-demo"
          onSizesChange={setSizes}
          dataId="resizable-demo-panels"
        >
          <Pane title="Danh sách màn" note="min 15% · max 35%" />
          <div className="size-full zen-bg-layer-1"><Pane title="Khung xem" note="min 30%" /></div>
          <Pane title="Inspector" note="min 18% · max 40%" />
        </ResizablePanels>
      </div>
      <p className="text-zen-body_sm zen-object-tertiary" data-id="resizable-demo-sizes">
        Cỡ hiện tại: {sizes.map((s) => `${Math.round(s)}%`).join(' · ')} — kéo tay cầm, hoặc Tab tới tay cầm rồi bấm mũi tên (Shift = 10%), Home / End, nhấp đúp để về ban đầu.
      </p>
    </div>
  );
}

/** Dọc: nội dung trên, console dưới */
export function Vertical() {
  return (
    <div className="h-80 w-[40rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2" data-id="resizable-vertical">
      <ResizablePanels direction="vertical" defaultSizes={[65, 35]} minSizes={[30, 15]} labels={['nội dung']}>
        <Pane title="Nội dung" />
        <div className="size-full zen-bg-layer-1"><Pane title="Console" note="Kéo tay cầm ngang để đổi chiều cao" /></div>
      </ResizablePanels>
    </div>
  );
}

/** Lồng: ngang ngoài, dọc trong pane phải */
export function Nested() {
  return (
    <div className="h-80 w-[48rem] max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2" data-id="resizable-nested">
      <ResizablePanels defaultSizes={[35, 65]}>
        <Pane title="Cây file" />
        <ResizablePanels direction="vertical" defaultSizes={[60, 40]}>
          <div className="size-full zen-bg-layer-1"><Pane title="Trình sửa" /></div>
          <Pane title="Xem trước" />
        </ResizablePanels>
      </ResizablePanels>
    </div>
  );
}
