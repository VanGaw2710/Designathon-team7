<!-- FILE MÁY SINH (uxw_build) — KHÔNG sửa tay. Sửa file nguồn trong modules/ux-writing/base/ hoặc modules/ux-writing/domains/ rồi chạy: node modules/ux-writing/scripts/uxw.ts uxw_build -->
# Bộ luật UX writing — E-commerce

> **File sinh 2026-12-13** — Nền 26 luật · Domain E-commerce 4 luật · Sub-domain Informations 0 luật · Sub-domain Logistics 1 luật · Sub-domain Mini games 0 luật · Sub-domain Payments 0 luật · Sub-domain Promotions 3 luật · Sub-domain Services 0 luật.
> Tầng sau cộng thêm vào tầng trước. Trùng ý thì tầng sau thắng (`Thay cho`), rồi tới PHẢI, rồi tới NÊN. Luật ĐỀ XUẤT chưa duyệt vẫn áp.

## Nền

Áp cho mọi câu chữ, mọi domain.

### Công ty & sản phẩm
Thế Giới Di Động (MWG) vận hành các web / app bán lẻ: Thế Giới Di Động (TGDĐ — điện thoại, tablet, phụ kiện), Điện Máy Xanh (ĐMX — TV, tủ lạnh, máy giặt, gia dụng), TopZone (hệ sinh thái Apple).

### Khách hàng chung
- Người Việt ở nhiều độ tuổi, nhiều mức hiểu công nghệ
- Đọc trên điện thoại là chính → chữ phải ngắn, rõ, đọc lướt được

### Thuật ngữ nội bộ — không đưa lên chữ cho khách
CTBH (chương trình bán hàng) · PMH (phiếu mua hàng) · BHMR (bảo hành mở rộng) · Precart (trang trước giỏ hàng) · CE / ICT / GD / PK (mã ngành hàng) · đa giá tách code DV. Viết cho khách thì dùng từ ở bảng Thuật ngữ của domain và sub-domain (mua bán: `modules/ecommerce/`).

### Giọng nền
Viết rõ ràng, điềm tĩnh và gần gũi như khi hướng dẫn khách tại cửa hàng.
Gọi khách là bạn khi cần xưng hô. Lược chủ ngữ nếu hành động hoặc trạng thái đã rõ.
Dùng tên hiển thị đã duyệt của thương hiệu khi cần xác định bên bán hoặc bên hỗ trợ.
Giữ mức trang trọng vừa phải. Dùng từ phổ thông và tránh giọng hô hào hoặc trêu đùa.

### Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Thành công | Gọn, xác nhận việc đã xong | Đã thêm iPhone 16 vào giỏ hàng |
| Lỗi do khách nhập | Bình tĩnh, chỉ cách sửa | Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại. |
| Lỗi do hệ thống | Nhận trách nhiệm, hướng dẫn bước tiếp | Hệ thống chưa tải được giỏ hàng. Bạn có thể thử lại. |
| Cảnh báo mất tiền hoặc dữ liệu | Nêu hậu quả trước khi khách quyết định | Hủy đơn hàng? Ưu đãi đã dùng sẽ không được khôi phục. |
| Đang xử lý hoặc chờ | Nêu việc đang diễn ra, nói rõ cần chờ | Đang xác nhận thanh toán. Vui lòng chờ kết quả. |
| Trống | Trung tính, gợi ý cách bắt đầu | Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm. |

### Loại chữ
| Mã | Loại chữ | Ví dụ |
|---|---|---|
| `button` | Nút, CTA | Thêm vào giỏ |
| `link` | Liên kết chữ | Xem điều kiện đổi trả |
| `title` | Tiêu đề màn, khối, popup | Giỏ hàng của bạn |
| `body` | Đoạn mô tả, nội dung | Phí giao hàng được hiển thị sau khi bạn chọn địa chỉ. |
| `label` | Nhãn, badge, tag | Trả góp 0% |
| `field` | Ô nhập: nhãn, placeholder, gợi ý | Số điện thoại |
| `error` | Báo lỗi | Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại. |
| `toast` | Thông báo ngắn tự ẩn, thông báo trong trang | Đã thêm vào giỏ hàng |
| `empty` | Trạng thái trống | Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm. |
| `dialog` | Hộp xác nhận | Xóa iPhone 16 khỏi giỏ hàng? |
| `promo` | Khuyến mãi, banner, chương trình | Giảm 300.000đ cho đơn từ 5.000.000đ đến hết 20/12/2026. |
| `push` | Thông báo đẩy (app) | Đơn 582941 đang được giao |
| `sms` | Tin nhắn SMS | Đơn 582941 đã đến cửa hàng. Bạn có thể đến nhận. |
| `email` | Tiêu đề + nội dung email | Xác nhận đơn hàng 582941 |

### Luật giọng

#### C-V01 · Giữ giọng gần gũi vừa phải
- NÊN · tất cả
- Vì sao: Cách nói phổ thông phù hợp khi khách vừa xem ưu đãi vừa xử lý giao dịch.
- Đúng: Bạn có thể nhận hàng tại cửa hàng đã chọn.
- Sai: Bạn ơi, ghé shop lấy em máy xịn này nha!
- Nguồn: [C-S02] · [C-S05] · [C-S06]

