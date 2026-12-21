# Bộ rule đánh giá UX (nền NN/g)

Bộ rule để designer đánh giá **từng ảnh UI tham chiếu** (screenshot tĩnh) — ưu tiên ô sản phẩm / trang listing e-commerce, nhưng nhóm A dùng được cho mọi màn. Nội dung diễn đạt lại từ các bài Nielsen Norman Group (NN/g) đã đọc, link ở từng rule.
**Cách dùng:** mỗi nhận xét ưu / nhược phải gắn **1 mã rule** (vd `E3`, `H8`); không gắn được mã nào thì ghi là nhận xét "ngoài bộ rule". Chỉ nhận xét điều nhìn thấy trong ảnh — hành vi không thấy được (hover, loading, lỗi) thì ghi "không kiểm được từ ảnh tĩnh".
**Mức độ nghiêm trọng (thang 0–4):** 0 = không phải vấn đề · 1 = thẩm mỹ, sửa khi rảnh · 2 = nhỏ, ưu tiên thấp · 3 = lớn, cần sửa sớm · 4 = thảm hoạ, phải sửa trước khi ra mắt. Thang này theo cách chấm severity quen thuộc của NN/g nhưng **không có trong các bài đã đọc** dưới đây — xem là **quy ước của repo**.

---

## Nhóm A — 10 usability heuristics (H1–H10)

Nguồn chung: https://www.nngroup.com/articles/ten-usability-heuristics/ (Jakob Nielsen; gốc 1994, cập nhật ví dụ 2020).

### H1 · Visibility of System Status — Thấy trạng thái hệ thống
- **Hỏi khi nhìn ảnh:** Ảnh có cho biết người dùng đang ở đâu, đã chọn gì, đang lọc gì? Trạng thái của món hàng (còn hàng, đã thêm giỏ, đã yêu thích) có hiện ra không?
- **Dấu hiệu vi phạm:**
  - Bộ lọc đang áp không hiện thành chip / không có số kết quả
  - Nút yêu thích, so sánh không có trạng thái "đã chọn" phân biệt được
  - Không có breadcrumb / tiêu đề cho biết đang ở danh mục nào
- **Áp vào ô sản phẩm / listing:**
  - Nhãn "Hết hàng", "Còn 2 máy", "Có tại siêu thị gần bạn" hiển thị ngay trên ô
  - Ô đã tick "So sánh" phải đổi trạng thái rõ, kèm thanh đếm "Đã chọn 2/3"
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H2 · Match Between System and the Real World — Nói ngôn ngữ người dùng
- **Hỏi khi nhìn ảnh:** Nhãn, tên nút, tên KM có dùng từ khách hiểu, hay từ nội bộ / mã chương trình?
- **Dấu hiệu vi phạm:**
  - Thuật ngữ nội bộ hoặc tên thương hiệu tự đặt thay cho từ thông dụng
  - Thông số viết tắt khó hiểu, không có đơn vị quen thuộc
  - Thứ tự thông tin không theo thứ tự khách cân nhắc
- **Áp vào ô sản phẩm / listing:**
  - "PMH 500K" thay vì "Phiếu mua hàng 500.000đ" — khách mới khó hiểu
  - Tên CTBH kiểu mã chiến dịch hiện thẳng lên nhãn ô sản phẩm
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H3 · User Control and Freedom — Có lối thoát
- **Hỏi khi nhìn ảnh:** Có cách bỏ lọc, bỏ chọn, đóng popup, quay lại dễ thấy không?
- **Dấu hiệu vi phạm:**
  - Popup / bottom sheet không có nút đóng rõ
  - Chip lọc không có dấu × để bỏ từng điều kiện, không có "Xoá tất cả"
  - Bỏ một món khỏi danh sách so sánh không có đường quay lại
