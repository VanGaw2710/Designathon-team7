---
title: Lựa chọn và menu KINTRA — bước 5 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Lựa chọn và menu KINTRA — bước 5

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/Choice.tsx` · `components/Menu.tsx` · CSS: `app/globals.css` › Lựa chọn, Menu.
> Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Chọn cái nào

| Cần | Dùng | Ví dụ |
|---|---|---|
| Lọc danh sách theo 1 điều kiện | `FilterGroup` | 3 bộ lọc HR, ngày chấm công |
| Chọn 1 trong 2-4 mục ngắn | `Segmented` | Ngôn ngữ, ca làm |
| Chọn 1, mỗi mục có mô tả | `RadioGroup` + `Radio` | Lý do từ chối, quiz |
| Chọn 1 trong danh sách dài | `Picker` | Thành phố |
| Lọc bằng danh sách mở ra | `FilterPicker` | Tiếng Nhật, Mức lương |
| Chọn nhiều | `Chip` có `selected` | Kỹ năng |
| Bấm là chạy | `Chip` không có `selected` | Câu hỏi gợi ý |
| Bật / tắt | `Toggle` | Ký túc xá |
| Hành động thả xuống | `Menu` + `MenuItem` | Tài khoản, ngôn ngữ |

## 2. Phím

| Nơi | Phím | Kết quả |
|---|---|---|
| Nhóm chọn 1 | Tab | Vào nhóm 1 lần, Tab nữa là ra |
| Nhóm chọn 1 | Mũi tên | Sang mục kế và chọn luôn |
| Nhóm có `manual` | Mũi tên, rồi Space / Enter | Chỉ dời, bấm mới chọn |
| Danh sách | Mũi tên, Enter | Dời mục đang trỏ, chọn và đóng |
| Danh sách không có ô tìm | Gõ chữ đầu, Home, End | Nhảy tới mục |
| Menu | Enter, Space, mũi tên | Mở và vào mục đầu (lên: mục cuối) |
| Menu | Esc | Đóng, về nút đã mở |

## 3. Cỡ chip

| `size` | Cao | Dùng cho |
|---|---|---|
| `sm` (mặc định) | 28, vùng bấm 40 | Mọi chỗ |
| `md` | 28, vùng bấm 40 | Giữ tên cũ, cùng cỡ với `sm` |

Hàng chip xuống dòng thì cách nhau từ 12 để vùng bấm không đè nhau. Chữ dài thì thêm `wrap` để xuống dòng.

## 4. Luật dùng

- Không tự viết `role="radio"`, `role="tab"`, `role="menu"` hay class `chip` trong màn
- Lọc bảng dùng `FilterGroup`, không gọi là tab. Tab chỉ dành cho nơi mỗi mục có 1 khung nội dung riêng, hiện chưa màn nào cần
- Bấm xong có hậu quả ngay (trả lời quiz) thì thêm `manual`
- Đã chốt mà vẫn cần đọc lại thì dùng `locked`, không dùng `disabled` vì con trỏ sẽ bị mất
- Tìm trong `Picker` bỏ qua hoa thường, dấu tiếng Việt, chữ full-width. Enter khi đang gõ dở tiếng Nhật không chọn nhầm

## 5. Còn lại

- Ô chọn nhiều dạng thẻ ở màn Bổ sung hồ sơ và nút trả lời nhanh trong khung chat Zalo vẫn là bản riêng của màn
- Khối mở / gập (`details`) chưa có component chung
