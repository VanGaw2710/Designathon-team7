---
ten: Divider
tang: foundation
vai_tro: Đường kẻ 1px phân tách nội dung — 3 mức đậm, ngang/dọc, có nhãn giữa.
muc: chot
slug: divider
level: Atom
group: Components
order: 23
figma: Divider › Divider
keywords: đường kẻ, đường phân cách, ngăn cách nội dung, divider, separator, hr, line
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Divider · content/components/divider.md
aid_type: main
aid_summary: Divider: đường kẻ mảnh, dùng để phân ranh giữa các mục trên một hàng hoặc giữa các nhóm nội dung.
aid_usage: Dùng màu default giữa các mục trong danh sách hoặc thẻ, màu medium để tách các nhóm lớn. Thêm label trên đường ngang khi cần chữ nối như hoặc. Ưu tiên khoảng trắng nếu chỉ cần nới bố cục.
aid_use_when:
  - "Ngăn các mục liền nhau trong một danh sách"
  - "Tách hai phương thức đăng nhập bằng nhãn hoặc"
  - "Phân cách các mục thông tin trên cùng một hàng"
aid_dont:
  - text: "Cho người dùng bấm để chuyển giữa Tổng quan, Thông số và Đánh giá"
    use: "tabs"
  - text: "Cho người dùng mở hoặc thu gọn từng nhóm câu hỏi thường gặp"
    use: "accordion"
aid_keywords:
  - "đường kẻ"
  - "đường phân cách"
  - "kẻ ngang"
  - "vạch ngăn"
  - "divider"
  - "separator"
  - "horizontal rule"
aid_anatomy:
  - part: "Line"
    desc: "Nét phân cách có hướng theo orientation và độ đậm theo color. Bản ngang có nhãn dùng hai đoạn nét."
  - part: "Label"
    desc: "Chữ truyền qua label, nằm giữa hai đoạn của đường ngang."
---
## Import
```tsx
import { Divider } from '@zen/foundation/divider/Divider';
```

## Token naming
| Color | Token Figma | Class |
|---|---|---|
| default | `Color/Border/Neutral/Pale/Default` | `bg-(color:--zen-border-color-neutral_pale)` |
| medium | `Color/Border/Neutral/Subtle/Default` | `bg-(color:--zen-border-color-neutral_subtle)` |
| high | `Color/Border/Neutral/Solid/Default` | `bg-(color:--zen-border-color-neutral)` |

## Anatomy
Ngang: `line` (1px, full width). Có nhãn: `line` → `label` (Body/Small, Content/Neutral/Light) → `line`. Dọc: 1px × chiều cao cha.

## Animation
- Vào viewport (IntersectionObserver, 1 lần): đường kẻ vẽ ra từ giữa `scaleX 0 → 1` (600ms `ease-zen-smooth`); dọc dùng `scaleY`.
- Nhãn fade-in đồng thời.

## Do / Don't
- **Do:** `default` giữa các item trong list/card · `medium` tách nhóm lớn · `high` hiếm khi, chỉ khi cần nhấn mạnh ranh giới.
- **Don't:** dùng Divider thay cho khoảng trắng — ưu tiên spacing (`gap`) trước.

## A11y
`role="separator"` (+ `aria-orientation="vertical"` khi dọc).

## @Demo UI Demo
Chia 2 phương thức đăng nhập bằng nhãn "hoặc".

## @Colors Biến thể · Color
Default / Medium / High.

## @Vertical Biến thể · Dọc
Ngăn các mục trên cùng 1 hàng (tab text, meta info).
