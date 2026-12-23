---
title: Token KINTRA — hợp đồng bước 1 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Token KINTRA — hợp đồng bước 1

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> **2026-12-24: app đổi tên thành HitoGo (人GO), đổi logo và màu.** Nguồn: hitogo-app.vercel.app và HitoGo Design System v1.0 (mục 3, phần màu). Tên file `ds-kintra-*` và `kintra-tokens.css` giữ nguyên để không gãy link.

> Token là giá trị thiết kế có tên, giống Variable trong Figma. Sửa 1 chỗ, mọi màn đổi theo.
> File nguồn: `viecnhanh-prototype/src/styles/kintra-tokens.css`. Lộ trình 10 bước: `ds-kintra-tong-hop.md`.

## 1. Ba lớp

| Lớp | Là gì | Ví dụ |
|---|---|---|
| 1. Raw | Giá trị gốc, chỉ lớp 2 được đọc | `--color-hitogo-blue-9` = `#19457a` |
| 2. Semantic | Tên theo vai trò, màn và component dùng lớp này | `--color-bg-accent-solid` |
| 3. Component | Màu và cỡ của từng component, nối từ lớp 2 | `--c-button-primary-bg` · `--button-md-h` |

- 2 dải brand (xanh, đỏ) và màu phụ nằm trong `kintra-tokens.css`. Thang chữ, khoảng cách, bo góc, đổ bóng lấy từ ZEN (`zen-tokens.css`). KINTRA chỉ đè phần khác
- Chỉ có giao diện sáng. CSS dark đã xoá khỏi cả 3 file

## 2. Các vai màu

| Vai | Token | Dùng ở |
|---|---|---|
| CTA | `--color-bg-cta-solid` | Nút chính. Xanh đậm bậc 9, 1 màn 1 nút nổi trội |
| Chấm báo | `--color-bg-notify` | Chấm thông báo, số chưa đọc. Đỏ bậc 9 |
| Nền brand | `--color-bg-accent-solid` | Khối xanh đậm, nhãn đặc |
| Đang chọn | `--color-bg-active-accent-solid` · `-subtle` | Chip, segmented, checkbox, toggle |
| Nhấn dữ liệu | `--color-bg-data-current` · `-past` · `-track` | Biểu đồ, tiến độ, mốc thời gian |
| Cảnh báo | `--color-*-warning-*` · `--color-*-negative-*` | Sắp hết hạn: vàng. Lỗi: đỏ mận `#a5122a`, để không lẫn với nút chính |

CTA và Đang chọn cùng màu xanh: nút chính là khối đặc, mục đang chọn có viền hoặc nền nhạt. Không dùng đỏ cho nút chính.

## 3. Hai dải brand, 12 bậc

Token: `--color-hitogo-blue-1..12` · `--color-hitogo-red-1..12`. Màu key đứng ở bậc 9.

| Bậc | Xanh | Đỏ | Dùng cho |
|---|---|---|---|
| 1 | `#f7fbfd` | `#fefbfa` | Nền phụ rất nhạt |
| 2 | `#ebf4f9` | `#fff3f1` | Nền chip, nút phụ, thanh chọn |
| 3 | `#dcebf4` | `#ffe6e3` | Nền nhãn brand, rê chuột trên bậc 2 |
| 4 | `#c4dfef` | `#ffd4cf` | Nhấn giữ, viền nhạt, chữ phụ trên nền xanh đậm |
| 5 | `#aad1e8` | `#ffbcb4` | Nhấn giữ trên bậc 4 |
| 6 | `#8fc0dc` | `#fe9c91` | Trang trí |
| 7 | `#56a1d9` | `#f57b6f` | Confetti |
| 8 | `#2f7fd0` | `#e95b51` | Viền focus |
| 9 | `#19457a` | `#d63a2b` | **Màu key.** Xanh: nút chính, đang chọn, khối đậm, link. Đỏ: chấm báo |
| 10 | `#123560` | `#be2f21` | Rê chuột trên bậc 9 |
| 11 | `#0c284a` | `#9e261b` | Nhấn giữ trên bậc 9 |
| 12 | `#061932` | `#54140e` | Chữ brand đậm nhất |

- Lấy nguyên từ spec: xanh 2, 3, 6, 8, 9, 10 và đỏ 9, 10. Các bậc còn lại dựng thêm
- Dấu logo dùng đỏ riêng `#d94539` (`--color-hitogo-mark-red`) đúng file gốc, không dùng cho chỗ khác
- Logo: `components/brand/mark.ts` · file rời ở `brand/hitogo/`
- `--color-partner-line` `#06c755`: chỉ dấu LINE

## 4. Cỡ và độ thoáng theo vai

| | Người lao động (375) | HR (1440) |
|---|---|---|
| Khai báo | `<UiScope role="worker">` | `<UiScope role="hr">` |
| Thang chữ | `base-16` | Cỡ gốc ZEN |
| Độ thoáng | `comfortable` | `default` |
| Nút lg / md / sm / xs | 40 / 36 / 32 / 28 | 40 / 36 / 32 / 28 |
| Chip nhìn thấy / vùng bấm | 28 / 40 | 28 / 40 |
| Lề màn `--page-x` | 12 | 24 |

- `lang` đi cùng scope theo ngôn ngữ đang chọn
- `Sheet` mở ra ngoài cây DOM, nên tự lấy lại scope của màn đã mở nó

## 5. Lớp chồng và chuyển động

- `--z-sticky` 20 · `--z-toast` 70 · `--z-intro` 100 · `--z-curtain` 110 · `--z-confetti` 120. Dialog dùng top layer của trình duyệt, không cần z-index
- Thời lượng: `--motion-instant` đến `--motion-slower`. Nhịp: `--ease-standard` · `--ease-emphasized` · `--ease-spring` · `--ease-morph`

## 6. Tương phản đã tính

Chuẩn WCAG AA: chữ thường cần từ 4,5:1.

| Cặp màu | Tỉ lệ | Kết quả |
|---|---|---|
| Trắng trên xanh 9 | 9,66:1 | Đạt |
| Trắng trên đỏ 9 | 4,67:1 | Đạt |
| Xanh 4 trên xanh 9 (chữ phụ trên thẻ việc) | 6,97:1 | Đạt |
| Chữ mờ `#56677d` trên xanh 2 | 5,19:1 | Đạt |
| Chữ lỗi `#a5122a` trên `#fbe7e5` | 6,49:1 | Đạt |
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
