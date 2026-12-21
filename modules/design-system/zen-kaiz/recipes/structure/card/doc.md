---
ten: Card
tang: recipe-structure
vai_tro: Khung nhóm thông tin, media, hành động — 5 kiểu khung (`appearance`), 2 spacing, trạng thái được chọn (`selected`), có thể bấm.
muc: chot
slug: card
level: Molecule
group: Components
order: 30
figma: Card › Card
keywords: thẻ, khung nội dung, thẻ sản phẩm, thẻ chọn gói, chọn phương thức, khối thông tin, card, tile, container, product card
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Card · content/components/card.md
aid_type: main
aid_summary: Card: khung chứa nội dung, dùng để gom thông tin, hình ảnh và thao tác của cùng một đối tượng.
aid_usage: Đưa nội dung vào children. Nếu cả thẻ là một lựa chọn, truyền onClick và dùng active để đánh dấu thẻ đang chọn. Nếu thẻ chứa nút riêng như Yêu thích, để thao tác ở nút đó.
aid_use_when:
  - "Gom ảnh, tên, giá và nút mua trong thẻ sản phẩm"
  - "Cho người dùng chọn một loại ngày nghỉ bằng cách bấm cả thẻ"
aid_dont:
  - text: "Hiện một chỉ số làm trọng tâm, kèm đơn vị và xu hướng"
    use: "metric-card"
  - text: "Trình bày từng mục trong danh sách bằng một hàng có tiêu đề, phụ đề và thao tác cuối hàng"
    use: "list-item"
aid_keywords:
  - "thẻ sản phẩm"
  - "khung nội dung"
  - "ô thông tin"
  - "thẻ chọn"
  - "card"
  - "product card"
  - "content card"
aid_anatomy:
  - part: "Container"
    desc: "Khung xếp nội dung theo chiều dọc. Dùng theme cho bề mặt, spacing cho khoảng đệm và active cho viền khi được chọn."
  - part: "Content"
    desc: "Vùng nhận children để đặt nội dung và nút riêng theo bố cục của thẻ."
  - part: "Sub-Action"
    desc: "Thao tác phụ tuỳ chọn, chẳng hạn nút Yêu thích. Đặt trong children vì Card không có prop riêng cho phần này."
---
## Import
```tsx
import { Card } from '@zen/recipes/structure/card/Card';
```

## Token naming
| Theme | Token Figma | Class |
|---|---|---|
| default | `Card/Background` = `Color/Background/Surface/Default` | `zen-bg-layer-2` |
| pale | `Color/Background/Support/Neutral/Pale` | `zen-bg-support-neutral_pale` |
| border | Surface + `Card/Border` = `Color/Border/Neutral/Pale` 1px | `ring-1 ring-inset ring-(color:--zen-border-color-neutral_pale)` |
| shadow | Surface + `Shadow/Bottom/Level-1` | `shadow-zen-bottom_01` |
| semi-pale | Fill style `Semi-Pale` (gradient Neutral-Alpha 2 → 3) | `bg-linear-to-b from-(color:--zen-bg-color-neutral_pale) to-(color:--zen-bg-color-neutral_subtle)` |
| Selected (`selected`) | `Color/Border/Active/Neutral/Solid` · `Emphasis/Border-Weight/Active` (2) | `ring-(length:--zen-size-border-active) ring-(color:--zen-border-color-selected-neutral)` |
| Padding | `Card-padding-medium` 24 · `Card-padding-small` 16 | `p-(--zen-space-inset_xl)` · `p-(--zen-space-inset_md)` |
| Bo góc | `Corner-Radius/2XLarge` 24 · `Corner-Radius/Large` 16 | `rounded-zen-2xl` · `rounded-zen-lg` |

## Anatomy
`Container` (auto-layout dọc, gap 10) → `Content` (slot tự do) → `Sub-Action` (tuỳ chọn, Button Small góc phải).

## Animation
- `interactive` / có `onClick`: hover nâng `-4px` + `shadow-zen-bottom_02` (450ms `ease-zen-smooth`), nhấn co `0.98`.
- Đổi `selected`: viền 2px hiện mượt. Ảnh trong card nên zoom 1.05 khi hover (xem demo).

## Do / Don't
- **Do:** card trên nền `zen-bg-layer-1` dùng `appearance` `default`/`shadow`; card trên nền trắng dùng `border`/`pale`.
- **Do:** card chọn được (gói, phương thức) → `onClick` + `selected` (render `<button aria-pressed>`).
- **Don't:** lồng card trong card cùng `appearance`.
- **Don't:** truyền class bo/nền qua `className`.

## A11y
Card có `onClick` tự thành `<button>` (Tab + Enter được). Card tĩnh là `<div>`.

## @Demo UI Demo
Card sản phẩm: hover nâng card, ảnh zoom, bấm tim pop.

## @Themes Biến thể · Appearance
Default · Pale · Border · Shadow · Semi-Pale trên nền canvas.

## @Metric Biến thể · Metric chọn được (template HR)
Card số liệu "Phép năm 15" như template ZEN HR — bấm để chuyển Active.

## @Spacing Biến thể · Spacing & Active
Medium (pad 24 bo 24) · Small (pad 16 bo 16) · Active.
