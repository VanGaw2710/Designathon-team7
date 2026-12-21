'use client';

import { useState } from 'react';
import { Drawer, DrawerPanel, type DrawerSize } from '@zen/foundation/drawer/Drawer';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { TextField } from '@zen/foundation/input/Input';
import { Toggle } from '@zen/foundation/toggle/Toggle';
import { IconLayoutRightLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
const ROWS = ['Trang chủ', 'Danh mục', 'Chi tiết sản phẩm', 'Giỏ hàng'];

/** Modal: sửa nhanh 1 mục — nền mờ, focus giữ trong panel, Lưu thì đóng */
export function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Trang chủ');
  const [saved, setSaved] = useState('Trang chủ');
  return (
    <div className="relative flex h-120 w-full max-w-3xl flex-col gap-3 overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-1 p-5" data-id="drawer-demo">
      <div className="flex items-center justify-between">
        <span className="text-zen-body_md font-zen-semibold" data-id="drawer-demo-name">{saved}</span>
        <Button size="sm" level="tertiary" onClick={() => setOpen(true)} dataId="drawer-demo-open">Sửa thông tin</Button>
      </div>
      <p className="text-zen-body_sm zen-object-tertiary">Drawer modal mở trong khung này (contained). Esc, bấm nền hoặc nút Đóng để thoát — focus trả về nút Sửa.</p>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        contained
        title="Sửa màn"
        description="Đổi tên hiển thị trên Flow viewer"
        footer={
          <>
            <Button size="sm" level="flat" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button size="sm" onClick={() => { setSaved(name); setOpen(false); }} dataId="drawer-demo-save">Lưu</Button>
          </>
        }
        dataId="drawer-demo-panel"
      >
        <div className="flex flex-col gap-4">
          <TextField label="Tên màn" value={name} onChange={(e) => setName(e.target.value)} />
          <Toggle label="Hiện trong mục lục" defaultChecked />
        </div>
      </Drawer>
    </div>
  );
}

/** Docked: inspector nằm cạnh nội dung, không che — trang vẫn bấm được */
export function Docked() {
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState(ROWS[0]);
  return (
    <div className="flex h-96 w-full max-w-3xl overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-1" data-id="drawer-docked">
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="text-zen-body_sm zen-object-tertiary">Chọn 1 màn để xem chi tiết</span>
          <IconButton icon={IconLayoutRightLine} label={open ? 'Ẩn inspector' : 'Hiện inspector'} level={open ? 'secondary' : 'flat'} size="sm" onClick={() => setOpen((o) => !o)} dataId="drawer-docked-toggle" />
        </div>
        {ROWS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => { setPicked(r); setOpen(true); }}
            className={`pressable rounded-zen-md px-3 py-2 text-left text-zen-body_md ${picked === r ? 'zen-bg-selected' : 'hover:zen-bg-neutral_flat_hover'}`}
          >
            {r}
          </button>
        ))}
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} mode="docked" size="sm" title={picked} description="Inspector" dataId="drawer-docked-panel">
        <dl className="flex flex-col gap-3 text-zen-body_sm">
          <div className="flex justify-between"><dt className="zen-object-tertiary">Trạng thái</dt><dd>Đang dựng</dd></div>
          <div className="flex justify-between"><dt className="zen-object-tertiary">Khổ</dt><dd>390 × 844</dd></div>
          <div className="flex justify-between"><dt className="zen-object-tertiary">Ghi chú</dt><dd>2</dd></div>
        </dl>
      </Drawer>
    </div>
  );
}

/** Ma trận tĩnh: side × size (DrawerPanel không overlay) */
export function Sizes() {
  const sizes: DrawerSize[] = ['sm', 'md', 'lg'];
  return (
    <div className="flex w-full flex-col gap-4 overflow-x-auto" data-id="drawer-sizes">
      {sizes.map((s, i) => (
        <div key={s} className={`flex h-56 rounded-zen-3xl zen-bg-layer-1 ${i % 2 ? 'justify-start' : 'justify-end'}`}>
          <DrawerPanel side={i % 2 ? 'left' : 'right'} size={s} title={`size="${s}" · side="${i % 2 ? 'left' : 'right'}"`} onClose={() => {}} footer={<Button size="sm">Lưu</Button>}>
            <p className="text-zen-body_sm zen-object-tertiary">sm 320 · md 384 · lg 512 — luôn ≤ bề rộng khung.</p>
          </DrawerPanel>
        </div>
      ))}
    </div>
  );
}

/** Demo nhỏ ở trang tổng quan component (plan-zen Z8) — panel tĩnh, không overlay */
export function Thumb() {
  return (
    <div className="flex h-72 w-full justify-end overflow-hidden rounded-zen-2xl zen-bg-overlay">
      <DrawerPanel size="sm" title="Sửa thông tin" description="Cập nhật hồ sơ khách hàng" onClose={() => {}} footer={<Button size="sm">Lưu</Button>}>
        <TextField label="Họ tên" defaultValue="Nguyễn Hoàng" />
      </DrawerPanel>
    </div>
  );
}
