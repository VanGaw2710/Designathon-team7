'use client';

import { useState } from 'react';
import { Radio, RadioGroup } from '@zen/foundation/radio/Radio';

export function Demo() {
  const [v, setV] = useState('home');
  return (
    <div className="w-full max-w-sm rounded-zen-2xl border zen-border-neutral_pale p-4">
      <RadioGroup label="Hình thức nhận hàng" value={v} onChange={setV} dataId="checkout-delivery">
        <Radio value="home" label="Giao tận nơi" caption="Miễn phí · Dự kiến thứ 6, 07/11" />
        <Radio value="store" label="Nhận tại siêu thị" caption="Có hàng tại 12 siêu thị gần bạn" />
        <Radio value="fast" label="Giao nhanh 2 giờ" caption="+30.000đ · Nội thành TP.HCM" />
      </RadioGroup>
    </div>
  );
}

export function States() {
  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-4">
      <Radio value="a" name="st1" aria-label="Chưa chọn" />
      <Radio value="b" name="st2" aria-label="Đã chọn" defaultChecked />
      <Radio value="c" name="st3" aria-label="Chưa chọn disabled" disabled />
      <Radio value="d" name="st4" aria-label="Đã chọn disabled" disabled defaultChecked />
    </div>
  );
}

export function Layout() {
  const [pay, setPay] = useState('cod');
  const [lang, setLang] = useState('vi');
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <RadioGroup label="Thanh toán" orientation="horizontal" value={pay} onChange={setPay}>
        <Radio value="cod" label="Tiền mặt" />
        <Radio value="card" label="Thẻ" />
        <Radio value="qr" label="QR" />
      </RadioGroup>
      <RadioGroup label="Ngôn ngữ" value={lang} onChange={setLang}>
        <Radio value="vi" label="Tiếng Việt" labelPosition="start" />
        <Radio value="en" label="English" labelPosition="start" />
      </RadioGroup>
    </div>
  );
}
