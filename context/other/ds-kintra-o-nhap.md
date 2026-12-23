---
title: Bộ ô nhập liệu KINTRA — bước 3 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Bộ ô nhập liệu KINTRA — bước 3

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/Field.tsx` · CSS: `app/globals.css` › Inputs · màu: `--c-field-*` ở `styles/kintra-tokens.css`.
> Token nền: `ds-kintra-token.md`. Nút: `ds-kintra-nut.md`. Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Field là khung, ô nằm bên trong

`Field` lo nhãn, dấu bắt buộc, gợi ý và lỗi. Ô bên trong tự nối với các phần đó, màn không phải gắn `id` hay `aria-*` bằng tay.

```tsx
<Field label="Email" required error={sai && "Nhập email hợp lệ"} hint="Dùng để nhận hồ sơ">
  <Input type="email" value={email} onChange={…} />
</Field>
```

| Phần của `Field` | Dùng khi |
|---|---|
| `required` | Hiện dấu `*`. Đầu form cần 1 dòng giải thích dấu này |
| `optional` | Chữ "không bắt buộc" theo ngôn ngữ của màn |
| `hint` | Gợi ý dưới ô |
| `error` | Có nội dung là ô chuyển sang trạng thái lỗi |
| `tags` | Badge cạnh nhãn, vd "要確認" |
| `footer` | Phần có nút bấm dưới ô, vd "Xác nhận" của AI |
| `group` | Bên trong là nhóm nút (Segmented, chip), không phải 1 ô |

## 2. Chọn ô nào

| Component | Khi nào |
|---|---|
| `Input` | Chữ, email, điện thoại, ngày. Có `icon` đầu ô và `unit` cuối ô |
| `NumberInput` | Số nguyên. Ô trống là `null`, không phải 0 |
| `DigitInput` | Dãy chữ số không phải số đếm, vd mã công ty 13 số |
| `Textarea` | Nhiều dòng |
| `Select` | Danh sách ngắn, dùng menu của máy |
| `Picker` (`ui.tsx`) | Danh sách dài, cần ô tìm |
| `Checkbox` | Đồng ý, chọn nhiều dòng. `hideLabel` cho ô trong bảng |
| `OTPField` | Mã xác nhận, dán và tự điền từ SMS được |
| `NumberStepper` | Số nhỏ chỉnh bằng cộng trừ, vd số năm |
| `FilePicker` | Nút chọn file |
| `FileDrop` | Ô chọn file lớn, có đang tải, xong, lỗi |

## 3. Cỡ

| `size` | Người lao động | HR |
|---|---|---|
| `lg` (mặc định) | 56 | 48 |
| `md` | 48 | 40 |

## 4. Trạng thái

| Trạng thái | Hiện ra |
|---|---|
| Focus | Viền xanh và quầng nhạt |
| Lỗi | Viền đỏ, icon và câu lỗi ngay dưới ô |
| Chỉ đọc | Viền nét đứt, nền trong, vẫn chọn và chép chữ được |
| Khoá | Nền xám, chữ mờ |

## 5. Luật dùng

- Không viết `<input>` hay class `input` trong màn
- Bấm gửi mà còn lỗi: gọi `focusFirstInvalid()` để con trỏ nhảy tới ô lỗi đầu tiên
- Không khai component ô nhập bên trong hàm vẽ màn. Mỗi lần gõ ô bị dựng lại và mất con trỏ, đây là lỗi của form đăng tin trước bước này
- Bảng (`Dialog`) mở từ trong `Field` tự tách khỏi `Field` đó, không phải làm gì thêm
- Ô cần có con trỏ sẵn khi mở bảng: thêm `autoFocus`

## 6. Chưa gom vào đợt này

- Ô tìm việc ở đầu trang và ô chat Zalo: kiểu riêng
- Thanh kéo ở Ví và DemoPanel: mỗi nơi 1 chỗ dùng, giữ tại chỗ
- Chip chọn kỹ năng, Segmented, Toggle: bước 5
