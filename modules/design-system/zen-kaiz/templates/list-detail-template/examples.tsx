'use client';

import { useState } from 'react';
import { ListDetailTemplate } from '@zen/templates/list-detail-template/ListDetailTemplate';
import { List } from '@zen/recipes/structure/list/List';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Badge } from '@zen/foundation/badge/Badge';
import { TextField } from '@zen/foundation/input/Input';
import { IconFileSearchLine, IconSearchMdLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock: tài liệu dự án */
const DOCS = [
  { id: 'prd', title: 'PRD — Thu cũ đổi mới', subtitle: 'Cập nhật 12/12', kind: 'PRD', body: 'Mục tiêu: khách đổi máy cũ lấy máy mới ngay tại cửa hàng, định giá trong 3 phút.' },
  { id: 'brd', title: 'BRD — Bảo hành mở rộng', subtitle: 'Cập nhật 08/12', kind: 'BRD', body: 'Phạm vi: gói bảo hành 12 tháng cho ngành điện máy, bán kèm tại quầy.' },
  { id: 'note', title: 'Biên bản họp 05/12', subtitle: 'Cập nhật 05/12', kind: 'Note', body: 'Chốt: thử nghiệm ở 20 cửa hàng khu vực phía Nam trong tháng 1.' },
];
const WIDTHS = { wide: 'w-[56rem]', narrow: 'w-[24rem]' } as const;

/** Danh sách + chi tiết — rộng 2 cột, hẹp 1 cột có nút quay lại (đổi bề rộng để xem) */
export function Demo() {
  const [w, setW] = useState<keyof typeof WIDTHS>('wide');
  const [picked, setPicked] = useState<string | undefined>('prd');
  const doc = DOCS.find((d) => d.id === picked);
  return (
    <div className="flex max-w-full flex-col items-start gap-3" data-id="list-detail-template-demo">
      <Segmented value={w} onChange={(v) => setW(v as keyof typeof WIDTHS)} options={[{ value: 'wide', label: '56rem' }, { value: 'narrow', label: '24rem' }]} />
      <div className={`${WIDTHS[w]} max-w-full overflow-hidden rounded-zen-3xl border zen-border-neutral_pale`}>
        <ListDetailTemplate
          className="h-120"
          selected={!!doc}
          onBack={() => setPicked(undefined)}
          listHeader={<TextField leadingIcon={IconSearchMdLine} placeholder="Tìm tài liệu" size="sm" aria-label="Tìm tài liệu" dataId="list-detail-template-demo-search" />}
          list={<List label="Tài liệu" selection="single" value={picked} onValueChange={setPicked} items={DOCS.map(({ id, title, subtitle }) => ({ id, title, subtitle }))} dataId="list-detail-template-demo-list" />}
          detail={
            doc && (
              <article className="flex flex-col gap-3 p-6" data-id="list-detail-template-demo-article">
                <Badge>{doc.kind}</Badge>
                <h2 className="text-zen-heading_4 zen-object-primary">{doc.title}</h2>
                <p className="text-zen-body_md zen-object-primary">{doc.body}</p>
              </article>
            )
          }
          empty={<EmptyState icon={IconFileSearchLine} title="Chọn một tài liệu" description="Bấm một mục bên trái để xem nội dung." dataId="list-detail-template-demo-empty" />}
          dataId="list-detail-template-demo-page"
        />
      </div>
    </div>
  );
}
