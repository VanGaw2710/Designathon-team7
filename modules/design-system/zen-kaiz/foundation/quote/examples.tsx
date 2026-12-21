'use client';

import { Quote } from '@zen/foundation/quote/Quote';

/** Trích lời khách hàng trong ghi chú research */
export function Demo() {
  return (
    <div className="w-[30rem]" data-id="quote-demo">
      <Quote tone="accent" size="lg" author="Chị Lan, chủ shop Đà Nẵng" source="Phỏng vấn 12/11" dataId="quote-demo-quote">
        Tôi chỉ cần biết đơn nào đang trễ, mấy cái biểu đồ khác để sau cũng được.
      </Quote>
    </div>
  );
}

/** Ma trận: tone × size, có / không nguồn, trích ngắn trong câu */
export function Variants() {
  return (
    <div className="flex w-[30rem] flex-col gap-6" data-id="quote-variants">
      <Quote dataId="quote-variants-plain">Màn Giỏ hàng giữ nguyên bố cục cũ, chỉ đổi khối khuyến mãi.</Quote>
      <Quote author="PRD Giỏ hàng" source="mục 3.2" cite="https://example.com/prd#3-2" dataId="quote-variants-cite">
        Khách chưa đăng nhập vẫn xem được giỏ, chỉ bắt đăng nhập khi bấm Đặt hàng.
      </Quote>
      <Quote tone="accent" author="Anh Minh, khách mua trả góp" dataId="quote-variants-accent">
        Tôi muốn thấy tiền trả mỗi tháng trước, tổng tiền xem sau.
      </Quote>
      <p className="text-zen-body_md zen-object-secondary" data-id="quote-variants-inline">
        Khách nói <Quote variant="inline">đơn nào trễ thì báo tôi trước</Quote> nên thông báo đặt lên đầu.
      </p>
    </div>
  );
}
