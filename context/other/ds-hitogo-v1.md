---
title: HitoGo Design System v1.0
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# HitoGo Design System v1.0

> Bản áp vào app `viecnhanh-prototype/` theo file "HitoGo Design System, Agent specification v1.0" (PDF). Trạng thái: chờ user duyệt.
> Token: `src/styles/tokens.json` (bản bàn giao) và `src/styles/kintra-tokens.css` (bản app chạy). Kiểm 2 bản khớp nhau: `npx tsx scripts/check-contrast.ts`.

## 1. Nhận diện: 5 nét phải có

| Nét | Trong app |
|---|---|
| Nền trắng, màu chỉ dùng khi có vai trò | Xanh đậm: nút chính và mục đang chọn. Vàng nhạt: số về tay, lời mời, việc gấp. Xanh lá: tiêu chí đạt và đã xác minh. Đỏ thương hiệu: logo và chấm báo, không dùng cho nút |
| Nút tròn hết cỡ, thẻ bo 14, ảnh bo 10 | Mọi màn |
| Ảnh nhà máy mở đầu mỗi việc | 51 việc có ảnh riêng, tạo bằng AI, nằm trong kho ảnh Design System. Chưa phải ảnh nhà máy thật |
| Lương về tay là số to nhất trong khối | Thẻ việc, bảng lương, lời mời |
| Lời chào nét vừa, 1 từ khoá nghiêng xanh đậm | Trang tìm việc, trang ứng viên của HR |

## 2. Lệch gì so với spec trước khi làm

| Trước | Nay |
|---|---|
| Chữ rơi về font hệ thống vì token Zen gọi font app không nạp | Plus Jakarta Sans, tiếng Nhật dùng Noto Sans JP |
| Chữ 9 đến 44px, nhiều cỡ viết tay | 8 cỡ: 38, 27, 22, 18, 17, 16, 14, 13 |
| Ẩn việc sai visa, HR không thấy ứng viên sai visa | Vẫn hiện, nhãn thấp, xếp cuối, nộp được kèm cảnh báo |
| Hiện mức phù hợp theo ngưỡng 85% | Điểm 3 mục: visa 50, tay nghề 30, tiếng Nhật 20. Cao từ 80, khá từ 60 |
| HR tiếng Anh và Nhật, thanh bên trái | Tiếng Nhật trước, đổi sang tiếng Việt. Thanh trên cùng |
| Nộp xong mở bảng chúc mừng | Thông báo có Hoàn tác 6 giây |

## 3. Component

Mỗi component có đủ: mặc định, rê chuột, đang bấm, focus viền 2px, khoá.

| Component | Cấu tạo | Biến thể | Nên | Không |
|---|---|---|---|---|
| `Button` | Chữ, có thể kèm icon | primary (xanh đậm), outline, secondary, ghost; `tone="danger"` nền đỏ thương hiệu, chỉ cho Đăng xuất và thao tác xoá; cao 40, 36, 32, 28 | 1 nút chính mỗi màn, chữ bắt đầu bằng động từ | Cao quá 40, tô đỏ nút chính. Nút lặp theo dòng dùng outline hoặc ghost |
| `Chip`, `FilterGroup` | Chữ, nhìn thấy cao 28, vùng bấm 40 | Thường, đang chọn | Lọc nhiều điều kiện, hàng cách nhau từ 12 | Dùng làm nhãn chỉ để đọc |
| `Segmented` | 2 ô, ô đang chọn nền trắng viền và chữ xanh đậm | 2 lựa chọn | Đổi giữa 2 cách xem | Từ 3 lựa chọn trở lên thì dùng chip |
| `CriteriaTags`, `CriteriaRows`, `MetCount` | Từng tiêu chí: dấu tích là đạt, dấu cảnh báo là thiếu | Nhãn nhỏ trên thẻ, dòng ở chi tiết, số đếm "Đạt 5/6" | Nói rõ đạt gì, thiếu gì | Nhãn chung như "Tương thích cao", điểm hoặc % cho người lao động |
| `JobSummaryCard` | Ảnh 72, tên 2 thứ tiếng, về tay mỗi tháng và lương giờ, công ty, nơi làm và ga, ca và tăng ca, ký túc xá và hợp đồng, tiêu chí, ngày đăng và hạn | 1 dáng duy nhất; đang chọn, đã nộp, chỉ đọc | Bấm cả thẻ mở chi tiết | Nộp thẳng từ thẻ |
| `JobPreview` | Ảnh, tên, dữ kiện, số về tay, nút nộp, so với hồ sơ | Người dùng, khách, đã nộp | Từ 1024px, cạnh danh sách | Dùng trên điện thoại |
| `JobMap` | Nền, ghim ảnh và lương, thẻ việc bên dưới | Ghim thường, ghim đang chọn | Có nút Việc kế tiếp cho người dùng bàn phím | Gom cụm theo vùng |
| `PayCard` | Số về tay, thanh tỉ lệ, từng dòng | Có hoặc không ở ký túc xá | Tổng các dòng bằng số to | Bỏ chữ "ước tính" |
| Lời mời (`Offer.tsx`) | Bảng mở đầu, dải vàng, thẻ | Đang chờ, đã trả lời, hết hạn | Hỏi lại 1 lần khi nhận | Tự nhận khi bấm thông báo |
| Toast | Chữ, nút Hoàn tác, nút đóng | Có Hoàn tác 6 giây, chỉ báo tin 3 giây | Nộp, mời, gửi lời mời | Báo lỗi, vì toast tự mất |
| `DataScreen` | Khung chờ, trống, mất mạng, lỗi | 4 trạng thái, xem bằng `?state=` | Mọi màn có dữ liệu | Màn trắng khi lỗi |
| Ô số HR | Nhãn, số, ghi chú | Nền trắng; đang lọc | Số bằng số dòng khi bấm | Số không bấm được |
| `CandidateList`, `CandidatePanel` | Nhãn, tên, giờ còn lại, nút tiếp theo | Đang chọn, sắp hết hạn | Chỉ tính "đã xem" khi HR bấm | Đánh dấu đã xem khi panel tự mở |

