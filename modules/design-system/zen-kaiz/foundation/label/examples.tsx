'use client';

import { Label } from '@zen/foundation/label/Label';

export function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2" data-id="label-demo">
      <Label htmlFor="label-demo-input" required description="Dùng để đặt tên thư mục dự án">
        Tên dự án
      </Label>
      <input
        id="label-demo-input"
        placeholder="Bấm vào nhãn phía trên để focus ô này"
        className="h-(--size-zen-input_md) rounded-zen-input_md bg-(--zen-bg-color-input) px-(--spacing-zen-input-x_md) text-zen-body_md zen-object-primary placeholder:zen-object-placeholder"
        data-id="label-demo-input"
      />
    </div>
  );
}

export function Variants() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2" data-id="label-variants">
      <Label>Mặc định</Label>
      <Label required>Bắt buộc</Label>
      <Label optional>Ghi chú</Label>
      <Label optional="(tuỳ chọn)">Nhãn optional tự đặt chữ</Label>
      <Label description="Tối đa 60 ký tự">Có mô tả</Label>
      <Label disabled>Disabled</Label>
      <Label size="md" required>
        Size md
      </Label>
      <Label size="sm" required>
        Size sm (mặc định)
      </Label>
    </div>
  );
}
