---
ten: Text
tang: foundation
vai_tro: Chữ theo thang typography ZEN (display, heading, body, caption, caps) kèm Prose để đọc tài liệu markdown read-only.
muc: nhap
slug: text
level: Atom
group: Components
order: 96
figma: Typography trong file FREE — component dựng theo token (plan-zen Z4)
status: DỰNG
keywords: chữ, tiêu đề, đoạn văn, chú thích, typography, văn bản tài liệu, markdown, text, heading, prose, rich text
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Text: chữ theo thang typography ZEN, kèm Prose hiển thị tài liệu markdown chỉ đọc."
aid_usage: Chọn variant theo cỡ chữ và as theo cấp heading của trang, để tone mặc định trừ khi chữ mang trạng thái. Dùng lines để cắt đoạn mô tả dài. Tài liệu markdown trong repo thì đưa vào Prose qua prop markdown.
aid_use_when:
  - "Tiêu đề và mô tả đầu trang tài liệu"
  - "Dòng meta nhỏ như ngày cập nhật, người sửa"
  - "Hiển thị nội dung PRD hoặc biên bản dạng markdown"
aid_dont:
  - text: "Đoạn mã nhiều dòng có nút copy"
    use: "code-block"
  - text: "Chữ dẫn sang trang khác"
    use: "link"
  - text: "Nhãn ô nhập trong biểu mẫu"
    use: "label"
aid_keywords:
  - "chữ"
  - "tiêu đề"
  - "đoạn văn"
  - "chú thích"
  - "typography"
  - "heading"
  - "markdown"
  - "prose"
aid_anatomy:
  - part: "Text"
    desc: "Một thẻ chữ, cỡ theo variant, thẻ HTML theo as, màu theo tone."
  - part: "Prose"
    desc: "Vùng đọc tài liệu, tự style heading, đoạn, list, link, code, bảng, trích dẫn."
---
## Import
```tsx
import { Text, Prose } from '@zen/foundation/text/Text';
```

## Anatomy
`Text` = 1 thẻ (`h1`–`h4` · `p` · `span` theo variant, đổi bằng `as`). `Prose` = khung `.zen-prose` (tokens/zen-base.css — chung với tab Tổng quan, drawer tài liệu).

## Thang
| variant | Class | Thẻ mặc định | Đậm |
|---|---|---|---|
| `display` | `text-zen-display_3` | h1 | bold |
| `heading-1` … `heading-4` | `text-zen-heading_1` … `-4` | h1 … h4 | semibold |
| `subheading` | `text-zen-subheading` | p | semibold |
| `body-extra` · `body` · `body-small` | `text-zen-body_lg` · `-base` · `-small` | p | regular |
| `caption` · `caps` | `text-zen-caption` · `text-zen-caps_sm uppercase` | span | regular · medium |

## Token naming
| tone | Class |
|---|---|
| `strongest` (mặc định heading) · `base` (mặc định body) · `light` | `text-content-neutral-*` |
| `placeholder` · `disabled` | `zen-object-placeholder` · `zen-object-disabled` |
| `accent` · `positive` · `negative` · `warning` | `text-content-<tone>-base` |

## Do / Don't
- **Do:** tách cỡ chữ và cấp heading — trang chỉ có 1 `h1`; section nhỏ có thể `variant="heading-2" as="h3"`.
- **Do:** `Prose markdown` chỉ cho nội dung tin cậy trong repo (không lọc HTML). Chuỗi người dùng gõ → `Text`.
- **Don't:** đặt màu chữ bằng `className` khi đã có `tone`.

## @Demo UI Demo
Đầu trang tài liệu: nhãn caps · heading · mô tả cắt 2 dòng · meta số thẳng cột.

## @Scale Biến thể · Thang cỡ chữ
## @Tones Biến thể · Tone
## @ProseDemo Prose · Markdown read-only
Heading · đậm · link · list · code inline · trích dẫn · bảng · khối mã.
