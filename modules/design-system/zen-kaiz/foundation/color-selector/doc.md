---
ten: Color Selector
tang: foundation
vai_tro: Chọn màu biến thể sản phẩm hoặc màu chủ đề bằng swatch tròn.
muc: chot
slug: color-selector
level: Atom
order: 26
figma: Color Selector › Color-Selector
keywords: chọn màu, màu sắc sản phẩm, biến thể màu, ô màu tròn, màu chủ đề, color selector, color picker, swatch
nguon: ZEN-KAIZ-DS@f2eced4 atoms/ColorSelector · content/components/color-selector.md
aid_type: main
aid_summary: Color Selector: nhóm mẫu màu tròn, dùng để chọn một màu cho biến thể sản phẩm hoặc chủ đề.
aid_usage: Truyền colors và nối value với onChange. Đặt name cho từng mẫu, ưu tiên token CSS cho màu hệ thống và dùng light cho mẫu nền sáng để dấu tick hiện màu tối. Cho dãy mẫu xuống dòng khi có nhiều màu trên mobile.
aid_use_when:
  - "Chọn màu điện thoại trên trang chi tiết sản phẩm"
  - "Chọn màu chủ đề trong phần cài đặt giao diện"
aid_dont:
  - text: "Chọn một thuộc tính như dung lượng máy bằng tên từng lựa chọn"
    use: "radio"
  - text: "Hiện nhãn màu để đọc trạng thái của một đơn hàng"
    use: "badge"
aid_keywords:
  - "chọn màu"
  - "mẫu màu"
  - "màu biến thể"
  - "chấm màu"
  - "ô màu"
  - "color selector"
  - "color swatch"
  - "theme color"
aid_not_props:
  - "Hover"
  - "Focused"
aid_anatomy:
  - part: "Swatch"
    desc: "Mẫu tròn hiển thị màu từ color và có tên đọc được từ name."
  - part: "Ring"
    desc: "Viền quanh mẫu xuất hiện khi rê chuột hoặc khi selected bật."
  - part: "Focus Halo"
    desc: "Quầng ngoài báo mẫu nhận focus bàn phím, hiện bằng biến thể group-focus-visible/sw."
  - part: "Check"
    desc: "Dấu tick hiện khi selected bật. Prop light chuyển dấu tick sang màu tối trên nền sáng."
---
## Import
```tsx
import { ColorSelector, ColorSwatch } from '@zen/foundation/color-selector/ColorSelector';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Swatch | 32×32 tròn, fill = màu cần chọn | `size-8 rounded-zen-pill` + `style={{ background: 'var(--zen-bg-color-support-blue)' }}` |
| Viền swatch | `Color/Border/Neutral/Subtle/Hover` 1px INSIDE | `zen-border-neutral_subtle_hover` |
| Vòng chọn / hover | `Color/Focus/Neutral/Solid` 2px, khung 40 | `border-2 zen-border-focus-neutral` |
| Halo focus | `Color/Background/Neutral/Flat/Hover`, khung 48 | `zen-bg-neutral_flat_hover` |
| Check | `icon-check-line` 16, `Color/Content/On-Colors` | `IconCheckLine` |

## State (Figma)
Select Yes/No × Default · Hover · Focused.

## Animation
- Vòng 40px **nở** `scale 0.75 → 1` `300ms ease-zen-smooth` khi hover / đã chọn.
- Check **pop**. Halo focus nở khi Tab. Nhấn co `0.95`.

## Do / Don't
- **Do:** màu truyền bằng CSS var token (`--color-bg-support-*-solid`); màu sản phẩm thật (không có trong token) mới dùng hex động qua `color`.
- **Do:** luôn có `name` ("Titan tự nhiên") — tooltip native + screen reader.
- **Do:** swatch nền sáng → `light` để check đổi màu tối.
- **Don't:** > 8 màu 1 hàng trên mobile — cho xuống dòng.

## A11y
`role="radiogroup"` + mỗi swatch `role="radio" aria-checked`.

## @Demo UI Demo
Chọn màu iPhone: đổi màu → tên màu đổi theo (fade).

## @States Biến thể · State
Default · Selected · Light swatch. Hover / Tab để xem vòng chọn và halo.
