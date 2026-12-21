---
ten: Checkbox
tang: foundation
vai_tro: Chọn một hoặc nhiều lựa chọn độc lập. Có trạng thái lưng chừng (indeterminate) cho "chọn tất cả".
muc: chot
slug: checkbox
level: Atom
order: 20
figma: Checkbox › Checkbox/Mark · Checkbox/Text · .Primitives/Checkbox/Content
keywords: ô tick, ô đánh dấu, chọn nhiều, đồng ý điều khoản, chọn tất cả, checkbox, check box, tick box, indeterminate
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Checkbox · content/components/checkbox.md
aid_type: main
aid_summary: Checkbox: ô đánh dấu, dùng để xác nhận một mục hoặc chọn nhiều mục độc lập trong cùng danh sách.
aid_usage: Đặt label cạnh ô và dùng caption khi cần giải thích thêm. Với dòng Chọn tất cả, truyền indeterminate khi mới chọn một phần danh sách và dùng checked khi đã chọn hết.
aid_use_when:
  - "Chọn các sản phẩm cần thanh toán trong giỏ hàng"
  - "Xác nhận đã đồng ý với điều khoản trước khi thanh toán"
  - "Đánh dấu yêu cầu xuất hoá đơn công ty"
aid_dont:
  - text: "Chọn đúng một phương thức thanh toán trong một nhóm"
    use: "radio"
  - text: "Bật hoặc tắt một cài đặt có hiệu lực ngay"
    use: "toggle"
aid_keywords:
  - "ô đánh dấu"
  - "chọn nhiều"
  - "chọn tất cả"
  - "ô tick"
  - "tích chọn"
  - "checkbox"
  - "multi select"
  - "indeterminate"
aid_not_props:
  - "Hover-Mark"
  - "Hover-Row"
  - "Focus"
aid_anatomy:
  - part: "Container"
    desc: "Hàng bọc ô và phần chữ, cho phép bấm nhãn để đổi lựa chọn. Prop side đổi vị trí ô so với chữ."
  - part: "Check-Wrapper"
    desc: "Vùng căn ô với dòng chữ và chứa quầng hiện khi rê chuột."
  - part: "Check-Mark"
    desc: "Ô hiện dấu tick khi checked hoặc dấu gạch ngang khi indeterminate."
  - part: "Content"
    desc: "Vùng chữ cạnh ô, nhận nhãn qua label và dòng giải thích qua caption."
---
## Import
```tsx
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Nền chưa chọn | `Checkbox/Background/Unselected/{Default,Hover}` | `--zen-bg-color-checkbox[-hover]` |
| Nền đã chọn | `Checkbox/Background/Seclected/{Default,Hover}` | `--zen-bg-color-checkbox_selected[-hover]` |
| Viền | `Checkbox/Border/{Default,Hover}` | `--zen-border-color-checkbox[-hover]` |
| Dấu tick | `Checkbox/Icon-Check/Default` | `--zen-object-color-checkbox_check` |
| Disabled chưa chọn | `Color/Background/Solid-Disabled` + `Color/Border/Disabled` | `zen-bg-disabled` · `zen-border-disabled` |
| Disabled đã chọn | `Color/Background/Fill/Disabled/Neutral/Solid` | `zen-bg-disabled-neutral` |
| Kích thước | `Checkbox/Size/Medium` (16 Compact · 20 Comfortable) | `--size-zen-checkbox_md` |
| Khoảng cách mark–chữ | `Checkbox/Spacing/Medium/Gap` (8) | `--spacing-zen-checkbox-gap_md` |
| Bo góc mark | 4px | `rounded-zen-xs` |
| Nhãn | `Body/Base/Regular` (Bold=Yes → Semi Bold) | `text-zen-body_md` |
| Caption | `Body/Small` · `Color/Content/Neutral/Light` | `text-zen-body_sm zen-object-tertiary` |

> Emphasis: Neutral (mặc định) mark chọn = đen; Brand = hồng `#F263CA`.

## Anatomy
`Container` ngang gap 8 → `Check-Wrapper` (pad dọc 2 để mark căn dòng chữ 20) → `Check-Mark` 16×16 → `Content` (Label + Caption tuỳ chọn).

## State
Figma `Checkbox/Mark`: Default · Hover-Mark · Hover-Row · Focus · Disabled × Select No/Yes × Type Default/Indeterminate.
Hover cả hàng (Hover-Row) và hover ô (Hover-Mark) đều hiện halo tròn 32px `Neutral/Flat/Hover`.

## Animation
- Dấu tick **vẽ** bằng `stroke-dashoffset` 14 → 0, `300ms ease-zen-standard`.
- Mark **pop** (scale 0.6 → 1.08 → 1, `ease-zen-smooth`) khi vừa chọn.
- Halo hover nở `scale 0.5 → 1` + fade `300ms ease-zen-smooth`.
- Nền/viền đổi `200ms`. Focus bàn phím: ring 3px `--focus-ring`.

## Do / Don't
- **Do:** dùng cho lựa chọn độc lập, có thể chọn 0..n. Chọn 1 trong nhiều → `Radio`. Bật/tắt có hiệu lực ngay → `Toggle`.
- **Do:** "Chọn tất cả" khi danh sách mới chọn một phần → `indeterminate`.
- **Don't:** dùng checkbox làm nút hành động; đổi màu mark bằng className.
- Nhãn bấm được toàn hàng (component đã bọc `<label>`).

## A11y
`<input type="checkbox">` thật (ẩn opacity 0, phủ lên mark) → Space để tick, Tab di chuyển. `indeterminate` gán qua DOM property.

## @Demo UI Demo
Danh sách sản phẩm trong giỏ với "Chọn tất cả" — chọn một phần sẽ chuyển sang indeterminate. Tick để xem dấu check vẽ + pop.

## @States Biến thể · State & Type
Ma trận Select No/Yes/Indeterminate × Default/Disabled. Rê chuột để xem Hover (halo).

## @Content Biến thể · Nội dung
Có caption, nhãn đậm (Bold=Yes) và `labelPosition="start"` (Figma Check-Side Right — ô tick bên phải — dùng cho danh sách cài đặt full-width).
