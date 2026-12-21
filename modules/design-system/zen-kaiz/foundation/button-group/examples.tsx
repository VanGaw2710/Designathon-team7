'use client';

import { useState } from 'react';
import { ButtonGroup } from '@zen/foundation/button-group/ButtonGroup';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { PopoverMenu } from '@zen/foundation/popover-menu/PopoverMenu';
import { IconDotsHorizontalLine, IconExpand01Line, IconZoomInLine, IconZoomOutLine } from '@zen/foundation/icon/icons';

export function Demo() {
  const [zoom, setZoom] = useState(100);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-6" data-id="bg-demo">
      <div className="flex items-center gap-3">
        <ButtonGroup attached label="Thu phóng" dataId="bg-demo-zoom">
          <IconButton icon={IconZoomOutLine} label="Thu nhỏ" size="sm" onClick={() => setZoom((z) => Math.max(25, z - 25))} />
          <Button size="sm" level="tertiary" onClick={() => setZoom(100)}>{zoom}%</Button>
          <IconButton icon={IconZoomInLine} label="Phóng to" size="sm" onClick={() => setZoom((z) => Math.min(400, z + 25))} />
        </ButtonGroup>
        <IconButton icon={IconExpand01Line} label="Vừa khung" size="sm" />
      </div>
      <ButtonGroup label="Lưu thay đổi" dataId="bg-demo-actions">
        <Button level="tertiary">Huỷ</Button>
        <Button>Lưu</Button>
      </ButtonGroup>
    </div>
  );
}

export function Variants() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2" data-id="bg-variants">
      {([false, true] as const).map((attached) => (
        <div key={String(attached)} className="flex flex-col gap-4">
          <span className="text-zen-body_sm zen-object-tertiary">attached={String(attached)}</span>
          <ButtonGroup attached={attached} label="Ngang">
            <Button level="tertiary" size="sm">Ngày</Button>
            <Button level="tertiary" size="sm">Tuần</Button>
            <Button level="tertiary" size="sm">Tháng</Button>
          </ButtonGroup>
          <ButtonGroup attached={attached} orientation="vertical" label="Dọc" className="w-40">
            <Button level="tertiary" size="sm">Trên</Button>
            <Button level="tertiary" size="sm">Giữa</Button>
            <Button level="tertiary" size="sm">Dưới</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  );
}

export function Overflow() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5" data-id="bg-overflow">
      <span className="text-zen-body_sm zen-object-tertiary">block — mobile, nút giãn đều</span>
      <ButtonGroup block label="Xác nhận">
        <Button level="tertiary">Để sau</Button>
        <Button>Đồng ý</Button>
      </ButtonGroup>
      <span className="text-zen-body_sm zen-object-tertiary">overflow=wrap · overflow=scroll (khung hẹp)</span>
      <div className="w-64 rounded-zen-2xl border border-dashed zen-border-neutral_subtle p-2">
        <ButtonGroup label="Wrap">
          {['Mới', 'Đang làm', 'Chờ duyệt', 'Xong', 'Huỷ'].map((t) => <Button key={t} level="flat" size="sm">{t}</Button>)}
        </ButtonGroup>
      </div>
      <div className="w-64 rounded-zen-2xl border border-dashed zen-border-neutral_subtle p-2">
        <ButtonGroup overflow="scroll" label="Scroll">
          {['Mới', 'Đang làm', 'Chờ duyệt', 'Xong', 'Huỷ'].map((t) => <Button key={t} level="flat" size="sm">{t}</Button>)}
        </ButtonGroup>
      </div>
      <span className="text-zen-body_sm zen-object-tertiary">Lệnh thừa gom vào nút "…"</span>
      <ButtonGroup label="Thao tác tài liệu">
        <Button level="tertiary" size="sm">Sửa</Button>
        <Button level="tertiary" size="sm">Chia sẻ</Button>
        <PopoverMenu
          label="Thêm thao tác"
          trigger={<IconButton icon={IconDotsHorizontalLine} label="Thêm" size="sm" />}
          groups={[[{ id: 'dup', label: 'Nhân bản', onSelect: () => {} }, { id: 'move', label: 'Chuyển thư mục', onSelect: () => {} }]]}
          dataId="bg-overflow-more"
        />
      </ButtonGroup>
    </div>
  );
}
