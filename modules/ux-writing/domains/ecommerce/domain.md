---
template: uxw-domain@1.0
name: E-commerce
prefix: EC
created: 2026-12-13
---

<!-- NỀN CỦA DOMAIN E-commerce — áp cho mọi sub-domain bên dưới. Chỉ ghi điều KHÁC hoặc THÊM so với luật nền (base/), không chép lại.
     Luật chỉ đúng cho 1 lĩnh vực thì để ở sub-domains/<lĩnh vực>.md. Khuôn file: .claude/rules/writing.md -->

## Phạm vi
Chữ cho luồng mua bán trên web và app của TGDĐ, ĐMX, TopZone: từ xem sản phẩm, đặt hàng, thanh toán tới nhận hàng và dịch vụ sau mua.

## Bối cảnh
- Khách mua điện thoại, điện máy, gia dụng cho bản thân và gia đình
- Hay so giá, khuyến mãi, trả góp trước khi chốt; mua online lẫn tại cửa hàng

## Giọng nền

## Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|

## Luật

### C-V05 · Nói thẳng khi hàng hết hoặc đơn giao trễ
- Mức: PHẢI
- Áp cho: body, label, empty, push, sms, email
- Vì sao: Một trạng thái cụ thể và bước tiếp theo đã xác nhận giúp khách chủ động đổi phương án.
- Đúng: Đơn 582941 giao trễ. Chúng tôi sẽ cập nhật trước 18:00 ngày 15/12/2026.
- Đúng: iPhone 16 màu đen đã hết hàng. Bạn có thể chọn màu khác.
- Sai: Đơn hàng sẽ tới sớm thôi, bạn cứ yên tâm nhé!
- Nguồn: [C-S05] · [C-S06] · [C-S12] · [C-S17]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R03 · Chặn từ tuyệt đối để kiểm tra hồ sơ quảng cáo
- Mức: PHẢI
- Áp cho: promo, label, title, body, push, sms, email
- Vì sao: Với chữ quảng cáo, khoản 11 Điều 8 Luật Quảng cáo yêu cầu tài liệu hợp pháp cho tuyên bố tuyệt đối hoặc tương đương. Dòng soát đánh dấu cụm cần kiểm. Người duyệt đọc theo ngữ cảnh, đối chiếu cả cách nói tương đương và hồ sơ trước khi phát hành.
- Đúng: Giảm 300.000đ khi mua iPhone 16 từ 12/12/2026 đến 20/12/2026.
- Sai: Giá iPhone 16 tốt nhất Việt Nam.
- Sai: Nhà bán lẻ số 1 Việt Nam.
- Soát: cấm "tốt nhất" "duy nhất" "giá thấp nhất" "rẻ nhất" "số một" "số 1" "number one"
- Nguồn: [C-S13]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R09 · Dùng tiếng Việt cho thao tác mua hàng
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Dùng thuật ngữ trong bảng Thuật ngữ khi giao diện có cách diễn đạt tiếng Việt rõ nghĩa. Giữ nguyên tên riêng và tên hiển thị chính thức của sản phẩm hoặc phương thức thanh toán.
- Đúng: Nhập mã giảm giá rồi kiểm tra giỏ hàng.
- Sai: Apply voucher rồi checkout.
- Soát: cấm "apply voucher" "checkout" "sale off" "deal sốc"
- Nguồn: [C-S02] · [C-S07] · [C-S18] · [C-S20]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R11 · Phân biệt giá niêm yết với tiền góp và phí giao
- Mức: PHẢI
- Áp cho: body, label, promo, dialog
- Vì sao: Điều 29 Luật Giá yêu cầu niêm yết rõ ràng và tránh gây nhầm lẫn. Khoản 1 Điều 37 Luật Bảo vệ quyền lợi người tiêu dùng quy định cung cấp thông tin giá và chi phí liên quan khi giao dịch từ xa.
- Đúng: Giá bán 12.000.000đ. Trả góp từ 1.000.000đ/tháng. Phí giao hàng 30.000đ.
- Sai: Chỉ 1.000.000đ cho sản phẩm này.
- Nguồn: [C-S16] · [C-S17] · [C-S19]
- Trạng thái: ÁP DỤNG 2026-12-13

## Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| giỏ hàng | cart, shopping cart | Tên nơi giữ sản phẩm trước khi đặt. [C-S18] · [C-S27] |
| thêm vào giỏ | add to cart, add to bag | Dùng trên nút chỉ thêm sản phẩm. [C-S18] · [C-S20] · [C-S26] |
| mua ngay | buy now | Dùng khi vào luồng mua ngay. [C-S19] · [C-S24] |
| đặt hàng | place order | Dùng cho thao tác gửi đơn. [C-S22] · [C-S24] |
| đơn hàng | order | Dùng cho giao dịch đã được tạo. [C-S21] · [C-S28] |
| mã đơn hàng | order ID, order number | Dùng cho mã để tra cứu hoặc liên hệ hỗ trợ. [C-S17] · [C-S26] |
| hủy đơn hàng | cancel order | Dùng khi thao tác áp dụng cho cả đơn. [C-S04] · [C-S17] |
