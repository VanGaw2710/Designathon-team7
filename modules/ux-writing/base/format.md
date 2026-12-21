---
template: uxw-format@1.0
scope: base
---

## Loại chữ

| Mã | Loại chữ | Ví dụ |
|---|---|---|
| button | Nút, CTA | Thêm vào giỏ |
| link | Liên kết chữ | Xem điều kiện đổi trả |
| title | Tiêu đề màn, khối, popup | Giỏ hàng của bạn |
| body | Đoạn mô tả, nội dung | Phí giao hàng được hiển thị sau khi bạn chọn địa chỉ. |
| label | Nhãn, badge, tag | Trả góp 0% |
| field | Ô nhập: nhãn, placeholder, gợi ý | Số điện thoại |
| error | Báo lỗi | Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại. |
| toast | Thông báo ngắn tự ẩn, thông báo trong trang | Đã thêm vào giỏ hàng |
| empty | Trạng thái trống | Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm. |
| dialog | Hộp xác nhận | Xóa iPhone 16 khỏi giỏ hàng? |
| promo | Khuyến mãi, banner, chương trình | Giảm 300.000đ cho đơn từ 5.000.000đ đến hết 20/12/2026. |
| push | Thông báo đẩy (app) | Đơn 582941 đang được giao |
| sms | Tin nhắn SMS | Đơn 582941 đã đến cửa hàng. Bạn có thể đến nhận. |
| email | Tiêu đề + nội dung email | Xác nhận đơn hàng 582941 |

## Luật

### C-F01 · Viết giá đầy đủ bằng dấu chấm và chữ đ
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Quy ước MWG sẵn có. Phân nhóm hàng nghìn bằng dấu chấm và viết chữ đ liền sau số, kể cả khi số tiền dưới 1.000đ.
- Đúng: iPhone 16 trả trước 2.600.000đ
- Đúng: Phí giao hàng 0đ
- Sai: iPhone 16 trả trước 2.600.000 ₫
- Sai: iPhone 16 trả trước 2,600,000đ
- Sai: Phí giao hàng 30000đ
- Sai: Phí giao hàng 30.000 VNĐ
- Sai: Phí giao hàng 30.000Đ
- Soát: cấm "VNĐ" "VND"
- Soát: cấm /₫/
- Soát: cấm /\d\s*Đ(?![\p{L}\p{N}])/
- Soát: cấm /\d\s+đ(?![\p{L}\p{N}])/
- Soát: cấm /(?<![\p{L}\p{N}.,])(?!\d{1,3}(?:\.\d{3})*đ(?![\p{L}\p{N}]))\d+(?:[.,]\d+)*đ(?![\p{L}\p{N}])/
- Nguồn: [C-S01]
- Trạng thái: ÁP DỤNG

### C-F02 · Cắt phần lẻ của tiền rút gọn ở tối đa hai chữ số
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Quy ước MWG sẵn có. Dưới 1 triệu viết k (nghìn), từ 1 triệu đổi sang triệu, cắt phần lẻ vượt hai chữ số trên độ lớn rồi giữ dấu chênh lệch, dùng dấu phẩy thập phân và viết tr liền sau số. Kiểm phép cắt bằng số tiền gốc.
- Đúng: -1,45tr
- Đúng: -900k
- Đúng: Giảm 2tr
- Sai: -1.45tr
- Sai: -1,459tr
- Sai: Giảm 2 tr
- Sai: Giảm 2TR
- Soát: cấm /\d+\.\d+\s*tr(?![\p{L}\p{N}])/i
- Soát: cấm /\d+,\d{3,}\s*tr(?![\p{L}\p{N}])/i
- Soát: cấm /\d\s+tr(?![\p{L}\p{N}])/i
- Soát: cấm /\d(?:Tr|TR|tR)(?![\p{L}\p{N}])/
- Nguồn: [C-S01]
- Trạng thái: ÁP DỤNG

