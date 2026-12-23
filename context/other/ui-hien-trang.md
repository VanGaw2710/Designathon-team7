---
title: Hiện trạng UI KINTRA và kế hoạch chỉnh
type: Research
ban_goc: viết tay
dong_bo: 2026-12-23
---

# Hiện trạng UI KINTRA và kế hoạch chỉnh

> Đo trên bản đang chạy ngày 23/12/2026 (commit `8330889`): 157 lượt màn ở 2 khổ, điện thoại 375×812 và máy tính 1440×900. Đã đối chiếu với 1 lượt research độc lập của Codex. Cùng ngày đã sửa xong 10 lỗi mục 3.1. Số đo ở các mục còn lại là của bản trước khi sửa.
> Đường dẫn code tính từ `viecnhanh-prototype/src/`. Tài liệu đi cùng: `ds-chuan-bi.md` (chuẩn bị Design System 7 tầng) · `research-hiring-codex.md` · `research-bien-the-codex.md`.

## 1. Tóm tắt

- **Bối cảnh.** KINTRA có 26 màn gốc, tính cả trạng thái là 92, dựng từ 87 component. Bộ component vừa gom xong ngày 22/12 nhưng chưa theo 7 tầng.
- **Vấn đề.** Màn chật dù nhiều khoảng trắng: trên điện thoại, chữ thường mất 22% bề ngang (82 trên 375px) cho lề của các khung lồng nhau. Lương giờ, ca làm và visa nằm sâu 2 đến 4 màn cuộn. 30% state (trạng thái của component: đang tải, lỗi, khoá…) còn thiếu hoặc làm dở.
- **Câu hỏi.** Dựng Design System (DS) mới thì các lỗi này có tự hết không?
- **Trả lời.** Không hết. DS xử lý được khoảng cách, bo góc, chữ, chuyển động và state. Hai nhóm phải làm trước DS: 10 lỗi hiện sai nội dung hoặc vỡ bố cục (đã sửa 23/12/2026), và các trường dữ liệu mà tin tuyển dụng đang thiếu.

## 2. UI đang có

| Khu | Số màn gốc | Gồm |
|---|---|---|
| Worker (người tìm việc) | 14 | Đăng nhập, dựng hồ sơ, AI chấm, danh sách việc, chi tiết việc, chatbot, hồ sơ đã gửi, bổ sung hồ sơ, học, Plus, tôi, an toàn, ngày đầu, ví |
| HR (nhà máy) | 9 | Tổng quan, đăng ký công ty, danh sách tin, tạo tin, sửa tin, hồ sơ theo tin, chi tiết ứng viên, gói dịch vụ, xác nhận ca |
| Chung | 3 | Trang giới thiệu, hub demo, Zalo OA mô phỏng |

- **Component dùng nhiều nhất:** Icon 192 lượt, Button 126, Surface (khung nền) 112, Badge 70, Toast 43.
- **Mẫu viết tay lặp lại, chưa thành component:** 8 kiểu dòng "nhãn và giá trị", khoảng 6 kiểu ô số liệu, 4 kiểu thẻ chọn, 7 thanh hành động dính đáy.
- **File lớn nhất:** `app/zalo-oa/page.tsx` 1.356 dòng, `components/hr/JobForm.tsx` 691 dòng.

## 3. Lỗi tồn đọng

### 3.1. Sai nội dung và vỡ bố cục: 10 lỗi, đã sửa 23/12/2026

> Đã kiểm lại 139 lượt màn ở 375 và 1440px, đủ ngôn ngữ từng khu. Ảnh và số dòng code dưới đây là của bản trước khi sửa.

![Ba lỗi nội dung chụp từ bản chạy](/assets/db65f6f46fa44812-1264.webp)

