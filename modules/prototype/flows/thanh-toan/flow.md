---
# DỰNG (2026-11-21) — 1 flow = 1 thư mục. Thứ tự states = thứ tự hiện ở side panel. Khung đủ field + thân: modules/prototype/flows/TEMPLATE.md
# source: thư mục prototype trong repo (modules/prototype/demos/…) hoặc URL ngoài (chỉ xem, không inspect được)
# docs: id tài liệu trong context/library.md → mục "Tài liệu liên quan" của panel "Thông tin luồng" (thân file = 3 mục khung, 2026-11-26)
# states[].path: file trong repo (modules/prototype/demos/… → phục vụ qua /proto/…, cùng origin) · cho phép ?query #hash · hoặc URL ngoài
# states[].breakpoints: chiều rộng khung thiết bị (px) — số đầu tiên là mặc định
group: Mua hàng
title: Thanh toán
source: modules/prototype/demos/thanh-toan
docs: [prd, sas, note-thanh-toan]
states:
  - id: chon-phuong-thuc
    title: Chọn phương thức thanh toán
    path: modules/prototype/demos/thanh-toan/chon-phuong-thuc.html
    breakpoints: [375, 390]
    desc: "Chọn 1 trong 4 phương thức, thông tin đã lưu không nhập lại. Mã khuyến mãi áp ngay trên màn này."
  - id: xac-nhan
    title: Xác nhận đơn hàng
    path: modules/prototype/demos/thanh-toan/xac-nhan.html
    breakpoints: [375, 390, 1440]
    desc: "Soát địa chỉ, món hàng, tổng tiền rồi Đặt hàng. Đổi phương thức bấm thẳng dòng Phương thức, không qua bước khác."
    branch: "Thanh toán có qua không"
  - id: thanh-cong
    title: Thanh toán thành công
    path: modules/prototype/demos/thanh-toan/thanh-cong.html
    breakpoints: [375, 390, 1440]
    desc: "Báo đặt hàng thành công + chi tiết đơn, nói rõ bước tiếp: mua tiếp hoặc xem đơn."
  - id: that-bai
    title: Thanh toán thất bại
    path: modules/prototype/demos/thanh-toan/that-bai.html
    breakpoints: [375, 390]
    desc: "Báo thanh toán lỗi, giữ nguyên đơn. Luôn có đường thử lại hoặc đổi phương thức — không đẩy khách về đầu luồng."
    branch: "Khách xử lý lỗi thế nào"
---

## Luồng này là gì

DỰNG — 4 màn từ lúc chọn phương thức thanh toán tới kết quả (thành công / thất bại). Người mua đi qua ngay sau khi chốt giỏ hàng.

## Mục tiêu

- Chọn phương thức trong 1 màn, không nhập lại thông tin đã lưu
- Màn kết quả nói rõ bước tiếp theo — thất bại thì có đường thử lại

## Bối cảnh · yêu cầu

DỰNG — làm theo PRD + SAS luồng thanh toán (2026-11-18 / 19). Quyết định thiết kế nằm ở Note — gắn ở `docs`, không chép lại ở đây.

## Đi tiếp

- chon-phuong-thuc → xac-nhan · Tiếp tục · @payment-continue-btn
- xac-nhan → thanh-cong · Đặt hàng thành công · @confirm-order-btn
- xac-nhan → that-bai · Thanh toán lỗi · @confirm-fail-btn
- that-bai → xac-nhan · Thử lại · @fail-primary-btn
- that-bai → chon-phuong-thuc · Đổi phương thức · @fail-secondary-btn
- thanh-cong → gio-hang/trong · Tiếp tục mua sắm · @success-primary-btn
