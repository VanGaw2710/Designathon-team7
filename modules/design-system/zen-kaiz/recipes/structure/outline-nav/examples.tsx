'use client';

import { useRef } from 'react';
import { Heading } from '@zen/foundation/heading/Heading';
import { OutlineNav, type OutlineItem } from '@zen/recipes/structure/outline-nav/OutlineNav';

const ITEMS: OutlineItem[] = [
  { id: 'outline-demo-muc-tieu', title: 'Mục tiêu' },
  { id: 'outline-demo-pham-vi', title: 'Phạm vi' },
  { id: 'outline-demo-trong', title: 'Trong phạm vi', level: 3 },
  { id: 'outline-demo-ngoai', title: 'Ngoài phạm vi', level: 3 },
  { id: 'outline-demo-luong', title: 'Luồng chính' },
  { id: 'outline-demo-nghiem-thu', title: 'Tiêu chí nghiệm thu' },
];

const P = 'Đoạn nội dung mẫu của tài liệu PRD để có chỗ cuộn. Mục lục bên phải sáng theo mục đang đọc, bấm một mục để cuộn mượt tới đó.';

/** Tài liệu cuộn trong khung + mục lục cột phải: cuộn thì vạch active trượt theo, bấm mục cuộn mượt tới */
export function Demo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-80 w-[36rem] gap-6 rounded-zen-md border zen-border-neutral_pale" data-id="outline-nav-demo">
      <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto p-4" data-id="outline-nav-demo-doc">
        {ITEMS.map((i) => (
          <div key={i.id} className="flex flex-col gap-2 pb-6">
            <Heading level={i.level ?? 2} size={i.level === 3 ? 'xs' : 'sm'} id={i.id} anchor>
              {i.title}
            </Heading>
            <p className="text-zen-body_md zen-object-secondary">{P}</p>
            <p className="text-zen-body_md zen-object-secondary">{P}</p>
          </div>
        ))}
      </div>
      <div className="w-44 shrink-0 py-4 pr-4">
        <OutlineNav items={ITEMS} offsetTop={0} scrollRoot={() => scrollRef.current} dataId="outline-nav-demo-nav" />
      </div>
    </div>
  );
}

/** Bản gập (đầu trang khi màn hẹp / trong panel) — hiện mục đang đọc, bấm mở danh sách */
export function Collapsible() {
  return (
    <div className="w-72" data-id="outline-nav-collapsible">
      <OutlineNav items={ITEMS} variant="collapsible" offsetTop={0} dataId="outline-nav-collapsible-nav" />
    </div>
  );
}