| Lỗi | Người dùng thấy gì | Chỗ sửa | Nay |
|---|---|---|---|
| **1. Visa ghi cứng** | 6 tin ngành thực phẩm ghi cần visa ngành chế tạo, trong khi cùng trang báo visa đó không được làm | `app/worker/jobs/[id]/page.tsx:205` | Visa lấy theo ngành của tin, cùng luật với phần chấm |
| **2. Hợp đồng thành thử việc** | HR nhập thời hạn hợp đồng, Worker đọc thành "Thử việc 3 tháng" | `app/worker/jobs/[id]/page.tsx:173` · `components/JobSummaryCard.tsx:209` | "Hợp đồng 3 tháng" trên thẻ, "Có thời hạn 3 tháng" ở chi tiết |
| **3. Một thẻ hai trạng thái** | Nhãn "Đã nhận việc" nằm trên câu "Bạn được mời phỏng vấn" | `components/worker/Applications.tsx:149-172` | Việc đã nhận thành nhóm riêng "Việc đã nhận", ẩn lịch phỏng vấn |
| **4. Số liệu của tin mẫu** | Công ty chưa đăng tin vẫn thấy 8 ứng viên và "159/300 placed" | `app/hr/page.tsx:26-28` | Chưa có tin thì mời đăng tin đầu tiên. Số minh hoạ chỉ hiện ở tin mẫu |
| **5. Đầu trang HR cố định** | Luôn ghi "Hiring for CNC lathe operator", kể cả khi đang xem tin khác | `app/hr/layout.tsx:23` | Ghi tên và trạng thái của tin đang mở. Trang không gắn với tin nào thì để trống |
| **6. Giới hạn tuổi** | Sự kiện Zalo ghi 18–35 và 18–40 tuổi. Luật Nhật về nguyên tắc cấm giới hạn tuổi khi tuyển [1] | `lib/zalo-oa.ts:175` · `:181` | Bỏ giới hạn tuổi, chỉ còn ai tham gia được |
| **7. Ngày đã qua** | Sự kiện 18/11, 21/11, 29/11 vẫn mời đăng ký | `lib/zalo-oa.ts:174` · `:180` | Ngày tính từ hôm nay nên luôn ở phía trước |
| **8. Giấy tờ luôn "đã quét"** | Màn ngày đầu ghi cứng "Đã quét khi tạo hồ sơ", không kiểm lại dữ liệu | `app/worker/start/page.tsx:97` | Theo đúng việc đã quét hay chưa |
| **9. Nhãn ngày vỡ** | Trên thẻ sự kiện, icon lịch đè lên trên, chữ tràn khỏi nhãn trắng | `app/zalo-oa/page.tsx:1162` | Icon và ngày nằm chung 1 dòng trong nhãn |
| **10. Chat lệch cột** | Trên máy tính, ô nhập lệch sang phải 576px so với câu trả lời | `app/worker/ask/page.tsx:85` | Ô nhập thẳng cột câu trả lời ở mọi khổ |

### 3.2. Màn bị chật vì khung lồng khung

Khoảng trắng nằm ở mép các khung, không nằm giữa các khối nội dung. Trang có lề, thẻ trong trang có lề, ô trong thẻ lại có lề. 37 trên 53 màn Worker có từ 2 lớp khung trở lên.

| Màn (375px) | Đo được | Nguyên nhân |
|---|---|---|
| Danh sách việc | Thẻ việc đầu tiên bắt đầu ở 699 trên 812px: khung đầu không có thẻ nào hiện đủ | Bản đồ cơ hội cao khoảng 410px và 2 hàng bộ lọc đứng trước. Thẻ đầu tiên theo mẫu riêng, cao 333px |
| Chi tiết việc | Lề chồng 90px, sâu nhất 118px. Ô "Bắt đầu sớm nhất" chỉ còn 115px cho chữ | Trang 20 + thẻ 24 mỗi bên, rồi thêm ô bên trong |
| Hồ sơ được duyệt | 3 lớp khung, lề sâu nhất 146px, bằng 39% bề ngang | Trang, thẻ xanh, thẻ trắng, rồi tới nút |
| Ví, học | Lề sâu nhất 140px | Thẻ lồng thẻ |
| Chatbot | Các thanh dính chiếm 227px, bằng 28% màn | Thanh trên, ô nhập và thanh tab cùng hiện |
| Chân trang | Chi tiết việc để trống 281px, trong khi thanh dính chỉ cao 89px | Đệm chừa cho thanh dính lớn gấp 3 lần thanh |

