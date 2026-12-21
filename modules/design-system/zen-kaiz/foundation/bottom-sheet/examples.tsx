'use client';

import { useState } from 'react';
import { BottomSheet, BottomSheetPanel, SheetActionItem } from '@zen/foundation/bottom-sheet/BottomSheet';
import { Button } from '@zen/foundation/button/Button';
import { IconCopyLine, IconEdit02Line, IconShare01Line, IconTrashLine, IconTruckLine } from '@zen/foundation/icon/icons';

const SHIPPING = ['Giao nhanh 2 giờ', 'Giao tiêu chuẩn', 'Nhận tại cửa hàng'];

export function Demo() {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(SHIPPING[0]);
  return (
    <div className="relative h-140 w-full max-w-sm overflow-hidden rounded-zen-3xl border zen-border-neutral_pale zen-bg-layer-1">
      <div className="flex flex-col gap-3 p-5">
        <p className="text-zen-body_sm zen-object-tertiary">Hình thức giao hàng</p>
        <Button level="tertiary" leadingIcon={IconTruckLine} block onClick={() => setOpen(true)}>{choice}</Button>
      </div>
      <BottomSheet
        contained
        open={open}
        onClose={() => setOpen(false)}
        title="Chọn hình thức giao"
        footer={<Button block size="lg" onClick={() => setOpen(false)}>Xác nhận</Button>}
      >
        <div className="flex flex-col gap-1">
          {SHIPPING.map((s) => (
            <SheetActionItem key={s} label={s} selected={s === choice} onClick={() => setChoice(s)} />
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

export function Modal() {
  return (
    <div className="flex w-full max-w-sm items-end overflow-hidden rounded-zen-3xl zen-bg-overlay pt-16">
      <BottomSheetPanel
        title="Địa chỉ nhận hàng"
        description="Chọn địa chỉ để xem phí giao và thời gian dự kiến."
        onClose={() => {}}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Button level="tertiary" block>Huỷ</Button>
            <Button block>Lưu</Button>
          </div>
        }
      >
        <div className="rounded-zen-lg border zen-border-neutral_subtle zen-bg-neutral_pale p-4 text-zen-body_md">
          128 Trần Quang Khải, P. Tân Định, Q.1, TP.HCM
        </div>
      </BottomSheetPanel>
    </div>
  );
}

export function Action() {
  return (
    <div className="flex w-full max-w-sm items-end overflow-hidden rounded-zen-3xl zen-bg-overlay pt-16">
      <BottomSheetPanel title="Tuỳ chọn">
        <div className="flex flex-col gap-1">
          <SheetActionItem icon={IconEdit02Line} label="Chỉnh sửa" />
          <SheetActionItem icon={IconShare01Line} label="Chia sẻ" selected />
          <SheetActionItem icon={IconCopyLine} label="Sao chép liên kết" />
          <SheetActionItem icon={IconTrashLine} label="Xoá" destructive />
        </div>
      </BottomSheetPanel>
    </div>
  );
}

/** Demo nhỏ ở trang tổng quan component (plan-zen Z8) — sheet tĩnh trên nền phủ */
export function Thumb() {
  return <Modal />;
}
