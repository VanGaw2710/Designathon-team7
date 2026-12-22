---
title: Token KINTRA — hợp đồng bước 1 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-22
---

# Token KINTRA — hợp đồng bước 1

> Token là giá trị thiết kế có tên, giống Variable trong Figma. Sửa 1 chỗ, mọi màn đổi theo.
> File nguồn: `viecnhanh-prototype/src/styles/kintra-tokens.css`. Lộ trình 10 bước: `ds-kintra-tong-hop.md`.

## 1. Ba lớp

| Lớp | Là gì | Ví dụ |
|---|---|---|
| 1. Raw | Giá trị gốc, chỉ lớp 2 được đọc | `--color-viecnhanh-blue-9` = `#1b22a7` |
| 2. Semantic | Tên theo vai trò, màn và component dùng lớp này | `--color-bg-accent-solid` |
| 3. Component | Màu và cỡ của từng component, nối từ lớp 2 | `--c-button-primary-bg` · `--button-md-h` |

- Dải xanh, xám và thang chữ, khoảng cách, bo góc, đổ bóng lấy từ ZEN (`zen-tokens.css`). KINTRA chỉ đè phần khác
- Chỉ có giao diện sáng. CSS dark đã xoá khỏi cả 3 file

## 2. Bốn vai màu nhấn

| Vai | Token | Dùng ở |
|---|---|---|
| CTA | `--color-bg-accent-solid` | Nút chính. 1 màn 1 nút nổi trội |
| Đang chọn | `--color-bg-active-accent-solid` · `-subtle` | Chip, segmented, checkbox, toggle |
| Nhấn dữ liệu | `--color-bg-data-current` · `-past` · `-track` | Biểu đồ, tiến độ, mốc thời gian |
| Cảnh báo | `--color-*-warning-*` · `--color-*-negative-*` | Sắp hết hạn, lỗi. Không dùng màu brand |

CTA và Đang chọn hiện cùng 1 màu `#1b22a7`. Tách tên trước để sau này đổi màu 1 vai mà không kéo vai kia.

## 3. Màu riêng của brand

| Token | Giá trị | Dùng ở |
|---|---|---|
| `--color-brand-mark-1` · `-2` · `-3` | `#1b22a7` · `#4260e6` · `#2f43d2` | Dấu K |
| `--color-bg-brand-curtain` | `#1b22a7` | Màn mở đầu, rèm chuyển trang |
| `--c-pass-bg` · `--c-pass-shadow` | Gradient xanh | Thẻ việc nổi bật |
| `--c-pass-fg-muted` | `#dce3fc` | Chữ phụ trên thẻ việc |
| `--color-partner-line` | `#06c755` | Chỉ dấu LINE |

## 4. Cỡ và độ thoáng theo vai

| | Người lao động (375) | HR (1440) |
|---|---|---|
| Khai báo | `<UiScope role="worker">` | `<UiScope role="hr">` |
| Thang chữ | `base-16` | Cỡ gốc ZEN |
| Độ thoáng | `comfortable` | `default` |
| Nút lg / md / sm | 56 / 48 / 40 | 48 / 40 / 32 |

- `lang` đi cùng scope theo ngôn ngữ đang chọn
- `Sheet` mở ra ngoài cây DOM, nên tự lấy lại scope của màn đã mở nó

## 5. Lớp chồng và chuyển động

- `--z-sticky` 20 · `--z-toast` 70 · `--z-intro` 100 · `--z-curtain` 110 · `--z-confetti` 120. Dialog dùng top layer của trình duyệt, không cần z-index
- Thời lượng: `--motion-instant` đến `--motion-slower`. Nhịp: `--ease-standard` · `--ease-emphasized` · `--ease-spring` · `--ease-morph`

## 6. Tương phản đã tính

Chuẩn WCAG AA: chữ thường cần từ 4,5:1.

| Cặp màu | Tỉ lệ | Kết quả |
|---|---|---|
| Trắng trên `#1b22a7` | 11,45:1 | Đạt |
| Trắng trên `#4260e6` | 5,19:1 | Đạt |
| `#dce3fc` trên đầu sáng thẻ việc | 6,79:1 | Đạt |
| Nút Zalo, trước: trắng trên `#0087ff` | 3,55:1 | Không đạt |
| Nút Zalo, nay: trắng trên `#0076df` | 4,51:1 | Đạt |
| Header Zalo, đầu sáng: trắng trên `#01affb` | 2,46:1 | Không đạt, chưa sửa |
| Dấu LINE: trắng trên `#06c755` | 2,26:1 | Màu của đối tác, giữ |

## 7. Luật dùng

- Màn và component không viết mã màu. Ngoại lệ duy nhất: `themeColor` trong `app/layout.tsx`, vì thẻ meta không đọc được biến CSS
- Thêm màu mới: khai ở lớp 1, đặt tên vai trò ở lớp 2, rồi mới dùng
- Đổi token đang có trong scope Zalo thì khai lại ở khối `[data-chat-theme="zalo"]`, biến ở `:root` không tự đổi theo

## 8. Còn lại cho bước sau

- Cỡ chữ và bo góc viết px trong màn (`text-[44px]`, `rounded-[28px]`…) dọn khi làm từng component ở bước 2 đến 9
- Header Zalo thiếu tương phản: màu gốc của Chat Kit, cần quyết định riêng
- Token cho trạng thái lỗi của ô nhập: bổ sung cùng Field ở bước 3
