---
title: Chuẩn UI cho app tìm việc (Codex và Claude)
type: Research
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Chuẩn UI cho app tìm việc

> Codex research, Claude đối chiếu nguồn và đo trên app. Phần A là chuẩn đã chốt và đang chạy trong app. Phần B là bảng gốc của Codex, cột "hiện tại" mô tả app TRƯỚC khi sửa.

## A. Chuẩn đã chốt

| Mục | Chuẩn dùng cho HitoGo | Căn cứ |
|---|---|---|
| Kích thước | Nút cao nhất 40, chip nhìn thấy 28, vùng bấm từ 40, ô nhập 40, ảnh trong thẻ 72 | User chốt 2026-12-24, đối chiếu cỡ đo thật ở `research-ui-viec-lam-vn-nhat.md`. Vẫn trên mức AA 24px của WCAG 2.5.8, dưới mức khuyến nghị 44px của DADS Nhật |
| Khoảng cách | Thang 4, 8, 12, 16, 24. Lề màn 12 ở điện thoại, 24 ở máy tính | User chốt 2026-12-24 |
| Tương phản | Chữ từ 4.5:1, viền và dấu hiệu của phần bấm được từ 3:1 | WCAG 1.4.3 và 1.4.11 |
| Phối màu | Nền trắng. 1 nút chính xanh đậm mỗi màn, không dùng đỏ cho nút. Vàng chỉ ở số về tay và việc gấp. Xanh đậm cho mục đang chọn. Xanh lá chỉ cho tiêu chí đạt và đã xác minh | GOV.UK khuyên tránh nhiều nút chính trên 1 trang, NN/g khuyên bắt đầu với 2 đến 3 màu. Đã mở nguồn kiểm. Tỉ lệ 60/30/10 chỉ là quy ước nghề, không có nghiên cứu |
| Chữ | Nút nói đúng việc xảy ra: "Xem việc" để mở, "Nộp hồ sơ" để nộp. Giả định tính lương đứng ngay dưới số | GOV.UK, đối chiếu Townwork và Baitoru |
| Bố cục | Điện thoại 1 cột, mọi thẻ cùng 1 dáng. Từ 1024px: danh sách bên trái, khung xem trước bên phải | NN/g về danh sách, Apple về màn chia đôi, LinkedIn và Glassdoor trên Mobbin |

### Điểm Codex và Claude không giống nhau

| Điểm | Codex | Claude | Chốt |
|---|---|---|---|
| Nhãn nút trên thẻ | "Xem việc" | "Xem và nộp hồ sơ" | "Xem việc", vì bấm vào chưa nộp gì |
| Ảnh trong thẻ gọn | 64 đến 80, có thể ẩn | 96 | 96, vì mỗi việc giờ có ảnh riêng |
| Bộ lọc trên điện thoại | Xếp 2 hàng | 1 hàng cuộn ngang | 1 hàng, để việc đầu tiên không bị đẩy xuống |
| Bề rộng cột chữ | 600 đến 680px | Theo khung chứa | Theo khung chứa, đúng luật chữ của dự án |

## B. Bảng gốc của Codex

