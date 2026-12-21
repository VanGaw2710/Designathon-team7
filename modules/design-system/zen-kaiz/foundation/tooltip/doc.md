---
ten: Tooltip
tang: foundation
vai_tro: Nhãn giải thích ngắn khi hover hoặc focus — 4 màu, 2 size, 4 hướng.
muc: chot
slug: tooltip
level: Atom
group: Components
order: 43
figma: Tooltip › Tooltip · .Primitives/Tooltip/Content/Simple-Label
keywords: chú thích khi rê chuột, giải thích ngắn, gợi ý khi hover, nhãn icon, tooltip, hint, hover text
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Tooltip · content/components/tooltip.md
aid_type: main
aid_summary: Tooltip: nhãn chú thích hiện cạnh điểm kích hoạt khi rê chuột hoặc nhận focus, dùng để giải thích nhanh biểu tượng hoặc chữ viết tắt.
aid_usage: Bọc nút có thể nhận focus bằng Tooltip và truyền một câu ngắn qua content. Với nút chỉ có biểu tượng, đặt nhãn cho chính nút. Trên mobile, hiển thị trực tiếp chữ cần để hiểu hoặc thực hiện thao tác.
aid_use_when:
  - "Giải thích nút biểu tượng Chia sẻ bên cạnh sản phẩm"
  - "Hiện tên thao tác xoá cạnh nút biểu tượng trong giỏ hàng"
  - "Nói rõ điều kiện trả góp qua thẻ tín dụng cạnh nhãn trả góp"
aid_dont:
  - text: "Hiện hướng dẫn bắt buộc ngay cạnh nội dung cần xử lý"
    use: "inline-message"
  - text: "Mở danh sách lệnh có thể bấm từ nút ba chấm"
    use: "popover-menu"
aid_keywords:
  - "chú thích"
  - "gợi ý ngắn"
  - "nhãn nổi"
  - "rê chuột"
  - "tooltip"
  - "hover hint"
  - "help text"
aid_anatomy:
  - part: "Trigger"
    desc: "Phần tử nhận qua children, làm mốc đặt nhãn và nhận tương tác rê chuột hoặc focus."
  - part: "Content"
    desc: "Hiện chữ từ content, nằm về phía được đặt bằng side."
---
## Import
```tsx
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
```

## Token naming
| Color | Nền | Chữ |
|---|---|---|
| default | `Color/Background/Neutral/Solid/Default` → `zen-bg-neutral` | `Color/Content/Inverse/Strongest` |
| accent | `Color/Background/Accent/Solid/Default` → `zen-bg-brand-primary` + `Effect/Popover` | `Color/Content/On-Accent/Default` |
| white | `Color/Background/White-Solid/Default` → `zen-bg-white` | `Color/Content/On-White-Overlay/Strongest` |
| black | `Color/Background/Black-Overlay/Default` → `zen-bg-overlay-black` + blur | `Color/Content/On-Dark-Overlay/Strongest` |

Chữ: `Caption/Medium` (sm) · `Body/Small/Medium` (md).

## Kích thước
| Size | Padding | Bo góc |
|---|---|---|
| md | 4 / 8 | `Corner-Radius/Small` 8 → `rounded-zen-sm` |
| sm | 2 / 8 | pill → `rounded-zen-pill` |

## Animation
- Hiện sau `delay` 300ms, `animate-zen-scale-in` (300ms ease-zen-smooth), `transform-origin` = phía trigger.
- Ẩn ngay lập tức khi rời chuột / blur / Esc.

## Do / Don't
- **Do:** dùng cho IconButton, chữ viết tắt, thông tin phụ ≤ 1 câu.
- **Don't:** đặt nội dung quan trọng / tương tác (link, nút) trong tooltip; mobile không có hover → hiển thị text trực tiếp.

## A11y
Nội dung có `role="tooltip"` và nối bằng `aria-describedby`; trigger phải focus được.

## @Demo UI Demo
Rê chuột hoặc Tab vào các nút để xem tooltip.

## @Colors Biến thể · Color
4 màu `default · accent · white · black` (hiển thị tĩnh).

## @Sides Biến thể · Hướng & Size
4 hướng `top · bottom · left · right`, size `md` và `sm`.
