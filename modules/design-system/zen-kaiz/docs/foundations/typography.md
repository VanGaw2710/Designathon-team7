---
name: Typography
order: 3
figma: Typography
description: 26 cấp chữ Inter từ Display-Extra 78px tới Label 8px, 2 thang Base 14 (mặc định) / Base 16, letter-spacing âm theo ZEN.
keywords: chu font text inter heading body caption display typography co chu
---
## Nguồn
- Collection **Typography Configuration** (mode `Global - Base 14` · `Global - Base 16`) + 63 Text style.
- Font: `Inter` (Sans, Display, Heading, Button) · `JetBrains Mono` (Dev). Weight: Regular 400 · Medium 500 · **Bold = 600**.

## Token → class
Mỗi cấp sinh 1 class gồm **size + line-height + letter-spacing**: `text-zen-heading_1` = 32/40, ls −1,44 (Base 14).

| Nhóm | Class | Dùng cho |
|---|---|---|
| Display-Extra 1–3 | `text-display-extra-{1..3}` | Hero landing, số liệu khổng lồ |
| Display 1–4 | `text-display-{1..4}` | Tiêu đề trang marketing, số metric |
| Heading 1–4 | `text-heading-{1..4}` | Tiêu đề trang / section / card |
| Subheading | `text-zen-subheading` | Tiêu đề phụ |
| Body Extra / Base / Small | `text-zen-body_lg` · `text-zen-body_md` · `text-zen-body_sm` | Nội dung (mặc định `body-base` 14/20) |
| Caption · Label-Small | `text-zen-caption` · `text-zen-label_sm` | Chú thích 10px, nhãn 8px |
| Button-Label XL…XS | `text-button-{xl,l,m,s,xs}` | Chữ trong Button (luôn `font-zen-semibold`) |
| Badge-Label M/S | `text-zen-badge_md` · `text-zen-badge_sm` | Chữ Badge/Tag (`font-zen-medium`) |
| ALL-CAPS M/S | `text-zen-caps_md` · `text-zen-caps_sm` + `uppercase` | Nhãn nhóm, eyebrow |

## Quy tắc
- Heading/Display/Button = `font-zen-semibold` (600). Body = `font-zen-regular`/`font-zen-medium`. KHÔNG dùng 700.
- Ghép đúng cặp: KHÔNG tự đổi `leading-*` / `tracking-*` ngoài token (trừ code `font-mono` dùng `tracking-normal`).
- Chữ có dấu Việt: sàn 12px cho nội dung; `caption` 10px chỉ cho nhãn phụ ngắn.
- Mobile: tiêu đề màn hình `text-zen-heading_3`/`heading-4`; desktop `text-zen-heading_1`.

## Animation
Hover dòng mẫu trượt nhẹ `translate-x-1` 300ms — minh hoạ. Chữ trong component không tự animate trừ đổi màu theo state.

## @Scale Type scale
Gõ nội dung để xem trước. Bảng đổi theo mode Base 14 / Base 16.

## @Weights Font weight
`Emphasis Level` của ZEN: Regular 400 · Medium 500 · Bold 600.

## @Families Font family
`--font-sans` (Inter qua `next/font`, subset vietnamese) · `--font-mono` (JetBrains Mono).
