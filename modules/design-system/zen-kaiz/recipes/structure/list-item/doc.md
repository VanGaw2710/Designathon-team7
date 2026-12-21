---
ten: List Item
tang: recipe-structure
vai_tro: Hàng danh sách có slot avatar, tiêu đề/phụ đề, hành động cuối — 3 state Default/Hover/Selected.
muc: chot
slug: list-item
level: Molecule
group: Components
order: 31
figma: List-Item › List-Item · .Primitives/List-Item/Mobile/Slot
keywords: hàng danh sách, dòng danh sách, danh sách cài đặt, danh sách cửa hàng, mục chọn, list item, row, cell, list
nguon: ZEN-KAIZ-DS@f2eced4 molecules/ListItem · content/components/list-item.md
aid_type: main
aid_summary: List Item: hàng có tiêu đề và các vùng nội dung phụ, để trình bày hoặc chọn từng mục trong danh sách.
aid_usage: Giữ title trên một dòng và đưa thông tin bổ sung vào subtitle. Dùng selected cùng onClick khi cả hàng là một lựa chọn. Khi cần nút thao tác riêng ở trailing, để hàng tĩnh và đặt các thao tác bổ sung vào Popover Menu.
aid_use_when:
  - "Chọn cửa hàng nhận máy từ danh sách có địa chỉ và tồn kho"
  - "Hiện từng đơn hàng kèm thời gian giao và tổng tiền"
  - "Hiện đầu mối chăm sóc khách hàng kèm nút nhắn tin"
aid_dont:
  - text: "Chọn một phương thức thanh toán trong nhóm cần dấu chọn rõ ràng ở mỗi phương án"
    use: "radio"
  - text: "Trình bày một sản phẩm bằng ảnh lớn, nội dung mô tả và nút mua"
    use: "card"
aid_keywords:
  - "hàng danh sách"
  - "dòng danh sách"
  - "hàng lựa chọn"
  - "dòng đơn hàng"
  - "hàng có ảnh"
  - "list item"
  - "list row"
  - "selected row"
aid_not_props:
  - "Hover"
aid_anatomy:
  - part: "Interactive Background"
    desc: "Nền của hàng. selected tô nền đã chọn, còn onClick cho phép bấm cả hàng."
  - part: "Leading"
    desc: "Vùng đầu hàng nhận nội dung qua leading, thường là Avatar hoặc Dock Icon."
  - part: "Info Content"
    desc: "Khối gồm title và subtitle bên dưới. Cả hai đều rút gọn khi thiếu chỗ."
  - part: "Trailing"
    desc: "Vùng cuối hàng nhận nội dung qua trailing, chẳng hạn giá, trạng thái hoặc nút thao tác."
---
## Import
```tsx
import { ListItem } from '@zen/recipes/structure/list-item/ListItem';
import { Avatar } from '@zen/foundation/avatar/Avatar';
```

## Token naming
| Phần | Token Figma | Class |
|---|---|---|
| Nền Default | `Color/Background/Neutral/Flat/Default` | `zen-bg-neutral_flat` |
| Nền Hover | `Color/Background/Neutral/Flat/Hover` | `hover:zen-bg-neutral_flat_hover` |
| Nền Selected | `Color/Background/Active/Accent/Subtle` | `zen-bg-selected` |
| Title | `Content/Neutral/Strongest` Semi Bold | `text-zen-body_md font-zen-semibold` |
| Subtitle | `Content/Neutral/Light` | `text-zen-body_sm zen-object-tertiary` |
| Bo nền tương tác | `Corner-Radius/Base` 12 | `rounded-zen-md` |
| Padding | 12 / 24 · gap 16 | `py-3 sm:px-(--zen-space-inset_xl) gap-4` |

## Anatomy
`Interactive-Background` → `Leading` (Avatar md 40) → `Info-Content` (Title + Subtitle, gap 4) → `Trailing` (IconButton sm / giá / chevron).

## Animation
- Nền đổi 200ms `ease-zen-standard`; nhấn co `0.98`.
- Trailing trượt `+2px` khi hover (`ease-zen-smooth`).
- Icon check trong trailing nên `animate-zen-pop` khi chọn (xem demo).

## Do / Don't
- **Do:** danh sách chọn 1 (cửa hàng, địa chỉ) → `selected` + `onClick`, bọc `role="radiogroup"`.
- **Do:** title 1 dòng (tự `truncate`), thông tin phụ đưa vào subtitle.
- **Don't:** nhét nhiều hơn 1 hành động vào trailing — dùng IconButton "…" mở menu.

## A11y
Có `onClick` → `<button aria-pressed>`. Không có → `<div>` tĩnh.

## @Demo UI Demo
Chọn cửa hàng nhận máy ZEN Store — item chọn đổi nền Accent Subtle, check pop.

## @States Biến thể · State
Default · Hover (rê chuột) · Selected.

## @Slots Biến thể · Slot
Leading avatar chữ / ảnh vuông / không có; trailing là IconButton, giá, menu.
