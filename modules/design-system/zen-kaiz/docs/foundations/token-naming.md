---
name: Token Naming
order: 1
figma: Token Naming
description: Luật tên token ZEN Kaiz <loại>-<vai trò>[_mức][_trạng thái] có tiền tố zen-, cách đổi sang biến CSS + class Tailwind, và bảng đủ token chia theo nhóm (Nền · Chữ + icon · Viền · Bóng · Kiểu chữ · Bo góc · Khoảng cách · Kích thước · Chuyển động) kèm mô tả vai trò.
keywords: dat ten token naming convention quy uoc css var class bang token background object border shadow vai tro
---
## Cấu trúc tên
`zen-<loại>-<vai trò>[_mức][_trạng thái]` — ví dụ `zen-bg-brand-primary_subtle_hover`. Cùng luật với DS ĐMX; ZEN thêm tiền tố `zen-` để không lẫn 2 bộ.
- Gạch ngang `-` nối **loại** + **vai trò** · gạch dưới `_` nối **mức** + **trạng thái**. Mức / trạng thái mặc định thì không ghi.
- **Loại:** `bg` nền · `object` chữ + icon · `border` viền · `shadow` · `text` kiểu chữ · `radius` · `space` · `size` · `motion`
- **Vai trò:** `layer-1…4` · `brand-primary` · `neutral` · `selected` · `disabled` · `inverse` · `onbrand` · `placeholder` · `error` · `warning` · `success` · `information` · `primary` / `secondary` / `tertiary` · `overlay` · `link` · tên component (`button` · `chip` · `checkbox`…)
- **Mức:** `_subtle` · `_strong` · `_ghost` · `_flat` · `_pale` · `_soft` · `_alt` · `_glass` · **Trạng thái:** `_selected` · `_disabled` · `_focused` · `_hover` · `_pressed`
- **Cỡ:** `xs · sm · md · lg · xl` (thêm `2xl…` khi cần)

## Quy tắc đổi tên token → code
1. Màu: biến `--zen-<bg|object|border>-color-<vai trò…>` → class đúng tên token: `zen-bg-layer-1` · `hover:zen-bg-brand-primary_hover` · `zen-object-primary/50`
2. Số đo theo tiện ích Tailwind: `zen-radius-control_md` → `rounded-zen-control_md` · `zen-shadow-bottom_02` → `shadow-zen-bottom_02` · `zen-text-body_md` → `text-zen-body_md` · `zen-motion-ease_standard` → `ease-zen-standard`
3. Biến không sinh class (khoảng cách, kích thước, thời lượng) → viết tắt biến: `p-(--zen-space-inset_md)` · `h-(--size-zen-button_md)` · `duration-(--transition-duration-zen-fast)`
4. Tiện ích khác chỉ đọc `--color-*` → viết tắt có kiểu: `ring-(color:--zen-border-color-focus)` · `fill-(color:--zen-object-color-primary)`
5. Primitive: `--zen-<họ>-<mức>` (`bg-(color:--zen-blue-500)`) — component KHÔNG dùng thẳng

## Quy tắc dùng
- Luôn chọn token **ngữ nghĩa** gần nhất với mục đích; không chọn theo "màu trông giống".
- Không có token phù hợp → hỏi / ghi chú `DỰNG`, KHÔNG gõ hex.
- KHÔNG dùng class ĐMX (`bg-layer-2`, `object-primary`) trong ZEN và ngược lại — máy kiểm `ds-tiers-check` chặn.
- Đè class ZEN bằng class có sẵn (`shadow-none`, `rounded-none`) phải thêm `!` — class `zen-*` luôn xếp sau.

## Animation
Rê/Tab qua từng phần của tên mẫu để xem giải thích (slide-up).

## @Structure Cấu trúc tên
Rê chuột vào từng phần của tên token.

## @Catalog Bảng token
Đủ token semantic chia theo nhóm của luật, mỗi dòng có mô tả vai trò. Lọc theo tên hoặc mô tả, bấm chip để copy.

## @Mapping Đổi từ tên Figma
Tên Figma cũ → biến CSS → class. Bấm chip để copy.
