---
template: uxw-rules@1.0
scope: base
---

## Luật

### C-R01 · Gọi khách là bạn khi cần đại từ
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Một cách xưng hô chung giữ trải nghiệm nhất quán từ chọn sản phẩm đến sau mua.
- Đúng: Bạn có thể đổi địa chỉ trước khi đơn hàng được giao.
- Sai: Quý khách có thể đổi địa chỉ trước khi đơn hàng được giao.
- Soát: cấm "quý khách" "quý khách hàng"
- Nguồn: [C-S02] · [C-S05] · [C-S07]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R02 · Viết tên khách hiểu thay cho mã nội bộ
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Khách cần hiểu quyền lợi và bước đang thực hiện. Viết tên ngành hàng và tên bước theo chức năng thực tế. Khi CE, GD hoặc PK là một phần tên kỹ thuật chính thức, kiểm tra theo ngữ cảnh.
- Đúng: Xem điều kiện nhận phiếu mua hàng và bảo hành mở rộng.
- Sai: Xem CTBH để nhận PMH và BHMR trên Precart.
- Sai: Xem CE, ICT, GD và PK đang ưu đãi.
- Soát: cấm "CTBH" "PMH" "BHMR" "Precart" "ICT"
- Soát: cấm /(?<![\p{L}\p{N}])(CE|GD|PK)(?![\p{L}\p{N}])/
- Nguồn: [C-S01] · [C-S02] · [C-S07]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R05 · Mô tả lỗi nhập bằng trạng thái của ô
- Mức: PHẢI
- Áp cho: error
- Vì sao: Chỉ tên ô và vấn đề quan sát được để khách biết cần sửa ở đâu.
- Đúng: Địa chỉ giao hàng còn thiếu số nhà. Bổ sung số nhà để tiếp tục.
- Sai: Bạn nhập sai địa chỉ rồi. Hãy nhập cho đúng.
- Nguồn: [C-S03] · [C-S09] · [C-S11]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R06 · Ghép lỗi với bước xử lý tiếp theo
- Mức: PHẢI
- Áp cho: error
- Vì sao: Nêu việc gì chưa thực hiện được rồi chỉ cách sửa hoặc kênh hỗ trợ phù hợp. Chỉ nêu nguyên nhân và hướng dẫn đã biết.
- Đúng: Chưa lưu được địa chỉ giao hàng. Thử lưu lại.
- Sai: Lỗi 500.
- Nguồn: [C-S04] · [C-S09] · [C-S11]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R07 · Trình bày lựa chọn tự nguyện bằng chữ trung tính
- Mức: PHẢI
- Áp cho: button, label, body, dialog, promo
- Vì sao: Chữ cần phản ánh đúng quyền lựa chọn và thông tin thực tế. Dùng tên lựa chọn tương xứng và chỉ báo khan hiếm hoặc thời hạn theo dữ liệu thật.
- Đúng: Bỏ qua gói bảo hành
- Đúng: Mua gói bảo hành
- Sai: Tôi chấp nhận mất quyền bảo vệ thiết bị.
- Sai: Chỉ còn 1 suất! Ưu đãi hết sau 5 phút!
- Nguồn: [C-S06] · [C-S10] · [C-S14] · [C-S17]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R08 · Đặt tên nút theo hành động thực tế
- Mức: PHẢI
- Áp cho: button
- Vì sao: Nhãn cần cho khách biết bấm xong sẽ xảy ra việc gì. Luồng chỉ thêm sản phẩm dùng Thêm vào giỏ, luồng chọn phương thức thanh toán dùng Chọn cách thanh toán.
- Đúng: Thêm vào giỏ
- Sai: Thanh toán ngay
- Nguồn: [C-S02] · [C-S04] · [C-S10] · [C-S18]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-R10 · Ghi đích đến ngay trong chữ liên kết
- Mức: PHẢI
- Áp cho: link
- Vì sao: WCAG 2.2 mục 2.4.4 yêu cầu xác định được mục đích liên kết từ chữ hoặc ngữ cảnh có thể xác định bằng chương trình. Ghi rõ đích đến trong chữ để khách đọc độc lập vẫn hiểu.
- Đúng: Xem điều kiện đổi trả
- Sai: Bấm vào đây
- Sai: Xem thêm
- Soát: cấm "bấm vào đây" "nhấn vào đây" "click here"
- Soát: cấm /^xem thêm$/i
- Nguồn: [C-S10] · [C-S11]
- Trạng thái: ÁP DỤNG 2026-12-13
