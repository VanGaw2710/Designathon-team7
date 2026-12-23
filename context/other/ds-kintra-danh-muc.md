---
title: Danh mục component và kết quả QA KINTRA — bước 10 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Danh mục component và kết quả QA KINTRA — bước 10

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Danh sách component đang có trong `viecnhanh-prototype/src/components` sau 9 bước dựng Design System, đọc thẳng từ code ngày 2026-12-22.
> Thay cho `ui-components.md` (ảnh chụp trước khi dựng DS). Cần dựng màn mới thì tìm ở đây trước.
> "Số file dùng" = số file màn và khối khác có gọi component, không tính file khai báo.

## 1. Component nền

Import từ `@vn/components/ui`, trừ chỗ ghi khác.

**Hành động và nhập liệu**

| Component | Dùng khi | Số file dùng |
|---|---|---|
| `Button` | Bấm để làm việc | 27 |
| `ButtonLink` | Bấm để sang trang | 20 |
| `IconButton` · `IconButtonLink` | Nút chỉ có icon, bắt buộc có `label` | 9 · 3 |
| `Field` | Bọc ô nhập: nhãn, gợi ý, lỗi | 5 |
| `Input` · `Textarea` · `Select` | Nhập chữ, đoạn dài, chọn 1 trong danh sách | 6 · 1 · 4 |
| `NumberInput` · `DigitInput` · `NumberStepper` | Số tiền, chuỗi số, tăng giảm | 2 · 1 · 1 |
| `Checkbox` · `OTPField` | Đồng ý, nhập mã 6 số | 3 · 1 |
| `FilePicker` · `FileDrop` | Chọn file, vùng kéo thả | 2 · 1 |

**Lựa chọn và menu**

| Component | Dùng khi | Số file dùng |
|---|---|---|
| `RadioGroup` + `Radio` | Chọn 1, mỗi lựa chọn có mô tả | 4 |
| `Segmented` | Chọn 1 trong 2–4 mục ngắn | 11 |
| `FilterGroup` · `FilterPicker` | Lọc danh sách, có số đếm | 5 · 1 |
| `Picker` | Chọn trong danh sách dài | 2 |
| `Chip` · `Toggle` | Chọn nhiều, bật tắt | 5 · 5 |
| `Menu` + `MenuItem` · `MenuSeparator` | Menu thả xuống | 1 |

**Khung, nhãn, phản hồi, số liệu**

| Component | Dùng khi | Số file dùng |
|---|---|---|
| `Surface` | Mọi khung nền, thẻ | 31 |
| `Dialog` | Bảng bật lên, ngăn kéo | 11 |
| `Badge` | Nhãn chung | 24 |
| `ApplicationBadge` · `PostStatusBadge` · `VerifyBadge` | Trạng thái hồ sơ, tin, xác minh | 2 · 4 · 2 |
| `FitIndicator` · `MatchChips` · `ScoreRing` | Mức hợp, lý do hợp, điểm | 4 · 3 · 1 |
| `Avatar` · `Logo` · `KintraMark` · `CompanyLogo` | Ảnh người, logo | 8 · 6 · 2 · 1 |
| `Icon` | Icon, 72 tên | 42 |
| `InlineNote` · `EmptyState` · `toast()` | Ghi chú tại chỗ, màn trống, báo nhanh | 17 · 11 · — |
| `Meter` · `Progress` · `Stepper` + `Step` | Mức đo, tiến độ, các bước | 3 · 3 · 6 |
| `Num` | Số chạy, font LED | 3 |
| `DataTable` | Bảng, tự thành thẻ ở mobile | 4 |

## 2. Component nghiệp vụ

**Người lao động** (`components/worker/`, `JobSummaryCard` ở `components/`)

| Component | Là gì | Số file dùng |
|---|---|---|
| `JobSummaryCard` | Thẻ việc, 1 dáng duy nhất | 5 |
| `JobSection` | Tiêu đề và nhóm thẻ việc | 1 |
| `AppCard` | Thẻ hồ sơ đã gửi | 2 |
| `StatusSteps` | Các bước của 1 hồ sơ | 1 |
| `Criteria` · `PayCard` · `JobOverview` · `JobsHome` | Tiêu chí đạt và thiếu, lương thực nhận, bảng thông tin tuyển dụng, trang chủ | 7 · 1 · 1 · 1 |
| `Scanner` · `AIThinking` | Quét thẻ cư trú, màn AI đang xử lý | 2 · 2 |
| `FlightPath` · `OpportunityMap` | Lộ trình, bản đồ cơ hội | 2 · 2 |
| `PlusSheet` | Mua gói Plus | 2 |
| `Screen` · `TopBar` · `TopNav` · `BottomNav` | Khung màn và điều hướng | 11 · 11 · 1 · 1 |