Trên máy tính, lỗi ngược lại: Worker chỉ lấp 29% diện tích khung đầu. Trang ví, chat và hồ sơ đã gửi là 1 cột rộng 640 đến 760px dạt trái, nửa phải của màn bỏ trống.

![Tổng quan HR](/assets/044375b1b412feaa-1440.webp)

Tổng quan HR có 4 khối đứng trước bảng, nên dòng ứng viên đầu tiên bắt đầu ở 714 trên 900px. Mỗi dòng cao 69 đến 73px vì cột kỹ năng xuống 3 dòng.

### 3.3. Thiếu thông tin quyết định, thừa chi tiết phụ

![Ba màn Worker, khung nhìn đầu](/assets/a9b572e150b490a8-1872.webp)

| Màn | Thiếu hoặc nằm quá sâu | Lặp hoặc thừa |
|---|---|---|
| **Thẻ việc** | Nơi làm, ca, ngày bắt đầu. Chữ "ước tính" không đứng cạnh số lương mà nằm cuối trang, sau 41 thẻ | 31 trên 40 thẻ có chip kỹ năng trùng tên việc. Cả 8 thẻ trong nhóm "Việc phù hợp nhất với bạn" đều lặp nhãn "Rất phù hợp". Chip chiếm 84 trên 212px chiều cao |
| **Chi tiết việc** | Không có giờ vào ra, giờ nghỉ, ngày nghỉ, mô tả việc, loại hợp đồng, bảo hiểm. Lương giờ ở màn cuộn thứ 2, ca làm 3,2, visa 4,0 | Nơi làm nhắc 4 lần, công ty 3, lương 3. Ảnh minh hoạ 148px đứng đầu |
| **Gửi hồ sơ** | Không tóm tắt lương, ca, ngày bắt đầu trước khi bấm gửi | Câu trả lời cho nhà máy được chọn sẵn, dễ gửi nhầm |
| **Hồ sơ đã gửi** | Không đổi được lịch phỏng vấn, không rút được hồ sơ, không có lịch sử cập nhật | Lời chào cỡ 32px. Hạn 24 giờ nói 3 lần, khối đếm giây cao khoảng 240px |
| **Tôi** | Không có nơi xem thông báo: chuông dẫn về Hồ sơ đã gửi | Lặp nguyên nội dung tab Hồ sơ đã gửi |
| **Tổng quan HR** | Không chọn được tin đang xem. Không có ghi chú, cách liên hệ ứng viên | "2 sắp hết hạn" ở 4 chỗ. Mức phù hợp hiện 3 kiểu trên 1 dòng. Tỉ lệ giữ người 91% là số giả lập |
| **Danh sách tin HR** | Không sắp xếp được | 6 nút nhỏ mỗi dòng, cột Promotion toàn dấu gạch |
| **Form đăng tin** | Không hỏi giờ ca, giờ nghỉ, ngày nghỉ, mô tả việc, loại hợp đồng | Dài 3.239 đến 3.706px, nút gửi duyệt nằm sâu bên dưới |

**Vì sao các mục này quan trọng:**

- **Người tìm việc.** 1.917 người dùng một trang việc làm ở Nhật trả lời về điều kiện không nhượng bộ: nơi làm 76%, lương giờ 61%, nội dung việc 48% [2]. Trong 918 người nội trợ đăng ký một trang khác, 87,0% chọn giờ làm [3].
- **Luật.** Quảng cáo tuyển người phải có 6 mục ngay trong quảng cáo: tên bên tuyển, địa chỉ, liên hệ, nội dung việc, nơi làm, lương. Để link sang trang khác là không đủ [4].
- **Trang cùng ngành.** 工場求人ナビ, trang việc nhà máy ở Nhật, đặt lương giờ, ca, ngày nghỉ, nơi làm kèm ga và ký túc xá ngay khung đầu [5]. KINTRA hiện ảnh máy tiện ở vị trí đó.

