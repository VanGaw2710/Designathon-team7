---
template: uxw-voice@1.0
scope: base
---

## Giọng nền

Viết rõ ràng, điềm tĩnh và gần gũi như khi hướng dẫn khách tại cửa hàng.
Gọi khách là bạn khi cần xưng hô. Lược chủ ngữ nếu hành động hoặc trạng thái đã rõ.
Dùng tên hiển thị đã duyệt của thương hiệu khi cần xác định bên bán hoặc bên hỗ trợ.
Giữ mức trang trọng vừa phải. Dùng từ phổ thông và tránh giọng hô hào hoặc trêu đùa.

## Giọng theo tình huống

| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Thành công | Gọn, xác nhận việc đã xong | Đã thêm iPhone 16 vào giỏ hàng |
| Lỗi do khách nhập | Bình tĩnh, chỉ cách sửa | Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại. |
| Lỗi do hệ thống | Nhận trách nhiệm, hướng dẫn bước tiếp | Hệ thống chưa tải được giỏ hàng. Bạn có thể thử lại. |
| Cảnh báo mất tiền hoặc dữ liệu | Nêu hậu quả trước khi khách quyết định | Hủy đơn hàng? Ưu đãi đã dùng sẽ không được khôi phục. |
| Đang xử lý hoặc chờ | Nêu việc đang diễn ra, nói rõ cần chờ | Đang xác nhận thanh toán. Vui lòng chờ kết quả. |
| Trống | Trung tính, gợi ý cách bắt đầu | Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm. |

## Luật

### C-V01 · Giữ giọng gần gũi vừa phải
- Mức: NÊN
- Áp cho: tất cả
- Vì sao: Cách nói phổ thông phù hợp khi khách vừa xem ưu đãi vừa xử lý giao dịch.
- Đúng: Bạn có thể nhận hàng tại cửa hàng đã chọn.
- Sai: Bạn ơi, ghé shop lấy em máy xịn này nha!
- Nguồn: [C-S02] · [C-S05] · [C-S06]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-V02 · Xác nhận thành công bằng kết quả
- Mức: NÊN
- Áp cho: toast, push, sms, email
- Vì sao: Một kết quả cụ thể giúp khách biết thao tác đã có hiệu lực.
- Đúng: Đã lưu địa chỉ giao hàng
- Sai: Tuyệt vời! Mọi thứ đã xong!
- Nguồn: [C-S04] · [C-S05] · [C-S10]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-V03 · Nêu trạng thái hệ thống bằng lời bình tĩnh
- Mức: PHẢI
- Áp cho: body, error, toast, dialog
- Vì sao: Khi thanh toán đang chờ hoặc chưa rõ kết quả, lời hướng dẫn chính xác giúp khách tránh thanh toán lặp.
- Đúng: Đang kiểm tra thanh toán. Vui lòng chờ kết quả trước khi thử lại.
- Sai: Thanh toán có vẻ lỗi rồi, thử trả tiền lần nữa nhé!
- Nguồn: [C-S04] · [C-S09] · [C-S11]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-V04 · Cho khách biết hậu quả trước khi xác nhận
- Mức: PHẢI
- Áp cho: dialog
- Vì sao: Khách cần biết thao tác ảnh hưởng thế nào đến tiền, ưu đãi hoặc dữ liệu trước khi quyết định.
- Đúng: Hủy đơn hàng? Mã giảm giá đã dùng sẽ không được khôi phục.
- Sai: Bạn chắc chắn muốn tiếp tục?
- Nguồn: [C-S04] · [C-S11]
- Trạng thái: ÁP DỤNG 2026-12-13
