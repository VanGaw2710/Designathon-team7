---
ten: Button
tang: foundation
vai_tro: Nút có chữ cho hành động của màn (thêm vào giỏ, lưu, tiếp tục) — 10 level, 5 size, có loading. Hover / nhấn / focus do CSS tự đổi, không phải prop.
muc: chot
slug: button
level: Atom
group: Components
order: 10
figma: Button › Button/Main · Button/Flat · Button/Icon-Main · Button/Icon-Flat
keywords: nút, nút bấm, nút chính, nút mua, nút thêm vào giỏ, nút lưu, nút tiếp tục, nút xoá, nút đang tải, cta, button, primary button, loading button
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Button · content/components/button.md
aid_type: main
aid_summary: Button: điểm bấm có nhãn chữ hoặc icon, để người dùng khởi chạy một thao tác cụ thể như thêm vào giỏ hoặc xác nhận.
aid_usage: Đặt một nút level primary cho hành động chính trên mỗi màn hình, dùng tertiary hoặc flat cho hành động phụ. Dùng loading trong lúc xử lý để khoá bấm. Nếu nút chỉ có icon, dùng IconButton và truyền label để trình đọc màn hình gọi tên thao tác.
aid_use_when:
  - "Thêm sản phẩm vào giỏ"
  - "Xác nhận hoặc lưu thông tin đã nhập"
  - "Chạy thao tác chia sẻ bằng nút chỉ có icon"
aid_dont:
  - text: "Bật hoặc tắt một cài đặt có hiệu lực ngay"
    use: "toggle"
  - text: "Chọn đúng một phương án trong nhóm lựa chọn loại trừ nhau"
    use: "radio"
aid_keywords:
  - "nút bấm"
  - "nút hành động"
  - "nút chính"
  - "nút xác nhận"
  - "nút có icon"
  - "button"
  - "CTA"
  - "icon button"
  - "loading button"
aid_not_props:
  - "Hover"
  - "Pressed"
  - "Focused"
aid_anatomy:
  - part: "Container"
    desc: "Vùng bấm căn giữa nhãn và icon, lấy mức nhấn từ level và kích cỡ từ size."
  - part: "Leading-Icon"
    desc: "Icon đầu lấy từ leadingIcon, được thay bằng vòng xoay khi loading."
  - part: "Label-Wrapper"
    desc: "Khung hiển thị nhãn hành động từ children."
  - part: "Trailing-Icon"
    desc: "Icon cuối lấy từ trailingIcon, ẩn trong lúc loading."