### 3.4. Thiếu state

64 component được giữ lại cần 323 state: đã có 225, làm dở 44, chưa có 54.

| State | Đang có | Còn thiếu |
|---|---|---|
| **Đang tải** | Màn mở đầu, vòng xoay trong 4 nút | Khung chờ cho danh sách, chi tiết, bảng HR. Mạng 3G giả lập mất 7,2 giây mới có chữ đầu tiên (bản dev) |
| **Trống** | 15 chỗ | Chưa tách "chưa có dữ liệu", "lọc ra 0" và "tải lỗi" |
| **Lỗi** | Lỗi ô nhập, ở 7 trên 24 trường | Lỗi tải trang, lỗi gửi hồ sơ, lỗi thanh toán, ảnh thẻ không đọc được. Bản hiện tại mô phỏng nên các việc này luôn thành công |
| **Mất mạng** | Không có | Mọi màn. Đã thử: mất mạng rồi bấm thẻ việc, app im lặng |
| **Hết hạn** | Hồ sơ quá 24 giờ, tin tạm dừng, tin đã đóng | Visa hết hạn, giờ phỏng vấn đã có người lấy |
| **Không có quyền** | Khách xem được việc | Phiên hết hạn, HR mở hồ sơ của công ty khác |
| **Xong một phần** | Không có | Mời nhóm được 5 trên 6 người, hồ sơ đã gửi nhưng tin Zalo lỗi |
| **Vòng đời hồ sơ** | Đã gửi, HR đang xem, mời phỏng vấn, đã nhận việc, chưa phù hợp, hết hạn | "Đề nghị tuyển" và "đã rút". "Mời phỏng vấn" và "đã nhận việc" đang dùng chung 1 mã `approved` |

App chưa có màn lỗi hay màn tải nào. Riêng mã việc sai đã có câu báo và nút về danh sách.

### 3.5. Lệch nhất quán

| Nhóm | Đang có | Hệ quả |
|---|---|---|
| **Khoảng cách** | Khoảng 50 giá trị đệm, 40 giá trị cách dọc, 60 số px viết cứng | Lề màn lúc 8, lúc 16, lúc 20 |
| **Bo góc** | 9 cỡ, 24px có ở 45 trên 53 màn | Gấp 2 đến 3 lần trang việc cùng ngành (8 đến 10px) |
| **Chữ** | 14px chiếm 83,5% chữ Worker, 12px chiếm 62,3% chữ HR. HR dùng 13 cỡ khác nhau. 99,3% chữ Worker bị ép sát nhau | Dưới mức 16px tối thiểu của Cơ quan Kỹ thuật số Nhật [6]. Nhãn 2 dòng bị dấu tiếng Việt chạm dòng trên |
| **Chuyển động** | 24 thời lượng từ 0,18 đến 1,4 giây, 17 kiểu tăng giảm tốc | Mở bảng mất 0,6 đến 0,7 giây, danh sách hiện dần trong 0,8 giây |
| **Màu** | Rê chuột vào nút chính đổi màu 1,04:1. Ô nhập không có viền. Chữ trắng trên xanh Zalo 3,55:1 | Không thấy phản hồi khi rê, khó nhận ra ô nhập, chữ dưới chuẩn 4,5:1 |
| **Vùng chạm** | Dưới 44px: danh sách 14 trên 22, dựng hồ sơ bước 2 là 16 trên 20. Dưới 24px: 17 chỗ trên 53 màn Worker điện thoại, 55 chỗ trên 41 màn HR (ô tick 20px, link cao 15 đến 18px) | Ô tìm kiếm cao 48px nhưng chỉ dải 20px ở giữa bấm được, chạm gần mép thì không gõ được (`app/worker/jobs/layout.tsx:114`, `components/worker/Shell.tsx:92`) |