#### C-V02 · Xác nhận thành công bằng kết quả
- NÊN · toast, push, sms, email
- Vì sao: Một kết quả cụ thể giúp khách biết thao tác đã có hiệu lực.
- Đúng: Đã lưu địa chỉ giao hàng
- Sai: Tuyệt vời! Mọi thứ đã xong!
- Nguồn: [C-S04] · [C-S05] · [C-S10]

#### C-V03 · Nêu trạng thái hệ thống bằng lời bình tĩnh
- PHẢI · body, error, toast, dialog
- Vì sao: Khi thanh toán đang chờ hoặc chưa rõ kết quả, lời hướng dẫn chính xác giúp khách tránh thanh toán lặp.
- Đúng: Đang kiểm tra thanh toán. Vui lòng chờ kết quả trước khi thử lại.
- Sai: Thanh toán có vẻ lỗi rồi, thử trả tiền lần nữa nhé!
- Nguồn: [C-S04] · [C-S09] · [C-S11]

#### C-V04 · Cho khách biết hậu quả trước khi xác nhận
- PHẢI · dialog
- Vì sao: Khách cần biết thao tác ảnh hưởng thế nào đến tiền, ưu đãi hoặc dữ liệu trước khi quyết định.
- Đúng: Hủy đơn hàng? Mã giảm giá đã dùng sẽ không được khôi phục.
- Sai: Bạn chắc chắn muốn tiếp tục?
- Nguồn: [C-S04] · [C-S11]

### Luật định dạng

#### C-F01 · Viết giá đầy đủ bằng dấu chấm và chữ đ
- PHẢI · tất cả
- Vì sao: Quy ước MWG sẵn có. Phân nhóm hàng nghìn bằng dấu chấm và viết chữ đ liền sau số, kể cả khi số tiền dưới 1.000đ.
- Đúng: iPhone 16 trả trước 2.600.000đ
- Đúng: Phí giao hàng 0đ
- Sai: iPhone 16 trả trước 2.600.000 ₫
- Sai: iPhone 16 trả trước 2,600,000đ
- Sai: Phí giao hàng 30000đ
- Sai: Phí giao hàng 30.000 VNĐ
- Sai: Phí giao hàng 30.000Đ
- Soát: `cấm "VNĐ" "VND"`
- Soát: `cấm /₫/`
- Soát: `cấm /\d\s*Đ(?![\p{L}\p{N}])/`
- Soát: `cấm /\d\s+đ(?![\p{L}\p{N}])/`
- Soát: `cấm /(?<![\p{L}\p{N}.,])(?!\d{1,3}(?:\.\d{3})*đ(?![\p{L}\p{N}]))\d+(?:[.,]\d+)*đ(?![\p{L}\p{N}])/`
- Nguồn: [C-S01]

#### C-F02 · Cắt phần lẻ của tiền rút gọn ở tối đa hai chữ số
- PHẢI · tất cả
- Vì sao: Quy ước MWG sẵn có. Dưới 1 triệu viết k (nghìn), từ 1 triệu đổi sang triệu, cắt phần lẻ vượt hai chữ số trên độ lớn rồi giữ dấu chênh lệch, dùng dấu phẩy thập phân và viết tr liền sau số. Kiểm phép cắt bằng số tiền gốc.
- Đúng: -1,45tr
- Đúng: -900k
- Đúng: Giảm 2tr
- Sai: -1.45tr
- Sai: -1,459tr
- Sai: Giảm 2 tr
- Sai: Giảm 2TR
- Soát: `cấm /\d+\.\d+\s*tr(?![\p{L}\p{N}])/i`
- Soát: `cấm /\d+,\d{3,}\s*tr(?![\p{L}\p{N}])/i`
- Soát: `cấm /\d\s+tr(?![\p{L}\p{N}])/i`
- Soát: `cấm /\d(?:Tr|TR|tR)(?![\p{L}\p{N}])/`
- Nguồn: [C-S01]

#### C-F03 · Dùng chữ số và viết phần trăm liền số
- PHẢI · tất cả
- Vì sao: Chữ số giúp khách so nhanh số lượng, kỳ hạn và tỷ lệ. Viết dấu phẩy cho phần lẻ và đặt % sát số.
- Đúng: Trả góp 0% trong 12 tháng
- Đúng: Lãi suất 1,5% mỗi tháng
- Sai: Trả góp 0 % trong 12 tháng
- Sai: Lãi suất 1.5% mỗi tháng
- Soát: `cấm /\d\s+%/`
- Soát: `cấm /\d\.\d+%/`
- Nguồn: [C-S03] · [C-S07] · [C-S08] · [C-S18]

