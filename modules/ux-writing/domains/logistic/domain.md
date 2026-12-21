---
template: uxw-domain@1.0
name: Logistic
prefix: LOGIST
created: 2026-12-13
---

<!-- NỀN CỦA DOMAIN Logistic — áp cho mọi sub-domain bên dưới. Chỉ ghi điều KHÁC hoặc THÊM so với luật nền (base/), không chép lại.
     Luật chỉ đúng cho 1 lĩnh vực thì để ở sub-domains/<lĩnh vực>.md. Khuôn file: .claude/rules/writing.md -->

## Phạm vi
Ahamove cung cấp dịch vụ vận chuyển hàng cho khách hàng có nhu cầu bằng xe máy, xe bán tải, xe cóc, xe tải,...
1. Giao trong thành phố
2. Giao liên tỉnh.

## Bối cảnh
### Ai dùng
Khách hàng là người có nhu cầu vận chuyển các mặt hàng nhận giao: hàng cồng kềnh, hàng nhỏ, vận chuyển nhà,... đến địa điểm, người nhận ở vị trí khác.

Từ bước bắt đầu cho đến lúc nhận hàng.

Họ lo lắng rằng sản phẩm của tôi thì người tài xế nào nhận, có uy tín không, hàng hóa của tôi đang ở đâu, trạng thái giao hàng đến đâu rồi, khi nào ghé lấy hàng, khi nào thì giao tới, giao hàng cần chuẩn bị gì,...

### Kênh
Only app mobile

### Luồng và loại chữ hay viết
Trang chủ, trang chọn dịch vụ (vận chuyển nhà, giao hàng), chi tiết dịch vụ, các step của dịch vụ được chọn, xác nhận vận chuyển, trạng thái đơn vận chuyển, hoàn thành đơn vận.

loại viết nhiều nhất là:
1. Sub-title, mô tả, caption
2. Khuyến mãi
3. Lỗi

### Sản phẩm tương tự
Lalamove, Viettel post, futa express, btaskee, grab, greenSM

## Giọng nền

## Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|

## Luật

### LOGIST-F01 · Bỏ emoji và dấu chấm than
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Chủ sản phẩm chọn bỏ emoji và dấu chấm than ở mọi nội dung. C-F06 cấm chuỗi từ hai dấu chấm than, còn Logistic cấm cả dấu chấm than đơn và emoji.
- Đúng: Giao hàng bằng xe máy
- Đúng: Tài xế đang đến lấy hàng.
- Sai: Giao hàng bằng xe máy!
- Sai: Tài xế đang đến lấy hàng!!!
- Soát: cấm /[!！]/
- Soát: cấm /\p{Emoji_Presentation}(?!\uFE0E)|\p{Emoji}\uFE0F|[0-9#*]\u20E3/
- Nguồn: Chủ SP chốt 2026-12-13 (onboard trên web)
- Trạng thái: ÁP DỤNG 2026-12-13
- Thay cho: C-F06

## Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