## 4. Chuẩn đề xuất

Rút từ 7 trang việc làm, 2 app (LinkedIn, Glassdoor), 6 DS lớn và 2 lượt research. Giữ nguyên các điểm đã chốt ở QC 22/12: lề 8px ở danh sách, chip 28px, chi tiết việc 1 cột.

### Khoảng cách Worker, 375px

| Chỗ | Đang có | Đề xuất |
|---|---|---|
| Lề màn | 8, 16, 20 | 8 ở danh sách, 16 ở mọi màn khác |
| Đệm trong thẻ | 16 đến 24 | 12 |
| Số lớp khung tại 1 điểm | Tới 3 | Tối đa 1. Màn chi tiết bỏ khung, tách khối bằng đường kẻ |
| Giữa 2 thẻ | 12 | 8 |
| Giữa 2 khối | 24 | 16 ở danh sách, 20 ở chi tiết |
| Trong 1 nhóm | Không cố định | 4 giữa icon và chữ, 8 giữa các dòng, 12 giữa ô nhập |
| Thanh dính đáy | 81 đến 145 | 56 cho thanh tab, 64 cho thanh hành động, mỗi màn 1 thanh, cộng vùng an toàn |

Để so sánh: 期間工.jp dùng lề 16, đệm 12. YOLO WORK dùng lề 16, đệm 10. Guidable dùng đệm 10 đến 17.

### Khoảng cách HR, 1440px

| Chỗ | Đang có | Đề xuất |
|---|---|---|
| Lề nội dung | 32 | 32, giữ nguyên |
| Dòng bảng | 69 đến 73 | 48 khi có 1 dòng chữ, 64 khi có 2 dòng |
| Ô nhập, nút | Ô nhập 40 và 48, nút 24 đến 48 | 40, riêng nút chính của form 48, nút trong dòng bảng 32 |
| Khối trước bảng | 4 khối | 1 dải tóm tắt cao 64 |
| Form | 1 cột dài | Cột nhập 720, cột xem trước 360, tóm tắt lỗi ở đầu |

### Bo góc: 4 cỡ và tròn

| Cỡ | Dùng cho | Đang là |
|---|---|---|
| **4** | Ô chọn, nhãn | Ô chọn 4, nhãn tròn hẳn |
| **8** | Ô nhập, nút HR, khung thông báo | Ô nhập 12 và 16, nút tròn hẳn, khung thông báo 16 |
| **12** | Nút Worker, thẻ, khung bảng | Nút tròn hẳn, thẻ 24 |
| **16** | Hộp thoại, 2 góc trên của bảng trượt | 28 |
| **Tròn** | Chip, ảnh đại diện, nút chỉ có icon, thanh tiến độ | Giữ nguyên |

Nút thôi bo tròn hẳn để phân biệt với chip lọc. Khối nằm trong khối khác: bo trong = bo ngoài trừ đệm.

### Chuyển động: 5 mức, tối đa 220ms

| Việc | Thời lượng | Cách chạy |
|---|---|---|
| Nhấn nút | 80ms | Đổi màu, không co nhỏ |
| Đổi lựa chọn, bật tắt | 120ms | Đổi màu hoặc trượt nền |
| Bảng trượt, hộp thoại | Mở 220ms, đóng 160ms | Trượt 16px, mở chậm dần, đóng nhanh dần |
| Thanh tiến độ | 160ms | Chỉ khi giá trị đổi |
| Thông báo nổi | Vào 120ms, ra 100ms | Hiện mờ dần, không trượt |
| Chuyển trang, hiện danh sách, đếm số | 0 | Khung chờ đứng yên, không chạy vệt sáng |

