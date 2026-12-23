---
title: Bộ nút KINTRA — bước 2 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Bộ nút KINTRA — bước 2

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/Button.tsx` · CSS: `app/globals.css` › Button · màu: `styles/kintra-tokens.css`.
> Token nền: `ds-kintra-token.md`. Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Chọn nút nào

| Component | Khi nào | Ví dụ |
|---|---|---|
| `Button` | Bấm để làm 1 việc | Gửi hồ sơ, Lưu nháp |
| `ButtonLink` | Bấm để sang trang khác, trông như nút | Xem việc phù hợp |
| `IconButton` | Chỉ có icon, làm 1 việc | Đóng, Quay lại, Lưu việc |
| `IconButtonLink` | Chỉ có icon, sang trang khác | Chuông thông báo |

## 2. Hình thức và ý nghĩa

| `variant` | Độ nổi | Dùng cho |
|---|---|---|
| `primary` | Cao nhất, xanh đậm, không dùng đỏ | Việc chính. 1 màn 1 nút |
| `secondary` | Vừa | Việc phụ đi cùng việc chính |
| `outline` | Nhẹ, có viền | Lựa chọn ngang hàng |
| `ghost` | Nhẹ nhất | Bỏ qua, Để sau, Quay lại |

| `tone` | Ý nghĩa |
|---|---|
| `default` | Bình thường |
| `danger` | Khó hoàn tác. Đi với `outline` hoặc `ghost` |
| `inverse` | Nút đặt trên nền xanh `.ink`. Ghép được với `primary` (nền trắng) và `secondary` (nền trắng mờ) |

Tên cũ đã đổi: `tertiary` thành `outline`, `flat` thành `ghost`, `danger` và `inverse` chuyển sang `tone`.

## 3. Cỡ

| `size` | Người lao động | HR | Icon |
|---|---|---|---|
| `lg` | 40 | 40 | 18 |
| `md` | 36 | 36 | 16 |
| `sm` | 32 | 32 | 16 |
| `xs` | 28 | 28 | 14 |

- `IconButton` có `md`, `sm`, `xs`; icon 20, riêng `xs` là 16
- `block`: trải hết bề ngang. Chữ dài thì xuống dòng và nút cao lên

## 4. Trạng thái

| Trạng thái | Hành vi |
|---|---|
| Hover, pressed | Mọi variant và tone đều có màu riêng |
| Focus | Viền 2px cách 2px, theo bo góc nút. Trên nền xanh đổi sang trắng |
| Loading | Vòng xoay phủ lên chữ, nút không đổi bề rộng, giữ focus, chặn bấm lần 2 |
| Disabled | Nền xám, không bấm được |
| Pressed duy trì | `IconButton pressed`, vd đang ghi âm, đã lưu |

## 5. Luật dùng

- `IconButton` bắt buộc có `label`, vì nút không có chữ cho trình đọc màn hình
- `type` mặc định là `button`. Nút gửi form phải ghi `type="submit"`
- Không viết class `btn` trong màn. Nút chọn file dùng `FilePicker` (xem `ds-kintra-o-nhap.md`)
- Ô trắng nằm trong nền xanh mà có nút bên trong: thêm `data-on-surface` để viền focus về màu xanh
- Nút trên nền xanh phải ghi `tone="inverse"`, CSS không tự đổi nữa

## 6. Chưa gom vào đợt này

- Chip, segmented, tab, menu: bước 5
- Chữ gạch chân bấm được (vd "Nhập tay", "Hoàn tác"): chưa có component, cân nhắc `TextLink` ở bước 5
- Nút trong trang cá nhân Zalo OA: giữ skin riêng của Chat Kit
