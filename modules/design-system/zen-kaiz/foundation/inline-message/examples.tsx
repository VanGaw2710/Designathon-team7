'use client';

import { useState } from 'react';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { Button } from '@zen/foundation/button/Button';

export function Demo() {
  const [key, setKey] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <InlineMessage key={key} tone="warning" title="Sắp hết hàng" actionLabel="Đặt trước" dismissible>
        Chỉ còn 3 sản phẩm tại kho gần bạn. Đặt trước để giữ hàng trong 24 giờ.
      </InlineMessage>
      <Button level="flat" size="sm" onClick={() => setKey((k) => k + 1)}>Hiện lại</Button>
    </div>
  );
}

export function Themes() {
  return (
    <div className="grid w-full gap-3 md:grid-cols-2">
      <InlineMessage tone="negative" title="Thanh toán thất bại">Thẻ bị từ chối, vui lòng thử phương thức khác.</InlineMessage>
      <InlineMessage tone="warning" title="Địa chỉ chưa đầy đủ">Thiếu số nhà, đơn có thể giao chậm.</InlineMessage>
      <InlineMessage tone="positive" title="Đã áp dụng mã giảm">Bạn tiết kiệm 200.000đ cho đơn này.</InlineMessage>
      <InlineMessage tone="info" title="Miễn phí lắp đặt">Áp dụng cho tivi từ 43 inch tại nội thành.</InlineMessage>
      <InlineMessage tone="neutral" title="Lưu ý">Giá đã bao gồm VAT.</InlineMessage>
      <InlineMessage tone="custom" title="Gợi ý từ trợ lý">Combo này rẻ hơn mua lẻ 350.000đ.</InlineMessage>
    </div>
  );
}

export function Content() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <InlineMessage tone="info" title="Chỉ có tiêu đề" />
      <InlineMessage tone="info">Chỉ có mô tả — dùng cho gợi ý ngắn trong form.</InlineMessage>
      <InlineMessage tone="info" title="Đủ thành phần" actionLabel="Tìm hiểu" dismissible>
        Tiêu đề + mô tả + nút hành động + nút đóng.
      </InlineMessage>
    </div>
  );
}