#### C-F04 · Ghi ngày theo thứ tự ngày tháng năm và dùng giờ 24 giờ
- PHẢI · tất cả
- Vì sao: Dùng DD/MM/YYYY cho ngày giao, hạn ưu đãi và giao dịch cần tra cứu. Dùng HH:mm cho giờ và dấu – cho khoảng giờ để giảm nhầm buổi.
- Đúng: Dự kiến giao 14:00–18:00 ngày 15/12/2026.
- Sai: Dự kiến giao ngày 2026-12-15 lúc 02:00 PM.
- Sai: Dự kiến giao ngày 5/1/2027.
- Soát: `cấm /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/`
- Soát: `cấm /\d{1,2}:\d{2}\s*(AM|PM)(?![\p{L}\p{N}])/i`
- Soát: `cấm /(?<!\d)(\d\/\d{1,2}|\d{2}\/\d)\/\d{4}(?!\d)/`
- Nguồn: [C-S05] · [C-S07] · [C-S08] · [C-S26]

#### C-F05 · Viết hoa đầu câu và giữ kiểu chữ của tên riêng
- PHẢI · tất cả
- Vì sao: Viết hoa đầu câu và giữ nguyên tên riêng, tên sản phẩm như iPhone hoặc AirPods. Giữ chữ hoa ở ký hiệu hoặc mã sản phẩm chính thức. Soát các biến thể sai thường gặp của iPhone và AirPods bằng máy, các tên khác theo danh mục sản phẩm.
- Đúng: Đã thêm iPhone 16 vào giỏ hàng.
- Đúng: iPhone 16 đã hết hàng.
- Sai: Đã Thêm Iphone 16 Vào Giỏ Hàng.
- Soát: `cấm /(?<![\p{L}\p{N}])(?:Iphone|IPhone|IPHONE|Airpods|AIRPODS)(?![\p{L}\p{N}])/`
- Nguồn: [C-S02] · [C-S04] · [C-S08] · [C-S27]

#### C-F06 · Tiết chế dấu câu trên giao diện
- PHẢI · tất cả
- Vì sao: Một dấu kết câu là đủ cho câu hoàn chỉnh. Tránh chuỗi dấu cảm thán trong mọi kênh và bỏ dấu chấm cuối nhãn nút theo C-F16.
- Đúng: Ưu đãi đã kết thúc.
- Sai: Ưu đãi đã kết thúc!!!
- Soát: `cấm /!{2,}/`
- Nguồn: [C-S03] · [C-S04] · [C-S08]

#### C-F07 · Giữ nhãn nút trong một dòng
- NÊN · button
- Vì sao: Viết động từ và đối tượng nếu cần, tối đa 20 ký tự để ưu tiên một dòng ở cụm nút mobile 375 px. Kiểm lại khi vùng chữ hoặc font thay đổi.
- Đúng: Thêm vào giỏ
- Sai: Thêm sản phẩm đang xem vào giỏ hàng của bạn
- Soát: `tối đa 20 ký tự`
- Nguồn: [C-S02] · [C-S03] · [C-S18] · [C-S20]

#### C-F08 · Đặt tiêu đề bằng tên màn hoặc trạng thái chính
- NÊN · title
- Vì sao: Dùng một cụm danh từ hoặc một trạng thái, tối đa 60 ký tự để hướng tới hai dòng ở khung 375 px. Giữ tên sản phẩm đầy đủ khi cần nhận diện.
- Đúng: Thông tin giao hàng
- Sai: Các thông tin cần thiết về địa chỉ, ngày giờ và cách nhận hàng bạn đã chọn
- Soát: `tối đa 60 ký tự`
- Nguồn: [C-S04] · [C-S10] · [C-S20] · [C-S24]

#### C-F09 · Gói lỗi và cách sửa trong hai câu ngắn
- NÊN · error
- Vì sao: Viết vấn đề rồi cách sửa, tối đa 110 ký tự để lỗi có thể nằm gần ô nhập trên 375 px. Giữ thông tin cần thiết bằng cách cho phép xuống dòng.
- Đúng: Số điện thoại cần đủ 10 chữ số. Kiểm tra và nhập lại.
- Sai: Rất tiếc, hệ thống chưa thể thực hiện bước tiếp theo vì số điện thoại bạn vừa cung cấp cho đơn hàng chưa đủ số chữ số được yêu cầu.
- Soát: `tối đa 110 ký tự`
- Nguồn: [C-S09] · [C-S11] · [C-S20]

#### C-F10 · Viết một kết quả trong mỗi toast
- NÊN · toast
- Vì sao: Dùng một câu, tối đa 70 ký tự để có thể đọc nhanh trong vùng thông báo 375 px. Đưa hướng dẫn dài hoặc thông tin cần giữ lại vào nội dung trong trang.
- Đúng: Đã thêm iPhone 16 vào giỏ hàng
- Sai: Đã thêm iPhone 16 vào giỏ hàng và bạn có thể tiếp tục xem những sản phẩm khác tại cửa hàng.
- Soát: `tối đa 70 ký tự`
- Nguồn: [C-S04] · [C-S10] · [C-S20]

