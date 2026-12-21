---
name: Size & Dimension
order: 7
figma: Dimensions Tokens · Component Size
description: Thang kích thước gốc zen-dm-2…240 và 182 token kích thước component theo 2 mode Compact (mặc định) / Comfortable.
keywords: kich thuoc size dimension density compact comfortable chieu cao
---
## 2 tầng
1. **Global Dimensions** `zen-dm-{2…240}` → CSS `--zen-dm-16` … (giá trị thô, KHÔNG dùng trực tiếp trong component).
2. **Component Size** (mode Compact / Comfortable) → `--{component}-{size}-{prop}`:
   - `Button/Size/Medium` → `--size-zen-button_md` (40 / 48)
   - `Button/Spacing/Medium/Horizontal-Padding` → `--spacing-zen-button-x_md` (12 / 12)
   - `Input/Size/Medium` → `--size-zen-input_md` (40 / 48) · `Chip/Size/Small` → `--size-zen-chip_sm` (32 / 40)
   - `Image-Size/{3XSmall…3XLarge}` → `--image-size-*` (avatar, thumbnail)
   - `Element-Size/Popular/*` → `--element-size-popular-*` (icon wrapper, dot)

## Quy ước tên thuộc tính
`h` = chiều cao · `px` = Horizontal-Padding · `py` = Vertical-Padding · `gap` · `text-px` = Text-Wrapper-Padding · `inner-gap` / `outer-gap` (Input).
Size: `2xs xs sm md lg xl 2xl 3xl`.

## Quy tắc
- Component dùng `h-(--size-zen-button_md)` thay vì `h-10` → đổi Density là cả hệ đổi.
- Mobile nên bật **Comfortable** nếu cần tap target lớn (Button md = 48).

## Animation
Cột thang dimension mọc từ đáy 600ms; hover đổi màu.

## @Components Component size
Chọn component để xem toàn bộ token kích thước.

## @Dimensions Global dimensions
33 bậc `zen-dm-*` (cao cột = giá trị ÷ 2).
