---
# DỰNG (2026-11-21) — xem chú thích schema ở modules/prototype/flows/thanh-toan/flow.md
group: Mua hàng
title: Giỏ hàng
source: modules/prototype/demos/gio-hang
docs: [brd]
states:
  - id: mac-dinh
    title: Giỏ hàng
    path: modules/prototype/demos/gio-hang/mac-dinh.html
    breakpoints: [375, 390, 1440]
  - id: trong
    title: Giỏ hàng trống
    path: modules/prototype/demos/gio-hang/trong.html
    breakpoints: [375, 390]
---

## Luồng này là gì

DỰNG — 2 màn giỏ hàng: có sản phẩm và giỏ trống. Người mua xem lại món đã chọn trước khi sang thanh toán.

## Mục tiêu

- Thấy ngay tổng tiền và nút sang bước thanh toán
- Giỏ trống có lối quay lại mua sắm

## Bối cảnh · yêu cầu

DỰNG — giai đoạn 1 theo BRD ngắn (2026-10-28): làm giỏ hàng trước để nối vào luồng thanh toán.