**HR** (`components/hr/`)

| Component | Là gì | Số file dùng |
|---|---|---|
| `CandidateTable` · `ExcludedCandidates` | Bảng ứng viên, nhóm bị loại vì visa | 2 · 2 |
| `JobForm` | Tạo và sửa tin | 2 |
| `BoostBadges` (`JobsTable.tsx`) | Nhãn gói đẩy tin; bảng tin nằm ở `app/hr/jobs/page.tsx`, dùng `DataTable` | 1 |
| `HirePlan` · `BoostSheet` | Kế hoạch tuyển, đẩy tin | 1 · 2 |

`TopBar` mặc định là tiêu đề chính của màn (h1). Màn đã có tiêu đề riêng trong nội dung thì truyền `titleAs="p"`.

## 3. Tìm hợp đồng chi tiết ở đâu

| Nhóm | Tài liệu |
|---|---|
| Màu, chữ, khoảng cách | `ds-kintra-token.md` |
| Nút · ô nhập | `ds-kintra-nut.md` · `ds-kintra-o-nhap.md` |
| Bảng bật lên · lựa chọn, menu | `ds-kintra-dialog.md` · `ds-kintra-lua-chon.md` |
| Khung, nhãn · phản hồi, tiến độ | `ds-kintra-nhan-trang-thai.md` · `ds-kintra-phan-hoi-tien-do.md` |
| Thẻ việc · bảng dữ liệu | `ds-kintra-the-viec.md` · `ds-kintra-bang.md` |

## 4. QA hai luồng

Chạy trên bản dev, khổ 375×812 và 1440×900. Không thấy lỗi console, không màn nào tràn ngang.

**Lỗi đã sửa**

| Màn | Trước | Sau |
|---|---|---|
| Tìm việc | "tien cnc", "cnc tiện" ra 0 việc | Ra 8 việc, như "tiện cnc" |
| Gửi hồ sơ | Gửi xong con trỏ rơi về đầu trang | Về tiêu đề "Đã gửi hồ sơ" |
| Chi tiết việc | 2 tiêu đề chính; "0 giờ" tăng ca | 1 tiêu đề; "Không tăng ca" |
| HR xem hồ sơ | Không có ảnh; bấm Mời, Từ chối thì mất con trỏ | Có ảnh; con trỏ ở khung quyết định |
| HR mời phỏng vấn | Khung giờ đóng cứng 18–19/11, đã qua | 2 ngày làm việc kế tiếp |

**Nhánh đã thử**

- Người lao động: tìm, lọc, xem chi tiết, trả lời câu hỏi, quét thẻ, gửi, xem trạng thái; việc sai visa bị khóa nút; khách chưa đăng nhập; tiếng Nhật
- HR: 4 bộ lọc trạng thái, mở hồ sơ từ bảng, mời phỏng vấn, từ chối kèm lý do, mã ứng viên không tồn tại

## 5. Code chết đã dọn

- Khối "Hỏi Senpai" (`Bento.tsx`, `SenpaiSheet.tsx`): PO chốt bỏ 2026-12-22, PRD đã sửa theo
- 18 icon không nơi nào gọi: còn 72 tên, 124 hình
- Prop `ScoreBreakdown.compact`, các hàm và hằng số không ai gọi trong `lib/`, import thừa
- 4 đoạn CSS không dùng; 2 chỗ gọi biến `--radius-md` không tồn tại đổi sang `--radius-sm`
- `scripts/check-scoring.ts` hỏng vì code đổi mà script chưa theo: đã sửa, chạy qua hết

## 6. Còn lại

- **Ngày mẫu ở Zalo OA và Ví** vẫn là tháng 11, chưa theo ngày hiện tại
- Có 2 component cùng tên `BoostBadges`: 1 ở `JobSummaryCard.tsx`, 1 ở `hr/JobsTable.tsx`
- Mục lục trong chi tiết việc còn gắn class `chip` thẳng lên link, chưa có component riêng
- Token ZEN chép nguyên thang gốc, phần lớn chưa dùng: giữ để còn đối chiếu với nguồn
