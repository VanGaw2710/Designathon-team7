---
ten: Heading
tang: foundation
vai_tro: Tiêu đề h1–h6 với cấp HTML tách khỏi cỡ chữ — kèm mô tả, neo (#id) và nút chép link tới mục.
muc: nhap
slug: heading
level: Atom
group: Components
order: 108
figma: Typography Heading trong file FREE — component dựng theo token (plan-zen Z6)
status: DỰNG
keywords: tiêu đề, tiêu đề mục, cấp tiêu đề, chép link mục, neo mục, heading, title, anchor link, h1 h2 h3
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: element
aid_summary: "Heading: tiêu đề h1 tới h6, cấp tài liệu tách khỏi cỡ chữ, có neo chép link tới mục."
aid_usage: Chọn level theo thứ tự tiêu đề trong trang, chỉ đổi size khi cần cỡ khác cỡ mặc định của cấp đó. Truyền id và anchor cho tiêu đề mục để OutlineNav dẫn tới và người đọc chép link được. Chữ thường không phải tiêu đề thì dùng Text.
aid_use_when:
  - "Tiêu đề các mục trong trang tài liệu có mục lục"
  - "Tiêu đề trang kèm dòng mô tả ngắn"
  - "Tiêu đề cấp 2 nhưng cỡ nhỏ trong panel hẹp"
aid_dont:
  - text: "Chữ nhấn mạnh không phải tiêu đề mục"
    use: "text"
  - text: "Khối nội dung có tiêu đề kèm nút thao tác"
    use: "layout-grid"
aid_keywords:
  - "tiêu đề"
  - "cấp tiêu đề"
  - "chép link mục"
  - "heading"
  - "anchor link"
  - "title"
aid_anatomy:
  - part: "Title"
    desc: "Thẻ h1 tới h6 theo level, cỡ chữ theo size hoặc mặc định của level."
  - part: "Anchor Button"
    desc: "Nút link nhỏ hiện khi rê chuột hoặc focus, bấm để chép URL có #id."
  - part: "Description"
    desc: "Dòng mô tả màu nhạt ngay dưới tiêu đề."
---
## Import
```tsx
import { Heading } from '@zen/foundation/heading/Heading';
```

## Anatomy
`Title` (h1–h6) · `Anchor Button` (khi `anchor` + `id`) · `Description` (tuỳ chọn, bọc chung 1 div).

## Cỡ mặc định theo cấp
| level | size mặc định | Class |
|---|---|---|
| 1 | xl | `text-zen-heading_1` |
| 2 | lg | `text-zen-heading_2` |
| 3 | md | `text-zen-heading_3` |
| 4 | sm | `text-zen-heading_4` |
| 5 · 6 | xs | `text-zen-body_lg` |
| — | display | `text-zen-display_3 font-zen-bold` |

## Heading hay Text
Text đổi được thẻ bằng `as` — đủ cho tiêu đề tĩnh. Heading thêm: tự ra thẻ theo `level`, neo `#id` + nút chép link, `scroll-mt-20` (không bị header dính che khi nhảy tới), mô tả.

## Token naming
| Phần | Class |
|---|---|
| Title | `zen-object-primary font-zen-semibold` |
| Anchor Button | `zen-object-tertiary hover:zen-bg-neutral_flat_hover rounded-zen-sm` |
| Description | `text-zen-body_md zen-object-tertiary` |

## Do / Don't
- **Do:** giữ thứ tự cấp liền mạch (h2 → h3), không nhảy cấp để lấy cỡ chữ — đổi `size`.
- **Do:** `id` dạng không dấu gạch nối (`pham-vi`) để link đọc được.
- **Don't:** 2 h1 trong 1 trang.

## @Demo UI Demo
Rê chuột vào tiêu đề → nút link hiện, bấm chép link.

## @Levels Biến thể · Cấp 1–6
Cỡ mặc định theo cấp.

## @Sizes Biến thể · Cấp tách khỏi cỡ
Cùng h2, 6 cỡ.
