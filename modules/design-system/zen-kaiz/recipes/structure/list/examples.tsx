'use client';

import { useState } from 'react';
import { List, type ListRow } from '@zen/recipes/structure/list/List';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { IconFileDocLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const PEOPLE: ListRow[] = [
  { id: 'mai', title: 'Mai Trần', subtitle: 'PO · nhóm Tìm kiếm', leading: <Avatar src="/zen/avatars/4.webp" name="Mai Trần" />, group: 'Nhóm sản phẩm' },
  { id: 'tung', title: 'Tùng Lê', subtitle: 'Designer', leading: <Avatar src="/zen/avatars/19.webp" name="Tùng Lê" />, group: 'Nhóm sản phẩm' },
  { id: 'ngan', title: 'Ngân Phạm', subtitle: 'Dev front-end', leading: <Avatar src="/zen/avatars/20.webp" name="Ngân Phạm" />, group: 'Nhóm kỹ thuật' },
  { id: 'khoa', title: 'Khoa Võ', subtitle: 'Dev back-end · nghỉ phép', leading: <Avatar name="Khoa Võ" tone="teal" />, group: 'Nhóm kỹ thuật', disabled: true },
];

/** Chọn nhiều người duyệt, có nhóm — phím ↑ ↓ đi giữa các hàng */
export function Demo() {
  const [picked, setPicked] = useState<string[]>(['mai']);
  return (
    <div className="flex w-full max-w-md flex-col gap-2" data-id="list-demo">
      <List selection="multiple" value={picked} onValueChange={setPicked} items={PEOPLE} label="Chọn người duyệt" dataId="list-demo-people" />
      <p className="px-3 text-zen-body_sm zen-object-tertiary" data-id="list-demo-count">Đã chọn {picked.length} người</p>
    </div>
  );
}

const SCREENS: ListRow[] = [
  { id: 'home', title: 'Trang chủ', subtitle: '390 × 844 · 3 ghi chú', trailing: <Badge size="sm" tone="green" variant="subtle">Xong</Badge> },
  { id: 'plp', title: 'Danh mục', subtitle: '390 × 844', trailing: <Badge size="sm" tone="orange" variant="subtle">Đang dựng</Badge> },
  { id: 'pdp', title: 'Chi tiết sản phẩm', subtitle: '390 × 844 · 1 ghi chú', trailing: <Badge size="sm" tone="orange" variant="subtle">Đang dựng</Badge> },
];

/** Chọn 1 + kẻ dòng · danh sách tĩnh (không bấm) */
export function Selection() {
  const [one, setOne] = useState('plp');
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-4" data-id="list-selection">
      <div className="flex flex-col gap-1">
        <span className="px-3 text-zen-body_sm zen-object-tertiary">selection=&quot;single&quot; · divided</span>
        <List selection="single" value={one} onValueChange={setOne} items={SCREENS} divided label="Chọn màn" dataId="list-single" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="px-3 text-zen-body_sm zen-object-tertiary">selection=&quot;none&quot; (tĩnh)</span>
        <List items={SCREENS} label="Danh sách màn" dataId="list-static" />
      </div>
    </div>
  );
}

/** Đang tải · rỗng (mặc định) · rỗng có EmptyState */
export function States() {
  const [state, setState] = useState('loading');
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-id="list-states">
      <Segmented
        value={state}
        onChange={setState}
        options={[
          { value: 'loading', label: 'Đang tải' },
          { value: 'empty', label: 'Rỗng' },
          { value: 'empty-custom', label: 'Rỗng + EmptyState' },
        ]}
      />
      <div className="rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2">
        <List
          items={[]}
          loading={state === 'loading' ? 3 : false}
          empty={state === 'empty-custom' ? <EmptyState size="sm" icon={IconFileDocLine} title="Chưa có ghi chú" description="Ghi chú QC sẽ hiện ở đây." actions={<Button size="sm" level="tertiary">Thêm ghi chú</Button>} /> : undefined}
          label="Ghi chú"
          dataId="list-states-list"
        />
      </div>
    </div>
  );
}