Máy bật "giảm chuyển động" thì tất cả về 0. NN/g khuyên 100 đến 500ms [7]; chọn đầu nhanh vì đây là thao tác lặp hằng ngày.

### Chữ: 5 bậc, không ép giãn chữ

| Cỡ / dòng | Dùng cho | Đang là |
|---|---|---|
| **14/20** | Nhãn phụ, chú thích, chip, bảng HR. Nhỏ nhất, bỏ 12px | Bảng HR 12 và 14 |
| **16/24** | Nội dung, ô nhập, nút. In đậm cho tên việc trên thẻ | Nội dung và tên việc 14 |
| **18/26** | Tiêu đề khối | Worker 18 đến 24, HR 24 |
| **22/30** | Tiêu đề màn, lương trên thẻ | Tiêu đề việc 32, lương trên thẻ 20 |
| **28/36** | Số lương ở chi tiết việc, số lớn | 32 và 44, vẽ kiểu chấm LED. Đổi về nét liền |

### Cách ghi tiền

- Lương gốc đứng trước, thực nhận đứng sau: `1.480 ¥/giờ` rồi `ước tính 205.000 ¥/tháng`.
- Chữ "ước tính" sát con số. Thiếu dữ liệu thì không hiện số tháng.
- App và Zalo dùng chung 1 cách. Hiện app ghi `¥221.526/tháng`, Zalo ghi `≈23,2 man/tháng`.

## 5. Đối chiếu 2 lượt research

Codex và Claude research cùng một đề bài, không đọc bài của nhau. Hai bên khớp ở nguyên nhân chật, thứ tự thông tin, bo góc và chuyển động. Các chỗ lệch:

| Điểm | Hai bên nói gì | Chốt |
|---|---|---|
| Số thẻ trong khung đầu | Codex: 3 thẻ, mỗi thẻ tối đa 168px, chưa đo. Claude dựng thử bằng 47 tin thật: đạt 158px, nhưng phải rút gọn chip | Mục tiêu 3, thấp nhất 2 thẻ đủ và 1 thẻ ló |
| Cỡ tên việc trên thẻ | Codex: 18. Claude đo 47 tên việc: ở cỡ 18 có 9 tên xuống 2 dòng, ở cỡ 16 chỉ 1 | 16, chữ đậm |
| Dòng bảng HR | 2 report của Codex tự lệch nhau: 48/64 và 40/56 | 48/64, vì dòng ứng viên có ô chọn và 2 dòng chữ |
| Màu báo thông tin | Codex không chọn họ màu. Claude đo: `sky` gần trùng nền brand | `cyan` |
| State của Toast (thông báo nổi) | Codex thêm đang tải và lỗi. Luật ngày 22/12: Toast tự mất nên chỉ báo việc vừa xong | Giữ luật cũ, lỗi báo bằng khung tại chỗ |
| Tên component bật tắt | Codex đổi `Toggle` thành `Switch` | Giữ `Toggle`, vì Zen Kaiz đang gọi như vậy |
| Dẫn chứng | 1 tin tuyển Codex dẫn không mở được để kiểm. 1 câu về "tự khai" không có trong trang được dẫn | Không dùng 2 dẫn chứng này |

## 6. Kế hoạch chỉnh UI

| Bước | Làm gì | Xong khi |
|---|---|---|
| **1. Sửa 10 lỗi mục 3.1** (xong 23/12/2026) | Không chờ DS | Chạy lại đủ các tin và trạng thái hồ sơ, không còn câu nào mâu thuẫn |
| **2. Bổ sung dữ liệu** | Tin: giờ ca, nghỉ, ngày nghỉ, mô tả, loại hợp đồng, bảo hiểm, hút thuốc, địa chỉ, ngày đăng. Hồ sơ: tách phỏng vấn, đề nghị tuyển, đã nhận. Dùng chung 1 luật kiểm điều kiện ứng tuyển | HR nhập 1 tin, Worker đọc đủ 6 mục luật yêu cầu |
| **3. Dựng DS 7 tầng** | 5 đợt, xem `ds-chuan-bi.md` | Mỗi component đủ state, qua kiểm bàn phím và tương phản |
| **4. Áp DS vào màn** | Danh sách việc, chi tiết việc, gửi hồ sơ, hồ sơ đã gửi, Tổng quan HR, chi tiết ứng viên, form tin, rồi các màn còn lại | Đạt bảng số đo bên dưới |
| **5. Thử với người thật** | 8 người Việt đang làm xưởng | Ít nhất 6 người tìm đúng nơi làm, giờ ca, lương trong 30 giây |

