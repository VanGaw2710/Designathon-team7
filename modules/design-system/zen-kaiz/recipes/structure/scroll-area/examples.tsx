'use client';

import { useState } from 'react';
import { ScrollArea } from '@zen/recipes/structure/scroll-area/ScrollArea';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Chip } from '@zen/foundation/chip/Chip';

/* DỰNG — dữ liệu mock */
const NOTES = Array.from({ length: 24 }, (_, i) => `Ghi chú QC #${i + 1} — kiểm khoảng cách và chữ trên màn ${['Trang chủ', 'Danh mục', 'Giỏ hàng'][i % 3]}`);
const TAGS = ['Tất cả', 'Điện thoại', 'Laptop', 'Tablet', 'Đồng hồ', 'Tai nghe', 'Loa', 'Phụ kiện', 'Màn hình', 'Máy in', 'Camera', 'Gia dụng'];

/** Đổi pane rồi quay lại — vị trí cuộn mỗi pane được giữ */
export function Demo() {
  const [pane, setPane] = useState('notes');
  return (
    <div className="flex w-[28rem] max-w-full flex-col gap-3" data-id="scroll-area-demo">
      <Segmented
        value={pane}
        onChange={setPane}
        options={[
          { value: 'notes', label: 'Ghi chú' },
          { value: 'log', label: 'Nhật ký' },
        ]}
      />
      <ScrollArea key={pane} persistKey={`demo-${pane}`} label={pane === 'notes' ? 'Danh sách ghi chú' : 'Nhật ký thay đổi'} className="h-72 rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2" contentClassName="flex flex-col gap-1 p-3" dataId="scroll-area-demo-pane">
        {(pane === 'notes' ? NOTES : NOTES.map((n, i) => `14/12 ${String(9 + (i % 9)).padStart(2, '0')}:${String(i * 2).padStart(2, '0')} · ${n}`)).map((n) => (
          <p key={n} className="rounded-zen-md px-3 py-2 text-zen-body_sm zen-object-secondary hover:zen-bg-neutral_flat_hover">{n}</p>
        ))}
      </ScrollArea>
      <p className="text-zen-body_sm zen-object-tertiary">Cuộn giữa chừng, đổi sang pane kia rồi quay lại — vẫn ở đúng chỗ. Tab vào vùng để cuộn bằng phím mũi tên.</p>
    </div>
  );
}

/** Ngang: hàng chip tràn, mép mờ báo còn nội dung */
export function Horizontal() {
  return (
    <ScrollArea direction="horizontal" label="Lọc theo ngành" className="w-[28rem] max-w-full" contentClassName="flex gap-2 py-1" dataId="scroll-area-horizontal">
      {TAGS.map((t, i) => (
        <Chip key={t} selected={i === 0}>{t}</Chip>
      ))}
    </ScrollArea>
  );
}

/** Cả hai chiều + không mờ mép */
export function Both() {
  return (
    <div className="grid w-[40rem] max-w-full grid-cols-2 gap-4" data-id="scroll-area-both">
      {[true, false].map((fade) => (
        <div key={String(fade)} className="flex flex-col gap-2">
          <span className="text-zen-body_sm zen-object-tertiary">fade={String(fade)}</span>
          <ScrollArea direction="both" fade={fade} className="h-48 rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-2">
            <div className="grid grid-cols-8 gap-2 p-3">
              {Array.from({ length: 64 }, (_, i) => (
                <span key={i} className="flex size-16 items-center justify-center rounded-zen-md zen-bg-neutral_pale text-zen-body_sm">{i + 1}</span>
              ))}
            </div>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}
