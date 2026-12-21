---
ten: Accordion
tang: foundation
vai_tro: Mở/đóng từng phần nội dung (FAQ, thông số) — 4 size, kiểu khung Divider/Box (`appearance`), mở 1 hoặc nhiều mục (`type`).
muc: chot
slug: accordion
level: Molecule
group: Components
order: 35
figma: Accordion › Accordion/Text · .Primitives/Accordion/Content
keywords: câu hỏi thường gặp, hỏi đáp, bấm để mở câu trả lời, mở rộng, thu gọn, thông số, chính sách đổi trả, faq, collapse, expand, accordion
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Accordion · content/components/accordion.md
aid_type: main
aid_summary: Accordion: nhóm mục có tiêu đề bấm để mở hoặc thu gọn, giúp người dùng đọc phần chi tiết cần xem ngay trên trang.
aid_usage: Truyền id, title và content cho từng mục trong items. Với FAQ dài, dùng type là single để người đọc tập trung vào một câu trả lời. Khi cần đối chiếu nội dung nhiều mục, dùng type là multiple.
aid_use_when:
  - "Tra câu trả lời về thời gian giao hàng hoặc lắp đặt"
  - "Đọc điều kiện đổi trả theo từng mục chính sách"
  - "Xem từng nhóm thông số trên trang chi tiết sản phẩm"
aid_dont:
  - text: "Nội dung quan trọng cần thấy ngay, không nên giấu sau thao tác mở"
    use: "card"
  - text: "Chuyển qua lại giữa các nhóm nội dung cùng cấp như Tổng quan và Đánh giá"
    use: "tabs"
aid_keywords:
  - "hỏi đáp"
  - "thu gọn"
  - "thông số"
  - "mục xếp gọn"
  - "accordion"
  - "FAQ"
  - "collapsible panel"
  - "expandable section"
aid_anatomy:
  - part: "Item"
    desc: "Khung bọc từng mục trong items, có nền riêng hoặc vạch phân cách theo prop theme."
  - part: "Trigger"
    desc: "Hàng bấm phía trên, điều khiển việc mở hoặc đóng nội dung."
  - part: "Title"
    desc: "Tiêu đề lấy từ title của mỗi mục."
  - part: "Chevron"
    desc: "Icon ở cuối hàng bấm, xoay khi mục mở."
  - part: "Content"
    desc: "Vùng chi tiết lấy từ content của mỗi mục, nằm dưới hàng bấm."
---
## Import
```tsx
import { Accordion } from '@zen/foundation/accordion/Accordion';
```

## Token naming
| Phần | Token Figma | Class |
|---|---|---|
| Box nền | `Color/Background/Support/Neutral/Pale` | `zen-bg-support-neutral_pale` |
| Divider viền | `Color/Border/Neutral/Subtle/Default` 1px | `border-b zen-border-neutral_subtle` |
| Title | `Content/Neutral/Strongest` | `text-zen-heading_4` (md) · `text-zen-heading_3` (lg) · `text-zen-heading_2` (xl) |
| Nội dung | `Content/Neutral/Base` | `text-zen-body_md zen-object-secondary` |
| Chevron | `icon-chevron-down-line` 20 / 24 / 28 | `IconChevronDownLine` |
| Bo Box | `Corner-Radius/Large` 16 · XL `Corner-Radius/2XLarge` 24 | `rounded-zen-lg` · `rounded-zen-2xl` |

## Kích thước
| Size | Pad (Box) | Title | Gap nội dung | Chevron |
|---|---|---|---|---|
| sm *(DỰNG — không có trong .fig)* | 16 | 16/24 Medium | 8 | 20 |
| md | 16 | 20/28 Medium | 8 | 20 |
| lg | 16 | 24/32 Semi Bold | 12 | 24 |
| xl | 24 | 28/36 Semi Bold | 16 | 28 |

## Animation
- Chiều cao: `grid-template-rows 0fr → 1fr` 450ms `ease-zen-smooth` (không đo JS, không giật).
- Nội dung fade + trượt `-4px → 0`. Chevron xoay 180° `ease-zen-smooth`.
- Box chưa mở: hover đổi nền.
- Nội dung **luôn trong DOM** (sửa lỗi bản DS cũ gỡ nội dung) — Ctrl+F và SEO vẫn thấy.

## Do / Don't
- **Do:** FAQ, chính sách, thông số chi tiết PDP. `type="single"` cho FAQ dài, `multiple` cho so sánh.
- **Don't:** giấu thông tin quyết định mua (giá, khuyến mãi) trong accordion — vi phạm Full-Cost Transparency.

## A11y
Nút có `aria-expanded` + `aria-controls`; panel `role="region"` + `aria-hidden` khi đóng.

## @Demo UI Demo
FAQ giao hàng/lắp đặt/đổi trả, `appearance="divider"`, mở 1 mục mỗi lần.

## @Box Biến thể · Khung Box
`appearance="box"`, mở nhiều mục (`type="multiple"`).

## @Sizes Biến thể · Size
Medium · Large · XLarge.