**Số đo trước và sau:**

| Số đo | Bây giờ | Mục tiêu |
|---|---|---|
| Thẻ việc hiện đủ trong khung đầu (đã đăng nhập) | 0 | 3, thấp nhất 2 |
| Chiều cao 1 thẻ việc | 182 đến 212px, thẻ đầu 333px | 158px, tối đa 186px |
| Lề chồng của chữ, trung vị Worker | 82px | Tối đa 40px |
| Lương giờ, giờ ca, nơi làm, visa ở chi tiết việc | Rải tới màn cuộn thứ 4 | Cả 4 trong khung đầu |
| Hồ sơ thấy đủ ở Tổng quan HR | 2 trên 9 | 8 |
| Cỡ bo góc / thời lượng chuyển động | 9 / 24 | 5 / 5 |
| State thiếu hoặc dở của component đang có | 98, trong đó 72 ở nhóm Must (bắt buộc có) | 0 ở nhóm Must |

**Vì sao các mục tiêu này làm được:**

- **Danh sách việc.** Đã dựng thử thẻ mới bằng 47 tin thật, đo trên trình duyệt. 3 thẻ đầu cao 158px mỗi thẻ, cộng khoảng cách là 490px. Khung đầu còn 540px sau khi phần đầu trang rút về 192px, nên vừa.
- **Điều kiện đi kèm.** Bỏ chip kỹ năng trùng tên việc, rút "Tăng ca ~28 giờ/tháng" thành "Tăng ca 28 giờ", không lặp "Rất phù hợp" trong nhóm đã mang tên đó, và thẻ đầu dùng chung mẫu với thẻ thường. Thiếu 1 trong 4 thì chip xuống hàng hoặc chỉ còn 2 thẻ.
- **Tổng quan HR.** Đầu trang 64, đệm 24, tiêu đề 40, dải tóm tắt 64, bộ lọc 40, đầu bảng 48, các khoảng cách 64, tổng 344px. Còn 556px cho dòng cao 64px, được 8 dòng. Cột kỹ năng khi đó hiện tối đa 2 dòng.

## 7. Cần chốt

**1. Phần đầu danh sách việc có được rút gọn không?** Hiện Bản đồ cơ hội và 2 hàng bộ lọc chiếm gần hết khung đầu. Đề xuất: gộp thành 1 hàng lọc, Bản đồ cơ hội thành 1 nút ở dòng tiêu đề danh sách, bấm vào mới mở đủ. Nếu giữ nguyên thì khung đầu không có việc nào để xem.

**2. Thẻ việc có đổi theo mẫu bên phải không?** Thứ tự thẻ chốt ngày 22/12 giữ nguyên, thêm dòng "nơi làm · ca" ngay dưới tên công ty và lương giờ đứng trước lương tháng. Đổi lại, chip kỹ năng ẩn đi khi trùng tên việc. Đề xuất: đổi, vì nơi làm, lương giờ và giờ làm đứng đầu trong 2 khảo sát ở mục 3.3.

![Thẻ việc đang có và thẻ đề xuất](/assets/ea44d3228033da83-1680.webp)