### C-F03 · Dùng chữ số và viết phần trăm liền số
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Chữ số giúp khách so nhanh số lượng, kỳ hạn và tỷ lệ. Viết dấu phẩy cho phần lẻ và đặt % sát số.
- Đúng: Trả góp 0% trong 12 tháng
- Đúng: Lãi suất 1,5% mỗi tháng
- Sai: Trả góp 0 % trong 12 tháng
- Sai: Lãi suất 1.5% mỗi tháng
- Soát: cấm /\d\s+%/
- Soát: cấm /\d\.\d+%/
- Nguồn: [C-S03] · [C-S07] · [C-S08] · [C-S18]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F04 · Ghi ngày theo thứ tự ngày tháng năm và dùng giờ 24 giờ
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Dùng DD/MM/YYYY cho ngày giao, hạn ưu đãi và giao dịch cần tra cứu. Dùng HH:mm cho giờ và dấu – cho khoảng giờ để giảm nhầm buổi.
- Đúng: Dự kiến giao 14:00–18:00 ngày 15/12/2026.
- Sai: Dự kiến giao ngày 2026-12-15 lúc 02:00 PM.
- Sai: Dự kiến giao ngày 5/1/2027.
- Soát: cấm /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/
- Soát: cấm /\d{1,2}:\d{2}\s*(AM|PM)(?![\p{L}\p{N}])/i
- Soát: cấm /(?<!\d)(\d\/\d{1,2}|\d{2}\/\d)\/\d{4}(?!\d)/
- Nguồn: [C-S05] · [C-S07] · [C-S08] · [C-S26]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F05 · Viết hoa đầu câu và giữ kiểu chữ của tên riêng
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Viết hoa đầu câu và giữ nguyên tên riêng, tên sản phẩm như iPhone hoặc AirPods. Giữ chữ hoa ở ký hiệu hoặc mã sản phẩm chính thức. Soát các biến thể sai thường gặp của iPhone và AirPods bằng máy, các tên khác theo danh mục sản phẩm.
- Đúng: Đã thêm iPhone 16 vào giỏ hàng.
- Đúng: iPhone 16 đã hết hàng.
- Sai: Đã Thêm Iphone 16 Vào Giỏ Hàng.
- Soát: cấm /(?<![\p{L}\p{N}])(?:Iphone|IPhone|IPHONE|Airpods|AIRPODS)(?![\p{L}\p{N}])/
- Nguồn: [C-S02] · [C-S04] · [C-S08] · [C-S27]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F06 · Tiết chế dấu câu trên giao diện
- Mức: PHẢI
- Áp cho: tất cả
- Vì sao: Một dấu kết câu là đủ cho câu hoàn chỉnh. Tránh chuỗi dấu cảm thán trong mọi kênh và bỏ dấu chấm cuối nhãn nút theo C-F16.
- Đúng: Ưu đãi đã kết thúc.
- Sai: Ưu đãi đã kết thúc!!!
- Soát: cấm /!{2,}/
- Nguồn: [C-S03] · [C-S04] · [C-S08]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F07 · Giữ nhãn nút trong một dòng
- Mức: NÊN
- Áp cho: button
- Vì sao: Viết động từ và đối tượng nếu cần, tối đa 20 ký tự để ưu tiên một dòng ở cụm nút mobile 375 px. Kiểm lại khi vùng chữ hoặc font thay đổi.
- Đúng: Thêm vào giỏ
- Sai: Thêm sản phẩm đang xem vào giỏ hàng của bạn
- Soát: tối đa 20 ký tự
- Nguồn: [C-S02] · [C-S03] · [C-S18] · [C-S20]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F08 · Đặt tiêu đề bằng tên màn hoặc trạng thái chính
- Mức: NÊN
- Áp cho: title
- Vì sao: Dùng một cụm danh từ hoặc một trạng thái, tối đa 60 ký tự để hướng tới hai dòng ở khung 375 px. Giữ tên sản phẩm đầy đủ khi cần nhận diện.
- Đúng: Thông tin giao hàng
- Sai: Các thông tin cần thiết về địa chỉ, ngày giờ và cách nhận hàng bạn đã chọn
- Soát: tối đa 60 ký tự
- Nguồn: [C-S04] · [C-S10] · [C-S20] · [C-S24]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F09 · Gói lỗi và cách sửa trong hai câu ngắn
- Mức: NÊN
- Áp cho: error
- Vì sao: Viết vấn đề rồi cách sửa, tối đa 110 ký tự để lỗi có thể nằm gần ô nhập trên 375 px. Giữ thông tin cần thiết bằng cách cho phép xuống dòng.
- Đúng: Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại.
- Sai: Rất tiếc, hệ thống chưa thể thực hiện bước tiếp theo vì số điện thoại bạn vừa cung cấp cho đơn hàng chưa đủ số chữ số được yêu cầu.
- Soát: tối đa 110 ký tự
- Nguồn: [C-S09] · [C-S11] · [C-S20]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F10 · Viết một kết quả trong mỗi toast
- Mức: NÊN
- Áp cho: toast
- Vì sao: Dùng một câu, tối đa 70 ký tự để có thể đọc nhanh trong vùng thông báo 375 px. Đưa hướng dẫn dài hoặc thông tin cần giữ lại vào nội dung trong trang.
- Đúng: Đã thêm iPhone 16 vào giỏ hàng
- Sai: Đã thêm iPhone 16 vào giỏ hàng và bạn có thể tiếp tục xem những sản phẩm khác tại cửa hàng.
- Soát: tối đa 70 ký tự
- Nguồn: [C-S04] · [C-S10] · [C-S20]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F11 · Nêu điều đang trống rồi hướng dẫn bắt đầu
- Mức: NÊN
- Áp cho: empty
- Vì sao: Dùng một câu báo trạng thái và thêm một bước nếu có, tối đa 100 ký tự để chừa chỗ cho nút riêng ở 375 px.
- Đúng: Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm.
- Sai: Giỏ hàng của bạn hiện chưa có sản phẩm nào để tiến hành đặt mua, vì vậy hãy quay về trang chủ để tiếp tục tìm và chọn những sản phẩm phù hợp.
- Soát: tối đa 100 ký tự
- Nguồn: [C-S02] · [C-S10] · [C-S24] · [C-S28]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F12 · Dùng một cụm từ cho mỗi nhãn
- Mức: NÊN
- Áp cho: label
- Vì sao: Dùng một thuộc tính, quyền lợi hoặc trạng thái, tối đa 20 ký tự để nhãn dễ đặt cạnh giá và các nhãn khác ở 375 px.
- Đúng: Trả góp 0%
- Sai: Trả góp 0% qua thẻ tín dụng trong 12 tháng
- Soát: tối đa 20 ký tự
- Nguồn: [C-S10] · [C-S18] · [C-S21]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F14 · Dùng tên trường ngắn và tách gợi ý nhập
- Mức: NÊN
- Áp cho: field
- Vì sao: Dùng cụm danh từ cho nhãn và một chỉ dẫn khi cần. Giữ từng dòng tối đa 40 ký tự để dễ bố trí cạnh ô nhập ở 375 px.
- Đúng: Địa chỉ giao hàng
- Đúng: Nhập số nhà và tên đường
- Sai: Nhập đầy đủ thông tin địa chỉ giao hàng của bạn vào ô bên dưới để tiếp tục đặt hàng.
- Soát: tối đa 40 ký tự
- Nguồn: [C-S04] · [C-S11] · [C-S19] · [C-S28]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F15 · Gói xác nhận thành câu hỏi và hậu quả chính
- Mức: NÊN
- Áp cho: dialog
- Vì sao: Hỏi hành động gì và nêu một hậu quả chính, tối đa 130 ký tự cho nội dung trước hàng nút ở 375 px. Giữ thông tin giao dịch thiết yếu và cho phép nội dung xuống dòng khi cần.
- Đúng: Hủy đơn hàng? Mã giảm giá đã dùng sẽ không được khôi phục.
- Sai: Bạn có muốn hủy đơn hàng đã đặt trên website của chúng tôi hay không? Nếu chọn đồng ý, mã giảm giá mà bạn đã áp dụng cho đơn này sẽ không được khôi phục để sử dụng lại.
- Soát: tối đa 130 ký tự
- Nguồn: [C-S04] · [C-S11] · [C-S20] · [C-S24]
- Trạng thái: ÁP DỤNG 2026-12-13

### C-F16 · Bỏ dấu chấm cuối nhãn nút
- Mức: PHẢI
- Áp cho: button
- Vì sao: Nhãn nút dùng cụm hành động ngắn. Câu giải thích có thể đứng cạnh nút và dùng dấu kết câu theo C-F06.
- Đúng: Lưu địa chỉ
- Sai: Lưu địa chỉ.
- Soát: cấm /\.\s*$/
- Nguồn: [C-S02] · [C-S03] · [C-S04]
- Trạng thái: ÁP DỤNG 2026-12-13
