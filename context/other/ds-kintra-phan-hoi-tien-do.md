---
title: Phản hồi và tiến độ KINTRA — bước 7 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Phản hồi và tiến độ KINTRA — bước 7

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/Feedback.tsx` · `components/Progress.tsx` · CSS: `app/globals.css` › Feedback, Progress.
> Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Chọn cái nào

| Cần báo gì | Dùng | Ghi chú |
|---|---|---|
| Việc vừa làm xong | `toast()` | Tự mất, không chứa việc cần xử lý |
| Thông tin, cảnh báo, lỗi trong trang | `InlineNote` | Ở lại tới khi hết lý do |
| Danh sách chưa có gì | `EmptyState` | Luôn nói làm gì tiếp |
| Đo 1 giá trị | `Meter` | Độ khớp, thời gian còn lại |
| Việc đang tiến tới đích | `Progress` | Số người đã nhận, % đã học |
| Chuỗi bước có tên | `Stepper` + `Step` | Đăng ký, đăng tin, chuẩn bị ngày 1 |

## 2. InlineNote

| `tone` | Dùng khi | Hình thức |
|---|---|---|
| neutral | Thông tin thêm | Nền xám |
| solid | Việc cần làm ngay, mỗi màn tối đa 1 | Nền xanh đậm |
| positive | Đã xong, đã đạt | Nền xanh lá nhạt |
| warning | Cần để ý, cần bổ sung | Nền vàng nhạt |
| negative | Đang lỗi | Nền đỏ nhạt |

- `action`: nút xử lý, nằm bên phải, màn hẹp thì xuống dòng
- `live`: chỉ dùng khi ghi chú hiện ra sau thao tác. `assertive` cho lỗi và việc gấp

## 3. EmptyState

- `card` thay cho cả danh sách, `plain` nằm trong bảng
- Trống do vừa lọc hoặc tìm: thêm `live` để trình đọc màn hình đọc lên
- Trang không tìm thấy (sai link) cũng dùng `EmptyState`, kèm nút quay lại

## 4. Toast

- Nằm trên cả bảng đang mở. Khi có bảng mở thì chưa bấm được vào toast, nó vẫn tự mất
- Ở lại ít nhất 5 giây, chữ dài thì lâu hơn. Rê chuột hoặc focus vào thì dừng đếm
- Có nút đóng. Tối đa 3 toast cùng lúc

## 5. Stepper

| `variant` | Hình thức | Đang dùng ở |
|---|---|---|
| bar | Vạch chia đều, chữ ở dưới | Hồ sơ đã gửi, đăng ký công ty, onboarding |
| inline | Số và chữ trên 1 hàng | Đăng tin |
| list | Dọc, có mô tả và nút | AI đang xử lý, phỏng vấn, chuẩn bị ngày 1 |

- `state`: done, current, todo. Bước đã xong có dấu check, trạng thái được đọc bằng chữ
- `announce`: câu đọc lên khi máy tự chuyển bước

## 6. Trình đọc màn hình

- Không đặt `aria-live` lên khung có đồng hồ hoặc số chạy, nó sẽ đọc lại liên tục
- Chỉ đọc kết quả: tiêu đề, trạng thái cuối, bước hiện tại

## 7. Còn lại

- Thanh chia tỉ lệ (ví lương, lương thực nhận, tổng hồ sơ) là biểu đồ nhỏ, chưa gom
- Lộ trình pháp lý (`FlightPath`) có mục mở ra và chuyển động riêng, giữ nguyên
- Chưa có trạng thái "bước lỗi" và khung chờ tải, vì chưa màn nào cần