## 4. Luật dùng

- Màn chỉ dùng token vai trò, không viết mã màu, không viết cỡ chữ bằng px
- Trước khi nộp phải thấy: lương về tay, visa, tiêu chí đạt hoặc thiếu, nơi làm
- Chưa hợp visa: cảnh báo nằm ngay trên nút nộp
- Nhận việc và đăng xuất phải hỏi lại. Nộp, mời, gửi lời mời thì hoàn tác
- Toast và component dùng chung nói theo tiếng của màn đang mở

## 5. Tương phản

31 cặp chữ và nền đều từ 4.5:1 trở lên. Thấp nhất: chữ mờ trên nền xanh nhạt 4.74. Bảng đầy đủ in ra khi chạy `check-contrast.ts`.

## 6. Bảng nghiệm thu

Đo ngày 2026-12-24, hàng 3, 5, 7 đo lại sau lần thu nhỏ. Các hàng khác đo trên 28 màn, 4 khổ 320, 390, 768, 1440, cộng các trạng thái trống, chờ, mất mạng, lỗi của 4 màn dữ liệu.

| # | Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Không màu ngoài mục 3 của spec | PASS | Không component nào viết mã màu. Ngoại lệ: màn giả lập Zalo và dấu LINE dùng màu của đối tác |
| 2 | Không cỡ chữ ngoài thang | PASS | 28 màn chỉ có 8 cỡ. Ngoại lệ: trang giới thiệu, màn mở đầu, màn giả lập Zalo, chữ trong logo đối tác |
| 3 | Vùng bấm từ 40px | PASS | Đo lại 29 màn ở 375 và 1440 sau lần thu nhỏ: nút cao nhất 40, chip 28, không vùng bấm nào dưới 40 |
| 4 | Tương phản từ 4.5 | PASS | Đo trên màn thật và 31 cặp token |
| 5 | 1 nút chính mỗi màn, không màu đỏ | PASS | Nút chính ở 29 màn đều xanh đậm, riêng màn giả lập Zalo dùng xanh của Zalo |
| 6 | Thấy lương, visa, tiêu chí đạt, nơi làm trước khi nộp | PASS | Thẻ việc, chi tiết việc, trang xem lại |
| 7 | Không tràn ngang | PASS | 375 và 1440 đều 0 sau lần thu nhỏ. Khổ 320, 390, 768 đo trước lần thu nhỏ, chưa đo lại |
| 8 | Tổng lương bằng các dòng, ô số bằng số dòng | PASS | Kariya: 229,769 khớp các dòng. HR: 4 trên 4, 9 trên 9 |
| 9 | Đọc được trạng thái khi không thấy màu | PASS | Mọi nhãn có chữ, sắp hết hạn có chữ "期限間近" |
| 10 | Giống khung mẫu R1 đến R7 | FAIL | Đã có ga gần nhất. Cỡ nút, bo góc, màu nút chính cố ý khác khung theo góp ý của user |

## 7. Chờ chốt

- Ảnh việc đang là ảnh AI minh hoạ. Dùng thật thì thay bằng ảnh nhà máy cung cấp
- Câu tiếng Nhật mới viết cần người Nhật soát
- Khung R7 ghi mời phỏng vấn qua LINE, app đang dùng Zalo nên nút chỉ ghi "面接に招待"
- Số nổi bật ở tiêu đề HR: chữ trong spec ghi xanh đậm, khung R7 vẽ đỏ. Đang theo chữ

## 8. Thay đổi

