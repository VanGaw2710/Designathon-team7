'use client';

import { useState } from 'react';
import { Toggle } from '@zen/foundation/toggle/Toggle';

export function Demo() {
  const [s, setS] = useState({ order: true, promo: false, dark: false });
  return (
    <div className="flex w-full max-w-sm flex-col gap-5 rounded-zen-2xl border zen-border-neutral_pale p-4" data-id="settings-notify">
      <Toggle label="Cập nhật đơn hàng" caption="Báo khi đơn được xác nhận, giao, hoàn tất" checked={s.order} onChange={(e) => setS({ ...s, order: e.target.checked })} dataId="settings-notify-order" />
      <Toggle label="Khuyến mãi & ưu đãi" caption="Tối đa 2 tin mỗi tuần" checked={s.promo} onChange={(e) => setS({ ...s, promo: e.target.checked })} dataId="settings-notify-promo" />
      <Toggle label="Thông báo bảo hành" caption="Bắt buộc với sản phẩm còn bảo hành" checked disabled readOnly />
    </div>
  );
}

export function Sizes() {
  return (
    <div className="grid grid-cols-3 items-center gap-x-10 gap-y-4">
      <Toggle size="sm" aria-label="Nhỏ tắt" />
      <Toggle size="md" aria-label="Vừa tắt" />
      <Toggle size="lg" aria-label="Lớn tắt" />
      <Toggle size="sm" aria-label="Nhỏ bật" defaultChecked />
      <Toggle size="md" aria-label="Vừa bật" defaultChecked />
      <Toggle size="lg" aria-label="Lớn bật" defaultChecked />
    </div>
  );
}

export function Themes() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Toggle labelPosition="start" label="Text-First" caption="Chữ trước, công tắc bên phải" defaultChecked />
      <Toggle labelPosition="end" label="Toggle-First" caption="Công tắc đứng trước chữ" />
      <div className="flex gap-6">
        <Toggle aria-label="Disabled tắt" disabled />
        <Toggle aria-label="Disabled bật" disabled defaultChecked />
      </div>
    </div>
  );
}