- **Áp vào ô sản phẩm / listing:**
  - Thanh so sánh cho phép gỡ từng máy và xoá hết
  - Chọn nhầm biến thể (màu, dung lượng) trên ô đổi lại được ngay, không phải vào trang chi tiết
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H4 · Consistency and Standards — Nhất quán và theo chuẩn
- **Hỏi khi nhìn ảnh:** Các ô cùng loại có cùng bố cục, cùng vị trí giá / nhãn / nút? Icon có theo quy ước quen thuộc (Jakob's Law: khách quen cách các site khác làm)?
- **Dấu hiệu vi phạm:**
  - Giá ô này nằm trên tên, ô kia nằm dưới
  - Cùng một nghĩa nhưng nhiều cách gọi ("Trả góp 0%", "Góp 0đ", "0% lãi suất")
  - Icon dùng khác nghĩa phổ biến (vd ngôi sao không phải để lưu / đánh giá)
- **Áp vào ô sản phẩm / listing:**
  - Màu nhãn KM thống nhất theo loại (giảm giá, quà tặng, trả góp)
  - Nút "So sánh" cùng vị trí, cùng kiểu ở mọi ô
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H5 · Error Prevention — Phòng lỗi trước
- **Hỏi khi nhìn ảnh:** Giao diện có ngăn khách chọn thứ không mua được, hoặc hiểu sai điều kiện trước khi bấm?
- **Dấu hiệu vi phạm:**
  - Biến thể hết hàng vẫn chọn được như bình thường
  - Giá / KM có điều kiện nhưng điều kiện không hiện cạnh đó
  - Nút hành động có hậu quả (mua ngay) đặt sát nút phụ, dễ bấm nhầm
- **Áp vào ô sản phẩm / listing:**
  - Ô màu / dung lượng hết hàng phải gạch hoặc làm mờ
  - Giá "chỉ áp khi trả góp qua thẻ X" ghi ngay dưới giá, không để khách phát hiện ở giỏ
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H6 · Recognition Rather than Recall — Nhìn là nhận ra, không bắt nhớ
- **Hỏi khi nhìn ảnh:** Khách có phải nhớ thông tin từ màn trước để quyết định không? Lựa chọn có hiện sẵn trên màn?
- **Dấu hiệu vi phạm:**
  - Thông số quan trọng chỉ có ở trang chi tiết, khách phải mở từng máy rồi nhớ để so
  - Bộ lọc đã chọn không hiện lại
  - Mã giảm giá biến mất ở bước sau, khách phải tự nhớ
- **Áp vào ô sản phẩm / listing:**
  - Hiện 2–3 thông số phân biệt (RAM/ROM, inch, lít, công suất) ngay trên ô
  - Ô màu (swatch) cho thấy các màu đang có thay vì ghi "Nhiều màu"
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H7 · Flexibility and Efficiency of Use — Có lối tắt cho người quen
- **Hỏi khi nhìn ảnh:** Có thao tác nhanh (quick view, thêm giỏ từ listing, lọc nhanh) cho người đã biết mình muốn gì, mà không làm rối người mới?
- **Dấu hiệu vi phạm:**
  - Mọi hành động đều bắt vào trang chi tiết
  - Lối tắt nhiều đến mức che nội dung chính của ô
- **Áp vào ô sản phẩm / listing:**
  - Chip lọc nhanh phía trên listing (hãng, mức giá) cho khách đã rõ nhu cầu
  - Quick view / chọn biến thể ngay trên ô — chỉ khi ô vẫn gọn (xem `E7`)
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H8 · Aesthetic and Minimalist Design — Gọn, chỉ giữ thứ cần
- **Hỏi khi nhìn ảnh:** Mỗi phần tử trên ô có phục vụ quyết định mua không? Thứ phụ có đang tranh chỗ với giá, tên, ảnh?
- **Dấu hiệu vi phạm:**
  - Quá nhiều nhãn, sticker, badge chồng lên ảnh
  - Thông tin lặp (giá ghi 2 lần, KM ghi ở cả nhãn lẫn dòng chữ)
  - Trang trí làm khó đọc thông tin chính
- **Áp vào ô sản phẩm / listing:**
  - Ô có 4–5 nhãn KM cùng lúc khiến giá bị chìm
  - Lưu ý: tối giản không có nghĩa phải flat design — là bỏ thứ không giúp mục tiêu chính
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H9 · Help Users Recognize, Diagnose, and Recover from Errors — Báo lỗi dễ hiểu, chỉ cách sửa
- **Hỏi khi nhìn ảnh:** (Nếu ảnh có trạng thái lỗi / không có kết quả) thông báo có nói rõ vấn đề bằng lời thường và gợi ý bước tiếp?
- **Dấu hiệu vi phạm:**
  - Mã lỗi, câu kỹ thuật
  - Màn "Không tìm thấy sản phẩm" không gợi ý bỏ bớt lọc / sản phẩm gần giống
  - Lỗi không nổi bật về thị giác
- **Áp vào ô sản phẩm / listing:**
  - Lọc ra 0 kết quả → hiện chip lọc đang dùng + nút bỏ từng chip
  - Hết hàng → gợi ý "Nhận thông báo khi có hàng" hoặc máy tương đương
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

### H10 · Help and Documentation — Trợ giúp đúng chỗ
- **Hỏi khi nhìn ảnh:** Chỗ dễ khó hiểu (điều kiện trả góp, gói bảo hành, thuật ngữ thông số) có giải thích ngắn tại chỗ (tooltip, dòng phụ) không?
- **Dấu hiệu vi phạm:**
  - Thuật ngữ khó mà không có giải thích
  - Trợ giúp dồn vào một trang FAQ xa ngữ cảnh
- **Áp vào ô sản phẩm / listing:**
  - Icon "i" cạnh nhãn "Trả góp 0%" mở điều kiện ngắn
  - Giải thích BHMR / 1 đổi 1 trong 1 dòng, link chi tiết sau
- **Nguồn:** https://www.nngroup.com/articles/ten-usability-heuristics/

---

## Nhóm B — Rule riêng e-commerce / listing / card / thị giác (E1–E16)

### E1 · Visual Hierarchy — Thứ bậc thị giác đúng thứ tự quan trọng
- **Hỏi khi nhìn ảnh:** Nheo mắt / làm mờ ảnh (squint test): thứ nổi nhất có phải thứ quan trọng nhất (ảnh → tên → giá)? Có khoảng 3 cấp rõ (chính, phụ, nội dung)?
- **Dấu hiệu vi phạm:**
  - Phần tử nổi nhất không phải nội dung chính (vd sticker KM màu gắt lấn ảnh và giá)
  - Mọi thứ cùng cỡ, cùng màu — không có gì nổi
  - Quá nhiều màu / kiểu nhấn mạnh; chỉ dùng màu để phân biệt (bất lợi cho người mù màu)
- **Áp vào ô sản phẩm / listing:**
  - Giá bán là chữ lớn nhất trong khối giá; giá gạch, % giảm nhỏ hơn
  - Đỏ dành cho cảnh báo / nhấn mạnh có chủ đích, không rải khắp ô
- **Số liệu / mốc:** bài gợi ý tối đa ~3 cỡ chữ, ~2 màu chính + 2 màu phụ, không quá 3 kiểu tương phản; squint test làm mờ 5–10px để xem nhóm, ~20px để thấy phần tử lấn át.
- **Nguồn:** https://www.nngroup.com/articles/visual-hierarchy-ux-definition/

### E2 · Grouping & Proximity — Nhóm thông tin bằng khoảng cách
- **Hỏi khi nhìn ảnh:** Khoảng cách trong nhóm (tên + thông số, giá + KM) có nhỏ hơn khoảng cách giữa các nhóm? Nhìn có biết nhãn nào thuộc ô nào?
- **Dấu hiệu vi phạm:**
  - Khoảng cách đều nhau khắp ô, không thấy nhóm
  - Nhãn KM nằm giữa 2 ô, không rõ thuộc ô nào
  - Phải kiểm cả với nội dung thật (tên dài, nhiều nhãn) — template đẹp có thể vỡ khi đổ data thật
- **Áp vào ô sản phẩm / listing:**
  - Cụm giá (giá bán, giá gạch, % giảm) dính nhau thành 1 khối
  - Cụm quà / KM tách khỏi cụm giá bằng khoảng trắng hoặc nền nhạt
- **Nguồn:** https://www.nngroup.com/articles/visual-hierarchy-ux-definition/

### E3 · Cognitive Load — Giảm tải nhận thức thừa
- **Hỏi khi nhìn ảnh:** Ô bắt khách đọc, nhớ, tính toán bao nhiêu thứ không giúp quyết định? Có chi tiết trình bày nào không mang nghĩa?
- **Dấu hiệu vi phạm:**
  - Visual clutter: link lặp, ảnh trang trí không liên quan, nhiều kiểu chữ vô nghĩa
  - Bắt khách tự tính (giá sau giảm, giá sau PMH, tiền góp mỗi tháng)
  - Bố cục / nhãn lạ, khác mental model khách đã quen từ site khác
- **Áp vào ô sản phẩm / listing:**
  - Hiện sẵn "Góp 1.250.000đ/tháng" thay vì chỉ "Trả góp 0%" để khách tự chia
  - Bỏ bớt nhãn trùng nghĩa để còn chỗ cho thông số phân biệt
- **Ghi chú:** phân biệt intrinsic load (cần thiết để hiểu sản phẩm — giữ) và extraneous load (do trình bày — cắt).
- **Nguồn:** https://www.nngroup.com/articles/minimize-cognitive-load/

### E4 · Information Scent — Đủ "mùi" để khách đoán đúng trước khi bấm
- **Hỏi khi nhìn ảnh:** Chỉ nhìn ô / link, khách có đoán đúng bấm vào sẽ thấy gì? Ảnh có đại diện đúng nội dung?
- **Dấu hiệu vi phạm:**
  - Nhãn chung chung ("Xem thêm", "Khám phá") đứng một mình
  - Thumbnail danh mục chọn vì đẹp chứ không điển hình cho danh mục
  - Tiêu đề / nhãn hứa quá (clickbait) — tăng click ngắn hạn, mất niềm tin dài hạn
- **Áp vào ô sản phẩm / listing:**
  - Banner "Giảm đến 50%" nhưng bấm vào toàn máy giảm 5% → mất tin cả các KM thật sau đó
  - Ô danh mục "Tủ lạnh Inverter" dùng ảnh tủ lạnh thật, không dùng ảnh lifestyle mơ hồ
  - Review / đánh giá sao cũng là tín hiệu tăng scent (social foraging)
- **Nguồn:** https://www.nngroup.com/articles/information-scent/

### E5 · First 2 Words — Đưa từ khoá lên đầu tên / nhãn
- **Hỏi khi nhìn ảnh:** Chỉ đọc ~2 từ đầu (khoảng 11 ký tự) của tên sản phẩm / nhãn / link, khách có nhận ra đó là gì và khác ô bên cạnh ở đâu?
- **Dấu hiệu vi phạm:**
  - Mở đầu bằng cụm rào đón / chung chung ("Giới thiệu…", "Siêu phẩm…", "[HOT]…")
  - Thông tin phân biệt (dung lượng, inch, model) bị đẩy ra cuối và bị cắt "…"
  - Tên tự đặt, khách không hiểu
- **Áp vào ô sản phẩm / listing:**
  - "iPhone 16 Pro Max 256GB" tốt hơn "Điện thoại Apple chính hãng iPhone 16 Pro Max…"
  - Nhãn KM bắt đầu bằng lợi ích: "Giảm 2 triệu…" thay vì "Nhân dịp khai trương…"
- **Số liệu:** nghiên cứu 80 người dùng, 20 link (2009): chỉ thấy 11 ký tự đầu thì 35% link khách không đoán được đích; link tốt nhất đạt ~85% đoán đúng và 100% chọn đúng trong danh sách 10 link.
- **Nguồn:** https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/

### E6 · Banner Blindness — Đừng để thông tin thật trông như quảng cáo
- **Hỏi khi nhìn ảnh:** Nhãn KM, khung ưu đãi, khối gợi ý có trông giống ad (khung màu gắt, chữ trong ảnh, khác hẳn phong cách trang, nằm ở vùng ad truyền thống)?
- **Dấu hiệu vi phạm:**
  - Thông tin quan trọng (điều kiện, ưu đãi thật) đặt trong banner kiểu quảng cáo hoặc right rail
  - Nội dung hữu ích đặt sát cạnh quảng cáo → bị "lây" bỏ qua cùng
  - Trên mobile: ảnh / đồ hoạ lớn inline bị nhầm là ad và lướt qua (faux ad)
- **Áp vào ô sản phẩm / listing:**
  - Nhãn "Quà 1 triệu" dạng ảnh sticker chói dễ bị bỏ qua hơn dòng chữ cùng phong cách ô
  - Banner KM chèn giữa lưới sản phẩm nên cùng ngôn ngữ thị giác với ô, không lồng ad bên trong khối sản phẩm
- **Số liệu:** quan sát qua 3 đợt (1997, 2007, 2018). Ví dụ minh hoạ (1 người, 1 trang): right rail chiếm ~25% vùng nội dung nhưng chỉ nhận 1/132 lần nhìn — chỉ là minh hoạ, không phải tỷ lệ chung.
- **Nguồn:** https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/

### E7 · Card = 1 vùng bấm, nội dung tóm tắt
- **Hỏi khi nhìn ảnh:** Cả ô có trông như bấm được (viền / bóng nhẹ / nền khác trang)? Nút phụ (so sánh, yêu thích) có tách khỏi vùng bấm chính? Ô có còn là bản tóm tắt hay đã nhồi như trang chi tiết?
- **Dấu hiệu vi phạm:**
  - Chỉ tên hoặc ảnh bấm được, phần còn lại "chết"
  - Nút phụ nhỏ nằm lẫn trong vùng bấm chính → bấm nhầm
  - Ô nhồi quá nhiều thông tin, mất tính tóm tắt; chiều rộng ô không đều
- **Áp vào ô sản phẩm / listing:**
  - Bấm vào giá / nhãn KM cũng mở trang chi tiết
  - Checkbox "So sánh" đặt ở góc riêng, đủ lớn, có khoảng cách với vùng bấm chính
- **Nguồn:** https://www.nngroup.com/articles/cards-component/

### E8 · Card hay list — chọn đúng kiểu hiển thị
- **Hỏi khi nhìn ảnh:** Khách đang dạo xem (browse) hay đang tìm / so sánh cụ thể? Lưới card có làm khó quét giá, thứ hạng?
- **Dấu hiệu vi phạm:**
  - Dùng card cho danh sách cần quét nhanh hoặc so sánh → mắt phải đảo qua lại
  - Card cho nội dung đồng nhất, tốn chỗ, ít mục trên màn
  - Card làm mờ tín hiệu xếp hạng khi thứ tự quan trọng (top bán chạy)
- **Áp vào ô sản phẩm / listing:**
  - Kết quả tìm kiếm phụ kiện / linh kiện có thể dạng list cho dễ quét giá
  - "Top 10 bán chạy" cần số thứ tự rõ nếu dùng card
- **Nguồn:** https://www.nngroup.com/articles/cards-component/

### E9 · Mobile List Thumbnail — Thumbnail chỉ khi giúp chọn
- **Hỏi khi nhìn ảnh:** Ảnh nhỏ trong list có đủ để phân biệt các mục? Vị trí ảnh (trái / phải) có hợp vai trò của ảnh?
- **Dấu hiệu vi phạm:**
  - Thumbnail quá nhỏ, không nhận ra (scale nguyên ảnh thay vì crop vào chủ thể)
  - Ảnh chung chung, không giúp chọn
  - Ảnh quá to làm tên bị cắt; mục thiếu ảnh làm lệch layout
- **Áp vào ô sản phẩm / listing:**
  - Ảnh là yếu tố quyết định (màu, kiểu dáng TV / tủ lạnh) → đặt trái để lướt bằng ảnh
  - Ảnh chỉ hỗ trợ (danh sách gói dịch vụ, bài viết) → đặt phải để chữ thẳng lề trái
- **Ghi chú:** bài năm 2015, không có số liệu định lượng.
- **Nguồn:** https://www.nngroup.com/articles/mobile-list-thumbnail/

### E10 · Product Photos — Ảnh listing lớn, nhất quán, cùng góc
- **Hỏi khi nhìn ảnh:** Ảnh các ô có cùng nền, cùng góc, cùng tỷ lệ khung, cùng ánh sáng? Ảnh đủ lớn để thấy hình dáng và điểm khác nhau?
- **Dấu hiệu vi phạm:**
  - Ô nền trắng cạnh ô nền màu / ảnh lifestyle → khó so sánh
  - Mỗi máy chụp một góc, không so được trực tiếp
  - Ảnh nhỏ hoặc toàn cảnh khiến món chính bị lẫn
- **Áp vào ô sản phẩm / listing:**
  - Điện thoại cùng chụp mặt trước + mặt lưng nghiêng giống nhau
  - Máy giặt cùng góc chính diện, cửa đóng, cùng tỷ lệ trong khung
- **Nguồn:** https://www.nngroup.com/articles/product-photos-listing-pages/

### E11 · Ảnh khớp lựa chọn & bối cảnh
- **Hỏi khi nhìn ảnh:** Khách đã lọc màu / biến thể, ảnh thumbnail có đổi theo? Có ảnh bối cảnh giúp đoán kích thước khi cần?
- **Dấu hiệu vi phạm:**
  - Lọc "màu xanh" mà ảnh vẫn hiện màu mặc định
  - Không có cách xem thêm ảnh (mặt sau, cận chi tiết) ngay trên listing
  - Ảnh phụ chuyển quá nhạy khi lướt (cần độ trễ nhẹ — không kiểm được từ ảnh tĩnh)
- **Áp vào ô sản phẩm / listing:**
  - Lọc "iPhone màu Titan Sa mạc" → ô hiện đúng màu đó
  - TV / tủ lạnh có ảnh đặt trong phòng giúp hình dung kích thước
- **Nguồn:** https://www.nngroup.com/articles/product-photos-listing-pages/

### E12 · Listing Info — Đủ thông tin trên ô để quyết định có bấm không
- **Hỏi khi nhìn ảnh:** Ô có đủ bộ tối thiểu: tên có đặc tính chính, ảnh nhận diện được, các tuỳ chọn đang có, giá rõ? Có thêm tín hiệu hữu ích (đánh giá, nhãn mới / bán chạy / giảm giá, tồn kho)?
- **Dấu hiệu vi phạm:**
  - Thiếu giá, thiếu biến thể, hoặc tên không có đặc tính phân biệt
  - Thêm thông tin nhưng không chọn lọc → rối (xem `E3`)
  - Trên mobile, phải bấm vào từng ô mới biết thông tin cơ bản
- **Áp vào ô sản phẩm / listing:**
  - Có "Còn hàng tại siêu thị gần bạn" khi khách có ý định nhận tại cửa hàng
  - Điểm đánh giá + số lượt đánh giá ngay dưới tên
- **Số liệu:** nghiên cứu 49 site e-commerce (báo cáo 2018).
- **Nguồn:** https://www.nngroup.com/articles/ecommerce-homepages-listing-pages/

### E13 · Discount Visibility — KM hiện ngay nơi khách đang xem, kèm điều kiện
- **Hỏi khi nhìn ảnh:** Hàng giảm giá có xuất hiện trong danh mục thường (không chỉ trang Sale)? Điều kiện / loại trừ của KM có ghi ngay tại KM? Ưu đãi mua nhiều có đặt gần giá?
- **Dấu hiệu vi phạm:**
  - Điều kiện KM giấu trong điều khoản, khách chỉ phát hiện ở giỏ
  - 2 ưu đãi không cộng được nhưng không nói → khách thấy bị lừa
  - Ưu đãi mua kèm / mua nhiều đặt xa giá nên bị bỏ qua; ưu đãi toàn site trông như ad (xem `E6`)
- **Áp vào ô sản phẩm / listing:**
  - "Giảm thêm 500K khi thanh toán qua ví X — không áp cùng PMH" ghi ngay dưới giá
  - Callout ưu đãi toàn site (freeship, trả góp 0%) ở đầu listing
- **Ghi chú:** bài không bàn % hay số tiền, không có số liệu định lượng — đừng dẫn bài này cho các ý đó.
- **Nguồn:** https://www.nngroup.com/articles/communicating-discounts/

### E14 · Show the Price — Luôn có giá (hoặc khoảng giá)
- **Hỏi khi nhìn ảnh:** Ô nào thiếu giá, ghi "Liên hệ" / "Đang cập nhật"? Nếu giá không cố định, có khoảng giá / giá tham khảo không?
- **Dấu hiệu vi phạm:**
  - "Liên hệ để biết giá" — khách rời đi, nghĩ shop giấu thông tin, đánh giá xấu cả thương hiệu
  - Giá chỉ hiện sau khi chọn cấu hình nhiều bước
- **Áp vào ô sản phẩm / listing:**
  - Máy lạnh có lắp đặt: hiện giá máy + "giá lắp từ …"
  - Hàng sắp về: hiện giá dự kiến hoặc khoảng giá thay vì để trống
- **Ghi chú:** bài viết cho B2B (2013), định tính — áp sang B2C là suy luận của repo, cơ sở là giá là thông tin khách cần nhất để phân loại, so sánh, lập ngân sách.
- **Nguồn:** https://www.nngroup.com/articles/show-price/

### E15 · Sparkle Icon — Icon AI ✨ phải kèm nhãn chữ
- **Hỏi khi nhìn ảnh:** Có icon lấp lánh / ngôi sao đứng một mình? Khách có biết nó làm gì (AI, mới, yêu thích, KM)?
- **Dấu hiệu vi phạm:**
  - Sparkle không nhãn cho tính năng AI
  - Cùng icon dùng cho nhiều nghĩa (AI, KM, mới, hiệu ứng) trên cùng site
  - Sparkle đặt gần chỗ khách quen thấy nút lưu / yêu thích → nhầm thành ngôi sao
- **Áp vào ô sản phẩm / listing:**
  - "✨ Tóm tắt đánh giá bằng AI" thay vì chỉ ✨
  - Không dùng sparkle cho nhãn "Mới" mà không có chữ "Mới"
- **Số liệu:** khảo sát n=107 — không ai liên tưởng icon này với AI; ~17% hiểu là yêu thích / lưu; 73% gắn hình ngôi sao với lưu sản phẩm.
- **Nguồn:** https://www.nngroup.com/articles/ai-sparkles-icon-problem/

### E16 · Comparison — So sánh được khi khách đang cân nhắc
- **Hỏi khi nhìn ảnh:** Với ngành hàng nhiều thông số (điện thoại, laptop, TV, tủ lạnh), có lối vào so sánh? Bảng so sánh có cùng bộ thuộc tính, sản phẩm là cột, thuộc tính là hàng, có cách chỉ hiện khác biệt?
- **Dấu hiệu vi phạm:**
  - Thuộc tính thiếu ở một cột, đơn vị không tương đương, ô viết văn hoa mỹ
  - Quá nhiều cột (>~5 desktop, >2 mobile)
  - Bảng dài nhưng tiêu đề cột không dính (sticky) → khách quên đang xem máy nào
- **Áp vào ô sản phẩm / listing:**
  - Nút "So sánh" trên ô cho ICT / CE; với PK / GD rẻ, dễ thay thì không cần ưu tiên
  - Bảng so sánh gói BHMR: bảng tĩnh 3–4 gói, nổi bật điểm khác
- **Nguồn:** https://www.nngroup.com/articles/comparison-tables/

---

## Bảng tra nhanh

| Mã | Rule | Dùng khi |
|---|---|---|
| H1 | Thấy trạng thái hệ thống | Lọc, chọn, tồn kho, đã thêm giỏ |
| H2 | Ngôn ngữ người dùng | Nhãn, tên KM, thuật ngữ |
| H3 | Có lối thoát | Popup, chip lọc, bỏ chọn |
| H4 | Nhất quán, theo chuẩn | Ô lệch bố cục, icon lạ |
| H5 | Phòng lỗi trước | Biến thể hết hàng, điều kiện giá |
| H6 | Nhận ra, không bắt nhớ | Thông số, swatch, mã KM |
| H7 | Lối tắt cho người quen | Lọc nhanh, quick view |
| H8 | Gọn, bỏ thừa | Nhiều nhãn, thông tin lặp |
| H9 | Báo lỗi, chỉ cách sửa | 0 kết quả, hết hàng |
| H10 | Trợ giúp đúng chỗ | Trả góp, bảo hành, thuật ngữ |
| E1 | Visual hierarchy | Giá vs KM, thứ nổi nhất |
| E2 | Nhóm bằng khoảng cách | Cụm giá, cụm quà |
| E3 | Cognitive load | Ô rối, bắt tự tính |
| E4 | Information scent | Nhãn "Xem thêm", banner hứa quá |
| E5 | 2 từ đầu tiên | Tên sản phẩm, nhãn bị cắt |
| E6 | Banner blindness | Sticker KM, banner chèn lưới |
| E7 | Card 1 vùng bấm | Vùng bấm, nút phụ trên ô |
| E8 | Card hay list | Chọn layout listing |
| E9 | Thumbnail list mobile | List có ảnh nhỏ |
| E10 | Ảnh nhất quán, cùng góc | Lưới ảnh sản phẩm |
| E11 | Ảnh khớp lựa chọn | Lọc màu, ảnh bối cảnh |
| E12 | Đủ thông tin trên ô | Thiếu giá, biến thể, đánh giá |
| E13 | KM rõ chỗ, rõ điều kiện | Nhãn KM, ưu đãi có điều kiện |
| E14 | Luôn có giá | "Liên hệ", giá trống |
| E15 | Sparkle cần nhãn | Icon AI / ✨ |
| E16 | So sánh | Nút so sánh, bảng so sánh |

---

## Không đọc được

Không có — đọc được cả 14 bài. Lưu ý phạm vi: bài `communicating-discounts` không bàn % vs số tiền và giá gốc vs giá giảm; bài `show-price` viết cho B2B (2013); bài `ecommerce-homepages-listing-pages` không bàn sorting / so sánh — các rule liên quan không dẫn những ý đó từ các bài này.
