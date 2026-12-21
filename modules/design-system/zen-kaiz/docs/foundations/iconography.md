---
name: Iconography
order: 10
figma: Iconography
description: 1.585 icon gốc ZEN Kaiz (923 line · 653 solid), khung 20×20, stroke 2 đã outline — có ô tìm và copy code.
keywords: icon bieu tuong svg glyph line solid
---
## Import
```tsx
import { Icon } from '@zen/foundation/icon/Icon';
import { IconShoppingCartLine } from '@zen/foundation/icon/icons';

<Icon glyph={IconShoppingCartLine} size={20} className="zen-object-primary" />
<Icon glyph={IconHeartSolid} label="Đã yêu thích" />   // có label → role="img" cho screen reader
```

## Naming
Figma `icon-{tên}-{line|solid}` → export `Icon{TênPascal}{Line|Solid}`. Ví dụ `icon-chevron-down-line` → `IconChevronDownLine`.
Biến thể kích thước riêng: `icon-chevron-left-line-small` → `IconChevronLeftLineSmall`.

## Guideline (từ trang Iconography Figma)
- Dùng đúng tỉ lệ gốc, không méo: Height : Width = 1 : 1, Rotation = 0.
- Kích thước **tối thiểu 12px, tối đa 56px**.
- Độ dày nét và weight khớp với chữ đi kèm: 16 cho chữ 12–14 · 20 cho chữ 14–16 · 24 cho chữ ≥ 16.
- Vẽ icon mới: keyline 24×24, stroke 2, outline stroke, merge 1 vector tên "Vector", đặt tên `icon-iconname`.
- `line` cho trạng thái thường · `solid` cho trạng thái chọn/active (tab bar, yêu thích).
- KHÔNG dùng emoji / ký tự Unicode làm icon.

## Animation
Icon trong component phản hồi theo cha: Icon Button `scale 1.1` hover · chevron xoay 180° khi mở · check `pop` khi chọn. Gallery: hover phóng to `ease-zen-smooth`, copy → đổi sang dấu check có pop.

## @Gallery Thư viện icon
Tìm theo tên tiếng Anh (cart, heart, user, arrow…). Bấm để copy code.

## @Sizes Kích thước
Thang khuyến nghị 12 → 56.

## @Usage Dùng kèm chữ
Màu icon = `currentColor`.
