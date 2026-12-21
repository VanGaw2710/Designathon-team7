'use client';

import { useState } from 'react';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';

// DỰNG: dữ liệu giỏ hàng mẫu
const ITEMS = [
  { id: 'ip16', name: 'iPhone 16 Pro Max 256GB', price: '30.990.000đ' },
  { id: 'apw', name: 'Apple Watch Series 10 GPS', price: '10.490.000đ' },
  { id: 'app', name: 'AirPods Pro 2 USB-C', price: '5.990.000đ' },
];

export function Demo() {
  const [picked, setPicked] = useState<string[]>(['ip16']);
  const all = picked.length === ITEMS.length;
  const some = picked.length > 0 && !all;
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-zen-2xl border zen-border-neutral_pale p-4" data-id="cart-select">
      <Checkbox
        label={`Chọn tất cả (${ITEMS.length})`}
        bold
        checked={all}
        indeterminate={some}
        onChange={() => setPicked(all ? [] : ITEMS.map((i) => i.id))}
        dataId="cart-select-all"
      />
      <div className="h-px bg-(color:--zen-border-color-neutral_pale)" />
      {ITEMS.map((it) => (
        <Checkbox key={it.id} label={it.name} caption={it.price} checked={picked.includes(it.id)} onChange={() => toggle(it.id)} dataId={`cart-select-${it.id}`} />
      ))}
    </div>
  );
}

export function States() {
  return (
    <div className="grid grid-cols-3 gap-x-10 gap-y-4">
      <Checkbox aria-label="Chưa chọn" />
      <Checkbox aria-label="Đã chọn" defaultChecked />
      <Checkbox aria-label="Lưng chừng" indeterminate />
      <Checkbox aria-label="Chưa chọn disabled" disabled />
      <Checkbox aria-label="Đã chọn disabled" disabled defaultChecked />
      <Checkbox aria-label="Lưng chừng disabled" disabled indeterminate />
    </div>
  );
}

export function Content() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Checkbox label="Tôi đồng ý với điều khoản sử dụng" caption="Vui lòng tick để tiếp tục thanh toán." />
      <Checkbox label="Xuất hoá đơn công ty" bold defaultChecked />
      <Checkbox label="Nhận tin khuyến mãi qua Zalo" labelPosition="start" className="w-full" defaultChecked />
      <Checkbox label="Bảo hành mở rộng (đã hết hạn)" disabled />
    </div>
  );
}