**3. HR có được thấy quốc tịch và kết quả quét thẻ cư trú trước khi tuyển không?** Hiện cả hai có ở bảng ứng viên và trang chi tiết. Bộ Lao động Nhật (MHLW) hướng dẫn chỉ xác nhận tư cách lưu trú bằng lời hoặc văn bản khi tuyển, xem thẻ sau khi đã quyết định tuyển [8]. Đề xuất: bỏ quốc tịch, ảnh thẻ chỉ để tự điền hồ sơ, HR thấy "ứng viên tự khai". Đây là hướng dẫn, không phải lệnh cấm, nên cần pháp lý xác nhận.

**4. Chữ nội dung của Worker có tăng từ 14 lên 16px không?** Đổi lại, đoạn mô tả dài hơn. Đề xuất: tăng, vì phần bề ngang lấy lại từ các lớp khung đủ bù.

## 8. Nguồn và giới hạn

1. [MHLW: cấm giới hạn tuổi khi tuyển](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/topics/tp070831-1.html)
2. [en-japan: điều kiện không nhượng bộ khi tìm việc, 2025](https://corp.en-japan.com/newsrelease/2025/40778.html)
3. [b-style: ưu tiên của người nội trợ khi tìm việc, 2021](https://www.bstylegroup.co.jp/news/27806/)
4. [MHLW: 6 mục bắt buộc trong quảng cáo tuyển](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/haken-shoukai/r0604anteisokukaisei1_00006.html) · [điều kiện lao động phải ghi rõ từ 2024](https://www.mhlw.go.jp/content/001114110.pdf)
5. [工場求人ナビ, một tin mẫu](https://www.717450.net/search/detail/134242.html) · [期間工.jp](https://kikankou.jp/toyota) · [YOLO WORK](https://work.yolo-japan.com/ja/jobs) · [Guidable](https://jobs.guidable.co/ja_easy/aichi) · [GaijinPot](https://jobs.gaijinpot.com/en/job) · [WORK JAPAN](https://www.workjapan.jp/jobs/?industry=Factory) · [Việc Làm 24h](https://vieclam24h.vn/tim-kiem-viec-lam-nhanh?q=cong+nhan) · LinkedIn và Glassdoor xem ảnh màn trên Mobbin
6. [Digital Agency Nhật: chữ](https://design.digital.go.jp/dads/foundations/typography/) · [bo góc](https://design.digital.go.jp/dads/foundations/corner-shapes/) · [nút](https://design.digital.go.jp/dads/components/button/)
7. [NN/g: thời lượng chuyển động](https://www.nngroup.com/articles/animation-duration/) · [Carbon: chuyển động](https://carbondesignsystem.com/elements/motion/overview/) · [Carbon: bảng](https://carbondesignsystem.com/components/data-table/usage/)
   · [SmartHR: gom nhóm bằng khoảng trắng](https://smarthr.design/products/design-patterns/visual-grouping/) · [GOV.UK: tóm tắt lỗi](https://design-system.service.gov.uk/components/error-summary/) · [Atlassian: khung chờ](https://atlassian.design/components/skeleton/usage) · [Primer: khi có sự cố](https://primer.style/product/ui-patterns/degraded-experiences/)
8. [MHLW: hỏi đáp tuyển dụng công bằng](https://kouseisaiyou.mhlw.go.jp/question.html) · [Cục Lao động Aichi](https://jsite.mhlw.go.jp/aichi-roudoukyoku/hourei_seido_tetsuzuki/shokugyou_taisaku/_79409/kousei_answer_5508.html)

**Giới hạn cần biết khi đọc:**

- Đo trên bản dev bằng Chrome, chưa thử trên điện thoại thật.
- 2 khảo sát [2] và [3] là người tìm việc ở Nhật nói chung, không phải người Việt làm xưởng. Bước 5 của kế hoạch để kiểm lại điều này.
- Townwork, Baitoru, Vieclamtot, TopCV và 5 trang khác không mở được bằng công cụ (chặn truy cập tự động hoặc báo bảo trì), nên không có trong phần so sánh.
- Phần luật là đọc trang công khai của MHLW, chưa có pháp lý duyệt.