#### C-F11 · Nêu điều đang trống rồi hướng dẫn bắt đầu
- NÊN · empty
- Vì sao: Dùng một câu báo trạng thái và thêm một bước nếu có, tối đa 100 ký tự để chừa chỗ cho nút riêng ở 375 px.
- Đúng: Giỏ hàng chưa có sản phẩm. Xem sản phẩm để bắt đầu mua sắm.
- Sai: Giỏ hàng của bạn hiện chưa có sản phẩm nào để tiến hành đặt mua, vì vậy hãy quay về trang chủ để tiếp tục tìm và chọn những sản phẩm phù hợp.
- Soát: `tối đa 100 ký tự`
- Nguồn: [C-S02] · [C-S10] · [C-S24] · [C-S28]

#### C-F12 · Dùng một cụm từ cho mỗi nhãn
- NÊN · label
- Vì sao: Dùng một thuộc tính, quyền lợi hoặc trạng thái, tối đa 20 ký tự để nhãn dễ đặt cạnh giá và các nhãn khác ở 375 px.
- Đúng: Trả góp 0%
- Sai: Trả góp 0% qua thẻ tín dụng trong 12 tháng
- Soát: `tối đa 20 ký tự`
- Nguồn: [C-S10] · [C-S18] · [C-S21]

#### C-F14 · Dùng tên trường ngắn và tách gợi ý nhập
- NÊN · field
- Vì sao: Dùng cụm danh từ cho nhãn và một chỉ dẫn khi cần. Giữ từng dòng tối đa 40 ký tự để dễ bố trí cạnh ô nhập ở 375 px.
- Đúng: Địa chỉ giao hàng
- Đúng: Nhập số nhà và tên đường
- Sai: Nhập đầy đủ thông tin địa chỉ giao hàng của bạn vào ô bên dưới để tiếp tục đặt hàng.
- Soát: `tối đa 40 ký tự`
- Nguồn: [C-S04] · [C-S11] · [C-S19] · [C-S28]

#### C-F15 · Gói xác nhận thành câu hỏi và hậu quả chính
- NÊN · dialog
- Vì sao: Hỏi hành động gì và nêu một hậu quả chính, tối đa 130 ký tự cho nội dung trước hàng nút ở 375 px. Giữ thông tin giao dịch thiết yếu và cho phép nội dung xuống dòng khi cần.
- Đúng: Hủy đơn hàng? Mã giảm giá đã dùng sẽ không được khôi phục.
- Sai: Bạn có muốn hủy đơn hàng đã đặt trên website của chúng tôi hay không? Nếu chọn đồng ý, mã giảm giá mà bạn đã áp dụng cho đơn này sẽ không được khôi phục để sử dụng lại.
- Soát: `tối đa 130 ký tự`
- Nguồn: [C-S04] · [C-S11] · [C-S20] · [C-S24]

#### C-F16 · Bỏ dấu chấm cuối nhãn nút
- PHẢI · button
- Vì sao: Nhãn nút dùng cụm hành động ngắn. Câu giải thích có thể đứng cạnh nút và dùng dấu kết câu theo C-F06.
- Đúng: Lưu địa chỉ
- Sai: Lưu địa chỉ.
- Soát: `cấm /\.\s*$/`
- Nguồn: [C-S02] · [C-S03] · [C-S04]

### Luật viết

#### C-R01 · Gọi khách là bạn khi cần đại từ
- PHẢI · tất cả
- Vì sao: Một cách xưng hô chung giữ trải nghiệm nhất quán từ chọn sản phẩm đến sau mua.
- Đúng: Bạn có thể đổi địa chỉ trước khi đơn hàng được giao.
- Sai: Quý khách có thể đổi địa chỉ trước khi đơn hàng được giao.
- Soát: `cấm "quý khách" "quý khách hàng"`
- Nguồn: [C-S02] · [C-S05] · [C-S07]

#### C-R02 · Viết tên khách hiểu thay cho mã nội bộ
- PHẢI · tất cả
- Vì sao: Khách cần hiểu quyền lợi và bước đang thực hiện. Viết tên ngành hàng và tên bước theo chức năng thực tế. Khi CE, GD hoặc PK là một phần tên kỹ thuật chính thức, kiểm tra theo ngữ cảnh.
- Đúng: Xem điều kiện nhận phiếu mua hàng và bảo hành mở rộng.
- Sai: Xem CTBH để nhận PMH và BHMR trên Precart.
- Sai: Xem CE, ICT, GD và PK đang ưu đãi.
- Soát: `cấm "CTBH" "PMH" "BHMR" "Precart" "ICT"`
- Soát: `cấm /(?<![\p{L}\p{N}])(CE|GD|PK)(?![\p{L}\p{N}])/`
- Nguồn: [C-S01] · [C-S02] · [C-S07]

#### C-R05 · Mô tả lỗi nhập bằng trạng thái của ô
- PHẢI · error
- Vì sao: Chỉ tên ô và vấn đề quan sát được để khách biết cần sửa ở đâu.
- Đúng: Địa chỉ giao hàng còn thiếu số nhà. Bổ sung số nhà để tiếp tục.
- Sai: Bạn nhập sai địa chỉ rồi. Hãy nhập cho đúng.
- Nguồn: [C-S03] · [C-S09] · [C-S11]