**QC 14 ghi chú, 2026-12-24** (đợt 2, thay các dòng trùng ý ở đợt 1)
- Điện thoại có header (logo, đổi tiếng, đăng nhập hoặc chuông và ảnh) và chân trang ở Trang chủ, Danh sách, Chi tiết việc, Hồ sơ đã gửi. Trang Tôi giữ thanh tiêu đề riêng, thêm chân trang. Trợ lý chỉ thêm header
- Hình chân trời thành phố và nhà máy luôn dính đáy màn hình, nằm sau nội dung, gặp chân trang thì dừng (đợt 3), 1 bản desktop và 1 bản điện thoại (ảnh AI)
- Tìm theo nghề còn 2 hàng: 6 cột từ 1024px, 3 cột ở dưới. "Xem tất cả" mở hết tại chỗ
- Điện thoại: tỉnh 1 hàng cuộn ngang, Tin tức cuộn ngang với thẻ 220px
- Chi tiết việc: điện thoại có đường dẫn trang thay nút quay lại, nút lưu ở góc phải ảnh
- Tiêu đề khối trên desktop 20px

**QC 28 ghi chú, 2026-12-24** (đợt 1, thay các luật cũ trùng ý bên dưới)
- Thẻ việc chỉ hiện tiêu chí phù hợp. Tiêu chí còn thiếu nằm ở trang chi tiết
- Thêm `JobMiniCard` (thẻ gọn) cho trang chủ, nhãn HOT nền đỏ trước tên cho khoảng 1/5 số việc
- Trang chủ mở được khi chưa đăng nhập. Đăng nhập ở `/worker/login`, vào từ nút trên header
- Trang chủ có thêm Tin tức, Giới thiệu HitoGo (số liệu minh hoạ) và chân trang trên desktop
- Popup từ 744px: 2 nút 2 cột, nút chính bên phải. Đăng xuất dùng đỏ thương hiệu
- Chi tiết việc: đường dẫn trang, nút lưu trên ảnh, tiêu chí và banner hỏi AI ở cột phải
- Nộp xong hiện popup thành công, có "Rút lại hồ sơ" thay cho toast Hoàn tác
- Hồ sơ đã gửi: desktop 2 cột, danh sách bên trái, tiến độ và chi tiết việc bên phải
- Viền focus 3px còn 2px. Tiêu đề khối trên desktop 24px

**Thu nhỏ và thẻ việc mới, 2026-12-24** (theo góp ý của user)
- Nút cao nhất 40, chip 28, lề điện thoại 12, bo góc nhỏ theo. Nút chính đổi từ đỏ sang xanh đậm
- Bỏ nhãn "Tương thích cao", hiện từng tiêu chí đạt hoặc thiếu
- Trang chủ và Danh sách việc tách riêng. Bộ lọc nằm trên đường dẫn nên quay lại không mất
- Chi tiết việc có bảng thông tin tuyển dụng đầy đủ. Hồ sơ có mức hoàn thiện, Đăng xuất ở cuối trang
- HR lọc theo giai đoạn, mỗi dòng nêu tiêu chí còn thiếu
- Căn cứ: `research-ui-viec-lam-vn-nhat.md`. Các mục ghi "nút đỏ" bên dưới là lịch sử

**v1.0, 2026-12-24**
- D1 đã chốt: nhãn tương thích thấp dùng nền `#fbe7e5`, chữ `#a5122a`, khác màu nút chính. Tương phản 6.49
- Token, font, thang chữ, khoảng cách, bóng, chuyển động theo spec
- Màn mới: Bản đồ việc, Xem lại trước khi nộp, Lịch phỏng vấn. Khối mới: lời mời nhận việc
- Trang ứng viên của HR làm lại. Kế hoạch tuyển và mời hàng loạt chuyển sang trang hồ sơ của từng tin
- Bỏ các số không có nguồn ở màn HR: tỉ lệ giữ chân 91%, thời gian trả lời trung vị
- Ví ứng lương và chấm công nằm ngoài phạm vi spec: giữ nguyên chức năng, chỉ đổi giao diện

**QC màu và bố cục, 2026-12-24**
- Chuẩn áp dụng: `context/other/research-chuan-ui-tim-viec.md`
- D2 đã giải: nhãn khá tương thích đổi sang xanh nhạt, bỏ đĩa vàng "Xem chi tiết"
- Nút outline đổi từ đỏ sang xanh đậm. Chip nền trắng viền xám
- Danh sách desktop từ 13 nút đỏ còn 1, thêm khung xem trước
- Chi tiết việc: nút nộp thành thẻ dính cột phải trên desktop, dữ kiện là dòng chữ thay cho nhãn màu
- Màn 1 cột trên desktop căn giữa. Bảng tin của HR còn 1 nút có nền mỗi dòng
- Sửa lỗi: đổi ngôn ngữ mà phần "So với hồ sơ của bạn" vẫn là tiếng cũ
