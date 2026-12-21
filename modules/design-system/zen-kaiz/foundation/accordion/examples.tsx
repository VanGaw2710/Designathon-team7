'use client';

import { Accordion, type AccordionItem } from '@zen/foundation/accordion/Accordion';

const FAQ: AccordionItem[] = [
  { id: 'ship', title: 'Bao lâu thì tôi nhận được hàng?', content: 'Nội thành giao trong 2 giờ, tỉnh 1–3 ngày. Bạn theo dõi đơn ở mục Đơn hàng của tôi.' },
  { id: 'install', title: 'Có lắp đặt miễn phí không?', content: 'Tivi, máy lạnh, máy giặt được lắp đặt miễn phí tận nhà trong khu vực hỗ trợ, kỹ thuật viên gọi trước 30 phút.' },
  { id: 'return', title: 'Chính sách đổi trả như thế nào?', content: '1 đổi 1 trong 30 ngày nếu lỗi nhà sản xuất. Giữ hộp và phụ kiện đầy đủ để đổi nhanh hơn.' },
];

export function Demo() {
  return <Accordion items={FAQ} defaultOpen={['ship']} dataId="faq" className="max-w-2xl" />;
}

export function Box() {
  return <Accordion items={FAQ} appearance="box" type="multiple" defaultOpen={['install']} className="max-w-2xl" />;
}

export function Sizes() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <Accordion items={FAQ.slice(0, 1)} size="md" />
      <Accordion items={FAQ.slice(1, 2)} size="lg" />
      <Accordion items={FAQ.slice(2, 3)} size="xl" appearance="box" />
    </div>
  );
}