#### C-R06 · Ghép lỗi với bước xử lý tiếp theo
- PHẢI · error
- Vì sao: Nêu việc gì chưa thực hiện được rồi chỉ cách sửa hoặc kênh hỗ trợ phù hợp. Chỉ nêu nguyên nhân và hướng dẫn đã biết.
- Đúng: Chưa lưu được địa chỉ giao hàng. Thử lưu lại.
- Sai: Lỗi 500.
- Nguồn: [C-S04] · [C-S09] · [C-S11]

#### C-R07 · Trình bày lựa chọn tự nguyện bằng chữ trung tính
- PHẢI · button, label, body, dialog, promo
- Vì sao: Chữ cần phản ánh đúng quyền lựa chọn và thông tin thực tế. Dùng tên lựa chọn tương xứng và chỉ báo khan hiếm hoặc thời hạn theo dữ liệu thật.
- Đúng: Bỏ qua gói bảo hành
- Đúng: Mua gói bảo hành
- Sai: Tôi chấp nhận mất quyền bảo vệ thiết bị.
- Sai: Chỉ còn 1 suất! Ưu đãi hết sau 5 phút!
- Nguồn: [C-S06] · [C-S10] · [C-S14] · [C-S17]

#### C-R08 · Đặt tên nút theo hành động thực tế
- PHẢI · button
- Vì sao: Nhãn cần cho khách biết bấm xong sẽ xảy ra việc gì. Luồng chỉ thêm sản phẩm dùng Thêm vào giỏ, luồng chọn phương thức thanh toán dùng Chọn cách thanh toán.
- Đúng: Thêm vào giỏ
- Sai: Thanh toán ngay
- Nguồn: [C-S02] · [C-S04] · [C-S10] · [C-S18]

#### C-R10 · Ghi đích đến ngay trong chữ liên kết
- PHẢI · link
- Vì sao: WCAG 2.2 mục 2.4.4 yêu cầu xác định được mục đích liên kết từ chữ hoặc ngữ cảnh có thể xác định bằng chương trình. Ghi rõ đích đến trong chữ để khách đọc độc lập vẫn hiểu.
- Đúng: Xem điều kiện đổi trả
- Sai: Bấm vào đây
- Sai: Xem thêm
- Soát: `cấm "bấm vào đây" "nhấn vào đây" "click here"`
- Soát: `cấm /^xem thêm$/i`
- Nguồn: [C-S10] · [C-S11]

## Domain E-commerce

Áp cho mọi câu chữ của E-commerce.

### Phạm vi
Chữ cho luồng mua bán trên web và app của TGDĐ, ĐMX, TopZone: từ xem sản phẩm, đặt hàng, thanh toán tới nhận hàng và dịch vụ sau mua.

### Bối cảnh
- Khách mua điện thoại, điện máy, gia dụng cho bản thân và gia đình
- Hay so giá, khuyến mãi, trả góp trước khi chốt; mua online lẫn tại cửa hàng

### Luật giọng

#### C-V05 · Nói thẳng khi hàng hết hoặc đơn giao trễ
- PHẢI · body, label, empty, push, sms, email
- Vì sao: Một trạng thái cụ thể và bước tiếp theo đã xác nhận giúp khách chủ động đổi phương án.
- Đúng: Đơn 582941 giao trễ. Chúng tôi sẽ cập nhật trước 18:00 ngày 15/12/2026.
- Đúng: iPhone 16 màu đen đã hết hàng. Bạn có thể chọn màu khác.
- Sai: Đơn hàng sẽ tới sớm thôi, bạn cứ yên tâm nhé!
- Nguồn: [C-S05] · [C-S06] · [C-S12] · [C-S17]

### Luật viết

#### C-R03 · Chặn từ tuyệt đối để kiểm tra hồ sơ quảng cáo
- PHẢI · promo, label, title, body, push, sms, email
- Vì sao: Với chữ quảng cáo, khoản 11 Điều 8 Luật Quảng cáo yêu cầu tài liệu hợp pháp cho tuyên bố tuyệt đối hoặc tương đương. Dòng soát đánh dấu cụm cần kiểm. Người duyệt đọc theo ngữ cảnh, đối chiếu cả cách nói tương đương và hồ sơ trước khi phát hành.
- Đúng: Giảm 300.000đ khi mua iPhone 16 từ 12/12/2026 đến 20/12/2026.
- Sai: Giá iPhone 16 tốt nhất Việt Nam.
- Sai: Nhà bán lẻ số 1 Việt Nam.
- Soát: `cấm "tốt nhất" "duy nhất" "giá thấp nhất" "rẻ nhất" "số một" "số 1" "number one"`
- Nguồn: [C-S13]

#### C-R09 · Dùng tiếng Việt cho thao tác mua hàng
- PHẢI · tất cả
- Vì sao: Dùng thuật ngữ trong bảng Thuật ngữ khi giao diện có cách diễn đạt tiếng Việt rõ nghĩa. Giữ nguyên tên riêng và tên hiển thị chính thức của sản phẩm hoặc phương thức thanh toán.
- Đúng: Nhập mã giảm giá rồi kiểm tra giỏ hàng.
- Sai: Apply voucher rồi checkout.
- Soát: `cấm "apply voucher" "checkout" "sale off" "deal sốc"`
- Nguồn: [C-S02] · [C-S07] · [C-S18] · [C-S20]