### 1. Kích thước element và component

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| Vùng chạm | AA ≥24×24 CSS px, có ngoại lệ. Apple 44×44 pt. Material ≥48 dp. DADS ≥44×44 CSS px cho nút | Bắt buộc AA [WCAG 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum). Khuyến nghị nền tảng [Apple](https://developer.apple.com/design/human-interface-guidelines/buttons), [Material qua Android](https://developer.android.com/develop/ui/compose/accessibility/api-defaults), [DADS Nhật](https://design.digital.go.jp/dads/components/button/accessibility/) | Nút nổi và switch trông nhỏ | HitoGo ≥44×44 CSS px cho mọi control độc lập, ưu tiên 48 trên mobile. Vùng chạm liền kề không chồng nhau |
| Nút, input, chip, nhãn | HitoGo CTA chính 56, phụ 44, input 48, chip lọc 44, badge tĩnh 28–32 px. Chữ nhập 16, nhãn 14, metadata 13–14 px | Khuyến nghị nền tảng [DADS nút](https://design.digital.go.jp/dads/components/button/usage/), [DADS chữ](https://design.digital.go.jp/dads/foundations/typography/), [Material chip](https://m3.material.io/components/chips/guidelines). Số HitoGo là quy ước | Chip lọc và badge đều dạng viên thuốc | Chip lọc có dấu ✓ khi chọn. Badge tĩnh nhỏ hơn và không nhận focus. Ô tìm kiếm có tên truy cập ổn định |
| Thumbnail và thẻ việc | HitoGo ảnh 64×64 mobile, 80×80 desktop. Chiều cao thẻ theo nội dung | Quy ước nghề. Không có nguồn cho kích thước cố định | Ảnh lặp chiếm nhiều chỗ, nhất là thẻ đầu | Dùng một cấu trúc thẻ. Ảnh minh họa lặp có thể ẩn để nhường chỗ cho lương và địa điểm |

### 2. Spacing

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| Thang khoảng cách | HitoGo 4/8/12/16/24/32. Trong thẻ 16–24, giữa thẻ 12–16, giữa mục 24–32 px | Khuyến nghị nền tảng về tính nhất quán [DADS spacing](https://design.digital.go.jp/dads/foundations/spacing/). Số HitoGo là quy ước | JD xen khối rất dài với các cụm chip sát nhau | Dùng 4–8 giữa dữ kiện liên quan, 16 giữa nhóm, 24–32 khi sang mục |
| Lề và cột đọc | HitoGo lề mỗi bên 16 ở 390, 32 ở 1440. Cột văn bản mục tiêu 600–680 px. AAA 1.4.8 có cơ chế giới hạn 80 ký tự/dòng, 40 với CJK | Chuẩn AAA [WCAG 1.4.8](https://www.w3.org/TR/WCAG22/#visual-presentation). Số px là quy ước | Mobile khoảng 16. Desktop list/JD khoảng 24, HR khoảng 32 | Đồng bộ lề. Giới hạn chiều rộng phần diễn giải JD và kiểm tra số ký tự bằng văn bản Việt/Nhật thực tế |

### 3. Tương phản và trạng thái

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| Tương phản chữ | ≥4,5:1, chữ lớn ≥3:1 ở 24 px thường hoặc khoảng 18,67 px đậm | Bắt buộc AA [WCAG 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum) | Tính từ palette, trắng trên xanh đậm 9,66, đỏ 4,67, xanh lá 5,38. Đỏ trên xanh nhạt 4,19 | Giữ chữ trắng trên đỏ đặc. Đo lại placeholder, metadata và trạng thái hover. Dùng chữ xanh đậm trên vàng |
| Biên, focus, lựa chọn | ≥3:1 cho dấu hiệu UI cần thiết. Focus nhìn thấy. Có tín hiệu ngoài màu | Bắt buộc AA [WCAG 1.4.11](https://www.w3.org/TR/WCAG22/#non-text-contrast), [1.4.1](https://www.w3.org/TR/WCAG22/#use-of-color), [2.4.7](https://www.w3.org/TR/WCAG22/#focus-visible) | Xanh nhạt trên trắng 1,11:1. Tab và pin chọn chủ yếu đổi màu | Thêm viền đủ tương phản khi viền cần để nhận biết control. Chip có ✓, pin chọn có viền dày và nhãn, tab có dấu chỉ thị. Khai báo trạng thái chọn cho công nghệ hỗ trợ |

### 4. Phối màu và số nút primary

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| 60–30–10 và màu nhấn | 60/30/10 là tỷ lệ tham khảo. HitoGo tối đa 1 màu nhấn bão hòa cho hành động chính trong mỗi vùng quyết định | Quy ước nghề [Vision Australia](https://www.visionaustralia.org/business-consulting/digital-access/Creating-accessible-digital-colour-palettes-60-30-10-design-rule). Không có nguồn nghiên cứu xác nhận tỷ lệ tối ưu cho UI tìm việc | List có đỏ, xanh lá đậm, vàng và xanh đậm. Login đã có mảng xanh nhận diện rõ | Dùng nền trắng, xanh nhạt cho nhóm phụ. Bỏ nút vàng trên ảnh. JD dùng nền trắng cho bảng lương. HR dành vàng nhạt cho hạn gần |
| Primary và lỗi | HitoGo 0–1 nút đổ màu chủ đạo mỗi màn hoặc panel tác vụ | Khuyến nghị nền tảng [GOV.UK nút](https://design-system.service.gov.uk/components/button/), [GOV.UK lỗi](https://design-system.service.gov.uk/components/error-message/), [Material vai trò màu](https://m3.material.io/styles/color/the-color-system/) | List và HR lặp nút đỏ. Login có một CTA đỏ rõ | Đỏ đặc ở bước nộp, đăng nhập ưu tiên hoặc mời phỏng vấn trong panel. Hành động từng dòng dùng kiểu phụ. Lỗi dùng viền, biểu tượng và câu hướng dẫn cạnh trường |

### 5. UX writing cho tìm việc

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| Nút mô tả kết quả bấm | HitoGo 1 hành động mỗi nhãn | Khuyến nghị nền tảng [GOV.UK nút](https://design-system.service.gov.uk/components/button/) | “Xem chi tiết”, “Ứng tuyển”, “Nộp hồ sơ”, “Nộp cả 15” | Dùng “Xem việc” để mở JD, “Kiểm tra hồ sơ” nếu mở bước rà soát, “Gửi hồ sơ” khi gửi. Với nộp hàng loạt, dùng “Xem 15 việc đã chọn”, rồi xác nhận gửi |
| Lương so sánh được | 1 đơn vị và kỳ trả cạnh số. Giả định cạnh ước tính | Quy ước nghề, đối chiếu sản phẩm [Townwork](https://townwork.net/prefectures/aichi/job_search/oc-019/emp-03/), [Baitoru](https://www.baitoru.com/tokai/jlist/production/shain/) | “¥221,526” nổi bật. Điều kiện tính nằm sâu trong JD | “Ước tính về tay ¥221,526/tháng”. Ngay dưới ghi “Tính với 20 giờ tăng ca. Đã trừ tiền ở và điện nước.” Cho mở bảng tính đầy đủ |
| Visa, tương thích, câu ngắn | HitoGo 1 ý/câu, 1–2 lý do khớp | Khuyến nghị nền tảng [GOV.UK ngôn ngữ rõ](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/), [Nhật hướng dẫn tiếng Nhật dễ hiểu](https://www.moj.go.jp/isa/support/portal/plainjapanese_guideline.html?hl=Jp). Thuật ngữ chính thức [SSW 1](https://origin.ssw.go.jp/vi/about/visa/industrial_product_manufacturing_1/) | “Tương thích cao” và “Hợp visa Tokutei” xuất hiện cạnh nhau | Ghi “Nhận Tokutei 1 · Sản xuất công nghiệp” theo tin tuyển. Giải thích khớp hồ sơ bằng dữ kiện như “Bạn có N4. Việc yêu cầu N5.” Hiện “Cần kiểm tra visa” khi thiếu dữ liệu |

### 6. Layout tổng thể

| Chuẩn | Con số | Nguồn | HitoGo hiện tại (nhìn ảnh) | Nên sửa thế nào |
|---|---|---|---|---|
| Danh sách dễ so sánh | HitoGo 1 cột ở 390. Ở 1440 thử danh sách 440–480 px + chi tiết | Nghiên cứu [NN/g](https://www.nngroup.com/articles/list-entries/). Khuyến nghị nền tảng [Apple Split views](https://developer.apple.com/design/human-interface-guidelines/split-views) | Desktop trộn thẻ lớn, lưới và sidebar AI | Thẻ theo thứ tự **tên việc → lương về tay → nơi làm → visa → ca/ký túc xá**. Giữ vị trí cuộn khi đổi việc hoặc quay lại |
| Bộ lọc và bản đồ | HitoGo 2–3 lọc nhanh + “Bộ lọc”. Hiện bộ lọc đã áp dụng và cho bỏ từng cái | Nghiên cứu ecommerce [Baymard](https://baymard.com/research-articles/how-to-design-applied-filters). Quy ước sản phẩm [Indeed](https://indeed.zendesk.com/hc/en-us/articles/204488950-Improving-Your-Job-Searches-Tips-and-Help), [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a507441/) | Mobile cắt ngang chip. Map dày pin ảnh | Đưa visa, lương, khoảng cách lên trước. Map dùng chung bộ lọc, gom pin gần nhau và làm rõ việc đang chọn |
| JD và nút dính đáy | HitoGo 1 CTA dính đáy trên mobile. AA kiểm tra reflow ở 320 CSS px và focus không bị che toàn bộ | Bắt buộc AA [WCAG 1.4.10](https://www.w3.org/TR/WCAG22/#reflow), [2.4.11](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum). Sticky là quy ước nghề | Ảnh JD desktop đẩy lương xuống dưới. Thanh đáy che một phần thẻ liên quan | Đưa lương, nơi làm và visa lên đầu. Chừa khoảng cuộn bằng chiều cao thanh cộng vùng an toàn. Desktop đặt CTA trong cột chi tiết |
