---
ten: Radio Button
tang: foundation
vai_tro: Chọn đúng 1 lựa chọn trong một nhóm loại trừ nhau. Dùng kèm RadioGroup.
muc: chot
slug: radio
level: Atom
order: 21
figma: Radio Button › Radio-Button/Radio-Mark · Radio-Button/Radio-Button
keywords: chọn một, nút tròn, chọn một trong nhiều, phương thức thanh toán, phương thức giao hàng, radio, radio button, radio group
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Radio · content/components/radio.md
aid_type: main
aid_summary: Radio Button: nút chọn tròn trong một nhóm phương án loại trừ nhau, để người dùng chọn đúng một phương án.
aid_usage: Bọc các Radio trong RadioGroup, truyền value và onChange cho nhóm, rồi đặt giá trị mặc định hợp lý. Dùng label cho tên lựa chọn và caption cho thông tin như phí hoặc thời gian giao.
aid_use_when:
  - "Chọn giao tận nơi hoặc nhận tại siêu thị khi đặt hàng"
  - "Chọn một phương thức thanh toán khi thanh toán đơn hàng"
  - "Chọn ngôn ngữ giao diện trong cài đặt"
aid_dont:
  - text: "Chọn một hoặc nhiều mặt hàng trong giỏ theo từng mục độc lập"
    use: "checkbox"
  - text: "Chọn một giá trị từ danh sách dài trong biểu mẫu như tỉnh thành"
    use: "input"
  - text: "Bật hoặc tắt thông báo và áp dụng ngay"
    use: "toggle"
aid_keywords:
  - "nút tròn"
  - "nút chọn tròn"
  - "chọn một"
  - "chọn duy nhất"
  - "ô chọn tròn"
  - "radio"
  - "radio button"
  - "radio group"
  - "single select"
aid_not_props:
  - "Hover"
aid_anatomy:
  - part: "Radio Mark"
    desc: "Vòng tròn hiển thị trạng thái chọn, có thể nằm trước hoặc sau chữ theo prop side."
  - part: "Icon Radio"
    desc: "Chấm giữa vòng tròn xuất hiện khi lựa chọn được đánh dấu."
  - part: "Label"
    desc: "Tên lựa chọn lấy từ label, có thể in đậm qua bold."
  - part: "Caption"
    desc: "Thông tin bổ sung dưới tên lựa chọn, lấy từ caption."
---
## Import
```tsx
import { Radio, RadioGroup } from '@zen/foundation/radio/Radio';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Nền chưa chọn | `Radio-Button/Background/Unselected/{Default,Hover}` | `--zen-bg-color-radio-button[-hover]` |
| Nền đã chọn | `Radio-Button/Background/Seclected/{Default,Hover}` | `--zen-bg-color-radio-button_selected[-hover]` |
| Viền | `Radio-Button/Border/{Default,Hover,Pressed}` | `--zen-border-color-radio-button[-hover/-pressed]` |
| Chấm giữa | `Radio-Button/Icon-Radio/Default` (glyph `icon-circle-small-solid`) | `--zen-object-color-radio-button_radio` |
| Disabled | `Color/Background/Solid-Disabled` · `Fill/Disabled/Neutral/Solid` | `zen-bg-disabled` · `zen-bg-disabled-neutral` |
| Kích thước | `Radio-Button/Size/Medium` (16 / 20) | `--size-zen-radio-button_md` |
| Gap | `Radio-Button/Spacing/Medium/Gap` (8) | `--spacing-zen-radio-button-gap_md` |

## Anatomy
Giống Checkbox nhưng mark tròn (`rounded-zen-pill`) và chấm giữa 1/3 đường kính.

## Animation
- Chấm giữa **pop** `scale 0 → 1` `300ms ease-zen-smooth`; bỏ chọn thu về 0.
- Halo hover 32px nở `ease-zen-smooth`. Nền/viền `200ms`.

## Do / Don't
- **Do:** 2–6 lựa chọn, luôn có 1 mặc định hợp lý (vd phương thức giao hàng phổ biến nhất).
- **Do:** > 6 lựa chọn → `SelectField`. Lựa chọn có giá/mô tả → dùng `caption`.
- **Don't:** radio đơn lẻ (không bỏ chọn được) — dùng Checkbox.

## A11y
`<input type="radio">` thật cùng `name` (RadioGroup tự sinh) → phím mũi tên đổi lựa chọn. Nhóm có `role="radiogroup"` + `aria-label`.

## @Demo UI Demo
Chọn phương thức nhận hàng (giao tận nơi / nhận tại siêu thị / giao nhanh 2h) — kèm caption phí và thời gian.

## @States Biến thể · State
Select No/Yes × Default/Disabled. Hover để xem halo.

## @Layout Biến thể · Bố cục
Ngang (horizontal) cho 2–3 lựa chọn ngắn; `labelPosition="start"` (Figma Radio-Side Right) cho danh sách cài đặt.