#### C-R11 · Phân biệt giá niêm yết với tiền góp và phí giao
- PHẢI · body, label, promo, dialog
- Vì sao: Điều 29 Luật Giá yêu cầu niêm yết rõ ràng và tránh gây nhầm lẫn. Khoản 1 Điều 37 Luật Bảo vệ quyền lợi người tiêu dùng quy định cung cấp thông tin giá và chi phí liên quan khi giao dịch từ xa.
- Đúng: Giá bán 12.000.000đ. Trả góp từ 1.000.000đ/tháng. Phí giao hàng 30.000đ.
- Sai: Chỉ 1.000.000đ cho sản phẩm này.
- Nguồn: [C-S16] · [C-S17] · [C-S19]

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| giỏ hàng | cart, shopping cart | Tên nơi giữ sản phẩm trước khi đặt. [C-S18] · [C-S27] |
| thêm vào giỏ | add to cart, add to bag | Dùng trên nút chỉ thêm sản phẩm. [C-S18] · [C-S20] · [C-S26] |
| mua ngay | buy now | Dùng khi vào luồng mua ngay. [C-S19] · [C-S24] |
| đặt hàng | place order | Dùng cho thao tác gửi đơn. [C-S22] · [C-S24] |
| đơn hàng | order | Dùng cho giao dịch đã được tạo. [C-S21] · [C-S28] |
| mã đơn hàng | order ID, order number | Dùng cho mã để tra cứu hoặc liên hệ hỗ trợ. [C-S17] · [C-S26] |
| hủy đơn hàng | cancel order | Dùng khi thao tác áp dụng cho cả đơn. [C-S04] · [C-S17] |

## Sub-domain Informations (`informations`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Thông tin sản phẩm và tình trạng hàng: tên, phiên bản, thông số, đánh giá, so sánh, còn hàng hoặc hết hàng.

### Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Hết hàng | Thẳng thắn, đưa lựa chọn nếu có | iPhone 16 màu đen đã hết hàng. Bạn có thể chọn màu khác. |

_Chưa có luật riêng._

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| trang sản phẩm | precart | Precart là tên nội bộ của vùng trước giỏ hàng (trang sản phẩm, thanh mua dính, gợi ý mua kèm). Chữ cho khách gọi theo vùng cụ thể. [C-S01] |
| hết hàng | out of stock, sold out | Dùng cho sản phẩm hoặc phiên bản không còn có thể đặt mua. [C-S10] · [C-S17] |
| thông báo khi có hàng | notify me | Dùng khi khách đăng ký nhận báo có hàng trở lại. [C-S10] |

## Sub-domain Logistics (`logistics`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Giao hàng tận nhà, nhận tại cửa hàng, phí giao, mốc giao, theo dõi đơn, giao trễ.

### Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Giao trễ hoặc sự cố đơn hàng | Nhận trách nhiệm, cập nhật điều đã biết | Đơn 582941 giao trễ. Chúng tôi sẽ báo lại trước 18:00 ngày 15/12/2026. |

### Luật viết

#### C-R12 · Phân biệt mốc giao dự kiến và mốc đã xác nhận
- PHẢI · body, label, toast, push, sms, email
- Vì sao: Khách cần biết mốc nào dùng để lên kế hoạch. Chỉ nêu cam kết khi mốc đã được hệ thống hoặc đơn vị giao hàng xác nhận.
- Đúng: Dự kiến giao 14:00–18:00 ngày 15/12/2026.
- Sai: Chắc chắn giao lúc 14:00 ngày 15/12/2026.
- Nguồn: [C-S17] · [C-S18] · [C-S26]

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| theo dõi đơn hàng | track order | Dùng khi mở tiến độ giao hoặc xử lý đơn. [C-S21] · [C-S26] |
| giao hàng | shipping, delivery, ship hàng | Dùng cho hình thức giao tới địa chỉ. [C-S17] · [C-S18] · [C-S26] |
| phí giao hàng | shipping fee, phí ship | Dùng cho chi phí vận chuyển. [C-S17] · [C-S24] |
| miễn phí giao hàng | freeship, free shipping | Dùng khi phí giao thực bằng 0đ theo điều kiện áp dụng. [C-S19] · [C-S23] · [C-S24] |
| nhận tại cửa hàng | store pickup, click and collect | Dùng cho lựa chọn khách đến lấy hàng. [C-S18] · [C-S26] |
| dự kiến giao | estimated delivery, ETA | Dùng cho mốc ước tính khi giao tới địa chỉ. [C-S17] · [C-S26] |

## Sub-domain Mini games (`mini-games`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Trò chơi nhận quà trên app và web: vòng quay, nhiệm vụ, tích điểm, đổi quà, thông báo trúng thưởng.

_Chưa có luật riêng._

## Sub-domain Payments (`payments`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Thanh toán, trả góp nhiều hình thức (0%, thẻ tín dụng, công ty tài chính), trả trước, hoàn tiền.

### Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Thanh toán | Chính xác, phân biệt chờ và đã hoàn tất | Đã nhận 2.600.000đ cho đơn hàng 582941. |

_Chưa có luật riêng._

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| thanh toán | checkout | Dùng cho bước hoặc hành động thanh toán. [C-S19] · [C-S22] |
| trả góp 0% | zero interest, installment 0% | Dùng khi lãi suất thực bằng 0%. Nêu phí và kỳ hạn riêng nếu có. [C-S17] · [C-S18] |
| kỳ hạn trả góp | installment term | Dùng cho thời gian trả góp. [C-S18] · [C-S19] |
| trả trước | down payment | Dùng cho số tiền khách trả ban đầu. [C-S18] · [C-S21] |
| hoàn tiền | refund, refund tiền | Dùng khi khoản đã thanh toán được trả lại. [C-S17] · [C-S27] |

## Sub-domain Promotions (`promotions`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Khuyến mãi theo từng sản phẩm, mã giảm giá, phiếu mua hàng, quà tặng, banner chương trình.

### Giọng theo tình huống
| Tình huống | Giọng | Ví dụ |
|---|---|---|
| Khuyến mãi | Hào hứng vừa phải, nêu quyền lợi cụ thể | Giảm 300.000đ cho đơn từ 5.000.000đ đến hết 20/12/2026. |

### Luật giọng

#### C-V06 · Đặt lợi ích cụ thể lên đầu câu khuyến mãi
- NÊN · label, promo, push, sms, email
- Vì sao: Khách có thể đọc lướt quyền lợi trước khi xem điều kiện áp dụng.
- Đúng: Giảm 300.000đ cho đơn từ 5.000.000đ đến hết 20/12/2026.
- Sai: Chốt đơn liền tay kẻo tiếc!
- Nguồn: [C-S02] · [C-S10] · [C-S14] · [C-S19]

### Luật định dạng

#### C-F13 · Gói quyền lợi và điều kiện chính ở đầu khối khuyến mãi
- NÊN · promo
- Vì sao: Giữ câu chính tối đa 100 ký tự để khách đọc lướt ở 375 px. Đặt thời hạn và điều kiện ảnh hưởng quyền lợi trong cùng khối, dùng liên kết có đích rõ để mở thể lệ đầy đủ.
- Đúng: Giảm 300.000đ cho đơn từ 5.000.000đ đến hết 20/12/2026.
- Sai: Chào đón mùa mua sắm với chương trình ưu đãi đặc biệt dành tặng bạn, giảm 300.000đ cho các đơn hàng đủ điều kiện từ 5.000.000đ đến hết 20/12/2026.
- Soát: `tối đa 100 ký tự`
- Nguồn: [C-S10] · [C-S14] · [C-S18] · [C-S20]

### Luật viết

#### C-R04 · Công khai thời hạn và điều kiện khuyến mãi
- PHẢI · promo, label, body, push, sms, email
- Vì sao: Thông báo chương trình phải có thời gian bắt đầu, kết thúc, địa bàn và điều kiện cụ thể nếu có theo điểm d, đ khoản 1 Điều 97. Với nhãn ngắn, đặt điều kiện ảnh hưởng đến quyền lợi sát thông điệp và dẫn tới thể lệ đầy đủ.
- Đúng: Giảm 300.000đ cho đơn từ 5.000.000đ tại TP.HCM, từ 12/12/2026 đến 20/12/2026.
- Sai: Giảm ngay 300.000đ cho mọi đơn.
- Nguồn: [C-S14] · [C-S15]

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| phiếu mua hàng | PMH, gift voucher | Dùng cho quyền mua hàng ghi trên phiếu. [C-S01] · [C-S19] |
| mã giảm giá | voucher, coupon, promo code | Dùng khi mã nhập làm giảm tiền đơn. Phiếu mua hàng giữ tên riêng theo quyền lợi thực tế. [C-S22] · [C-S23] · [C-S28] |
| khuyến mãi | CTBH, promotion | Dùng trên UI cho chương trình có ưu đãi. Giữ thuật ngữ gốc khi dẫn tên điều luật. [C-S01] · [C-S14] · [C-S20] |
| ưu đãi | deal sốc, hot deal | Dùng cho quyền lợi cụ thể khách có thể nhận. [C-S19] · [C-S23] |
| giảm giá | sale off | Dùng khi giá mua thực sự giảm. [C-S14] · [C-S15] |

## Sub-domain Services (`services`)

CHỈ áp cho câu chữ thuộc lĩnh vực này.

### Phạm vi
Dịch vụ đi kèm và sau mua: lắp đặt, bảo hành chính hãng, gói bảo hành mở rộng, bảo hành 1 đổi 1, thu cũ đổi mới, đổi trả.

_Chưa có luật riêng._