---
## Import
```tsx
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { IconPlusLine } from '@zen/foundation/icon/icons';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Nền Primary | `Button-Primary/Background/{Default,Hover,Pressed}` | `--zen-bg-color-button-primary[-hover/-pressed]` |
| Chữ Primary | `Button-Primary/Content/Default` | `--zen-object-color-button-primary` |
| Nền Accent | `Button-Accent/Background/*` | `--zen-bg-color-button-accent*` |
| Tertiary | `Button-Tertiary/{Background,Border,Content,Shadow}` | `--c-button-tertiary-*` + `shadow-zen-action` |
| Secondary | `Color/Background/Accent/Subtle/*` + `Color/Content/Accent/Base` | `zen-bg-brand-primary_subtle` · `zen-object-brand-primary` |
| Danger | `Color/Background/Negative/Solid/*` + `Color/Content/On-Colors` | `zen-bg-error` |
| Disabled | `Color/Background/Solid-Disabled` · `Subtle-Disabled` · `Color/Content/Disabled` | `zen-bg-disabled` … |
| Kích thước | `Button/Size/{XLarge…XSmall}` | `--button-{xl,lg,md,sm,xs}-h` |
| Padding / gap | `Button/Spacing/{Size}/{Horizontal-Padding,Gap,Text-Wrapper-Padding}` | `--spacing-zen-button-x_md` · `--spacing-zen-button-gap_md` · `--spacing-zen-button-text-x_md` |
| Bo góc | `Corner-Radius/Action/{Size}` | `rounded-zen-control_md` (Rounded = pill 1000 · Standard = 8) |
| Chữ | Text style `Button-Label/{XL,L,M,S,XS}` | `text-zen-button_md` + `font-zen-semibold` |

> **Emphasis:** `Primary` ↔ `Accent` đảo nhau theo mode `Component Colors (Theme)`. Neutral Emphasis (mặc định): Primary = đen, Accent = hồng. Brand Emphasis: Primary = hồng, Accent = đen.

## Anatomy
`Container` (auto-layout ngang, căn giữa) → `Leading-Icon` (tuỳ chọn) → `Label-Wrapper` (padding ngang = Text-Wrapper-Padding) → `Trailing-Icon` (tuỳ chọn).

## Kích thước (Compact mặc định / Comfortable)
| Size | Cao | Pad ngang | Gap | Chữ | Icon |
|---|---|---|---|---|---|
| xl | 56 / 64 | 16 | 4 | Button-Label/XL 16/24 | 24 |
| lg | 48 / 56 | 16 | 2 / 0 | Button-Label/L 14/20 | 20 |
| md (Base) | 40 / 48 | 12 | 2 / 0 | Button-Label/M 14/20 | 20 |
| sm | 32 / 40 | 8 / 10 | 2 | Button-Label/S 14/20 | 16 |
| xs | 24 / 32 | 4 / 6 | 0 / 2 | Button-Label/XS 12/12 | 16 |

## Animation (bắt buộc giữ)
- Đổi nền/chữ: `200ms` `ease-zen-standard` (utility `pressable`).
- Nhấn: `scale(0.95)` khi `:active`.
- Focus bàn phím: ring 3px `--focus-ring`, cách 3px, offset nở `ease-zen-smooth`.
- Loading: spinner `animate-zen-spin` thay leading icon, nút khoá + `aria-busy`.
- Icon Button: icon `scale(1.1)` khi hover, `0.95` khi nhấn.

## Do / Don't
- **Do:** 1 màn hình chỉ 1 nút `primary`; phụ dùng `tertiary`/`flat`.
- **Do:** Hành động xoá/huỷ không hoàn tác → `danger` (hoặc `danger-subtle` nếu không phải CTA chính).
- **Don't:** tự truyền class màu/bo/cao qua `className` — `className` chỉ cho bố cục (margin, w-full…).
- **Don't:** dùng `<div onClick>` thay Button. Nút chỉ có icon → `IconButton` (bắt buộc `label`).
- Tap target mobile ≥ 40px → dùng `md` trở lên cho CTA mobile, `lg` cho sticky CTA đáy màn hình.

## @Demo UI Demo
Demo tương tác: bấm "Thêm vào giỏ" để thấy trạng thái loading → thành công. Hover / nhấn / Tab để xem animation và focus ring.

## @Levels Biến thể · Level
10 level theo Figma `Level=`: **Primary · Accent · Secondary · Tertiary · Danger · Danger Subtle · Positive · Positive Subtle** (Button/Main) + **Flat · Flat Accent** (Button/Flat).

| Level | Khi nào dùng |
|---|---|
| primary | CTA chính duy nhất trong view |
| accent | CTA nhấn mạnh thương hiệu (đối xứng với primary theo emphasis) |
| secondary | Hành động phụ có màu nhấn |
| tertiary | Hành động phụ trung tính (viền + shadow nhẹ) |
| danger / danger-subtle | Xoá, huỷ, rời khỏi |
| positive / positive-subtle | Xác nhận, duyệt |
| flat / flat-accent | Hành động nhẹ, inline, trong toolbar |

## @Sizes Biến thể · Size
5 size `xl · lg · md · sm · xs`. Mặc định `md` (Medium Base). Mọi size lấy từ token Component Size → đổi Density là cả hệ đổi theo.

## @States Biến thể · State
State Figma: **Default · Hover · Pressed · Focused · Disabled** (+ Loading bổ sung). Hover/Pressed/Focused là state tương tác thật — rê chuột, nhấn giữ, hoặc Tab để thấy.

## @WithIcon Biến thể · Icon
`leadingIcon` / `trailingIcon` nhận glyph từ `@zen/foundation/icon/icons`. Icon tự co theo size (24/20/16).

## @IconOnly Biến thể · Icon Button
`IconButton` = Button/Icon-Main + Icon-Flat. Hình vuông bằng chiều cao size, bo `rounded-action-*`. **`label` bắt buộc** (aria-label + tooltip native).
