---
template: uxw-sub-domain@1.0
name: Logistics
keywords: [giao, nhận hàng, vận chuyển, ship, địa chỉ nhận]
created: 2026-12-13
---

<!-- SUB-DOMAIN Logistics của E-commerce — luật chỉ áp cho câu chữ thuộc lĩnh vực này, cộng thêm vào nền domain.
     keywords = từ giúp máy tự nhận câu chữ thuộc sub-domain này (máy tự tính thêm mọi từ trong bảng Thuật ngữ bên dưới). -->

## Phạm vi
Giao hàng tận nhà, nhận tại cửa hàng, phí giao, mốc giao, theo dõi đơn, giao trễ.

## Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Giao trễ hoặc sự cố đơn hàng | Nhận trách nhiệm, cập nhật điều đã biết | Đơn 582941 giao trễ. Chúng tôi sẽ báo lại trước 18:00 ngày 15/12/2026. |

## Luật

### C-R12 · Phân biệt mốc giao dự kiến và mốc đã xác nhận
- Mức: PHẢI
- Áp cho: body, label, toast, push, sms, email
- Vì sao: Khách cần biết mốc nào dùng để lên kế hoạch. Chỉ nêu cam kết khi mốc đã được hệ thống hoặc đơn vị giao hàng xác nhận.
- Đúng: Dự kiến giao 14:00–18:00 ngày 15/12/2026.
- Sai: Chắc chắn giao lúc 14:00 ngày 15/12/2026.
- Nguồn: [C-S17] · [C-S18] · [C-S26]
- Trạng thái: ÁP DỤNG 2026-12-13

## Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| theo dõi đơn hàng | track order | Dùng khi mở tiến độ giao hoặc xử lý đơn. [C-S21] · [C-S26] |
| giao hàng | shipping, delivery, ship hàng | Dùng cho hình thức giao tới địa chỉ. [C-S17] · [C-S18] · [C-S26] |
| phí giao hàng | shipping fee, phí ship | Dùng cho chi phí vận chuyển. [C-S17] · [C-S24] |
| miễn phí giao hàng | freeship, free shipping | Dùng khi phí giao thực bằng 0đ theo điều kiện áp dụng. [C-S19] · [C-S23] · [C-S24] |
| nhận tại cửa hàng | store pickup, click and collect | Dùng cho lựa chọn khách đến lấy hàng. [C-S18] · [C-S26] |
| dự kiến giao | estimated delivery, ETA | Dùng cho mốc ước tính khi giao tới địa chỉ. [C-S17] · [C-S26] |