### Thuật ngữ
| Dùng | Tránh | Ghi chú |
|---|---|---|
| bảo hành chính hãng | official warranty | Dùng khi bảo hành theo chính sách hãng. [C-S17] · [C-S19] |
| bảo hành mở rộng | BHMR, extended warranty | Dùng cho gói mở rộng phạm vi hoặc thời hạn. Ghi rõ phạm vi thực tế. [C-S01] · [C-S17] |
| bảo hành 1 đổi 1 | BH 1 đổi 1, BH 1-1 | Dùng theo tên gói và điều kiện đã duyệt. [C-S01] · [C-S17] |
| thu cũ đổi mới | trade-in, trade in | Dùng cho chương trình nhận thiết bị cũ để đổi sang thiết bị mới. [C-S01] · [C-S19] |
| đổi trả | return policy | Dùng cho nhóm chính sách đổi hoặc trả. [C-S17] · [C-S24] |
| lắp đặt | installation, install tại nhà | Dùng khi khách đặt hoặc xem dịch vụ lắp đặt có áp dụng. [C-S01] · [C-S17] |

## Nguồn đã dẫn

| Mã | Nguồn | Link |
|---|---|---|
| C-S01 | Quy ước nội bộ MWG: thuật ngữ nội bộ (chỉ thị của tổ chức) + cách viết giá `2.600.000đ`, rút gọn `-900k` · `-1,45tr` (DMX-AI-UI `.claude/rules/ui-chung.md`) — bản chép ở `base/context.md` | nội bộ |
| C-S02 | Shopify Polaris — Content và hướng dẫn giọng cho ứng dụng | https://shopify.dev/docs/apps/design/content |
| C-S03 | Google Material Design — Writing, bản hướng dẫn M1 | https://m1.material.io/style/writing.html |
| C-S04 | Apple Human Interface Guidelines — Writing | https://developer.apple.com/design/human-interface-guidelines/writing |
| C-S05 | Atlassian Design — Voice and tone | https://atlassian.design/foundations/content/voice-tone |
| C-S06 | Mailchimp Content Style Guide — Voice and Tone | https://styleguide.mailchimp.com/voice-and-tone/ |
| C-S07 | GOV.UK — A to Z style guide | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/ |
| C-S08 | Microsoft Writing Style Guide — Capitalization | https://learn.microsoft.com/en-us/style-guide/capitalization |
| C-S09 | Nielsen Norman Group — Error-Message Guidelines | https://www.nngroup.com/articles/error-message-guidelines/ |
| C-S10 | Nielsen Norman Group — The 3 I’s of Microcopy | https://www.nngroup.com/articles/3-is-of-microcopy/ |
| C-S11 | W3C — WCAG 2.2, mục 2.4.4, 3.3.1–3.3.4 | https://www.w3.org/TR/WCAG22/ |
| C-S12 | Nielsen Norman Group — The 3 C’s of Informational Microcopy | https://www.nngroup.com/articles/3-cs-microcopy/ |
| C-S13 | Luật Quảng cáo, 88/VBHN-VPQH, khoản 11 Điều 8 | https://congbao.chinhphu.vn/tai-ve-van-ban-so-88-vbhn-vpqh-45976-58538?format=pdf#page=7 |
| C-S14 | Luật Thương mại 2005, 113/VBHN-VPQH, Điều 97, 98 và khoản 5 Điều 100 | https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/9/113-vbhn-vpqh.pdf#page=28 |
| C-S15 | Nghị định 81/2018/NĐ-CP về xúc tiến thương mại, khoản 1 Điều 3 | https://congbao.chinhphu.vn/tai-ve-van-ban-so-81-2018-nd-cp-26570-22607?format=pdf#page=2 |
| C-S16 | Luật Giá 2023, 25/VBHN-VPQH sau sửa đổi năm 2025, Điều 29 | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/25-vbhn-vpqh.pdf#page=24 |
| C-S17 | Luật Bảo vệ quyền lợi người tiêu dùng 2023, 47/VBHN-VPQH, Điều 10, 21, 30, 37 và 38 | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/47-vbhn-vpqh.pdf#page=25 |
| C-S18 | CellphoneS — iPhone 16 128GB | https://cellphones.com.vn/iphone-16.html?product_id=90124 |
| C-S19 | FPT Shop — iPhone 16 128GB | https://fptshop.com.vn/dien-thoai/iphone-16-128gb?sku=00911195 |
| C-S20 | Nguyễn Kim — Chi tiết TV Samsung, giao diện mobile | https://m.nguyenkim.com/smart-ai-tivi-samsung-mini-led-4k-55-inch-ua55m77h-UA55M77H |
| C-S21 | Điện Máy Chợ Lớn — Ngành hàng điện tử | https://dienmaycholon.com/dien-tu |
| C-S24 | Tiki — iPhone 18 Pro, trang sản phẩm | https://tiki.vn/product-p279703094.html?spid=279703112 |
| C-S26 | Apple Store — Delivery and Pickup | https://www.apple.com/shop/shipping-pickup |
| C-S27 | Amazon — AirPods 4, phiên khách giao tới Việt Nam | https://www.amazon.com/dp/B0DGHMNQ5Z |
| C-S28 | CellphoneS — Giỏ hàng, phiên khách | https://cellphones.com.vn/cart/ |
