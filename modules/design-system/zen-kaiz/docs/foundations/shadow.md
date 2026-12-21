---
name: Shadow & Effect
order: 6
figma: Effect & Shadow
description: 4 cấp shadow Bottom/Top, shadow cho Action/Input/Container/Popover và background blur kính — tự đổi độ đậm ở dark mode.
keywords: bong do shadow elevation blur glass effect
---
## Token
| Effect style Figma | Class | Dùng cho |
|---|---|---|
| `Shadow/Bottom/Level-1` | `shadow-zen-bottom_01` | Card nổi nhẹ, segmented thumb |
| `Shadow/Bottom/Level-2` | `shadow-zen-bottom_02` | Card hover, dropdown nhỏ |
| `Shadow/Bottom/Level-3` | `shadow-zen-bottom_03` | Menu, popover lớn |
| `Shadow/Bottom/Level-4` | `shadow-zen-bottom_04` | Modal, command palette |
| `Shadow/Top/Level-1…4` | `shadow-top-{1..4}` | Bottom bar, sticky CTA, bottom sheet |
| `Shadow/Action/Basic` | `shadow-zen-action` | Button tertiary (0 1 1 alpha 4%) |
| `Effect/Input` | `shadow-zen-input` | Input (inner shadow viền mảnh) |
| `Effect/Container` | `shadow-zen-container` | Khung nội dung |
| `Effect/Popover` | `shadow-zen-popover` + `glass` | Popover, menu kính |
| `Card/Overlay` | `shadow-zen-card-overlay` + `glass` | Card trên ảnh |
| `Shadow/Neo-Brutalism` | `shadow-zen-neo` | Phong cách neo-brutal (4 4 0 #0D0D0D) |

## Quy tắc
- Màu bóng là token `Color/Shadow/Neutral/{Light 4%, Base 8%, Strong 12%, Strongest 16%}` → dark mode tự đậm hơn (16/24/36/44%).
- Background blur Figma `r` → CSS `blur(r/2)`: `--blur-zen-popover 20px` · `--blur-zen-overlay 50px` · `--blur-zen-background 40px`. Utility `glass` = blur popover.
- Càng cao càng xa người dùng thao tác: nền 0 · card 1 · hover 2 · menu 3 · modal 4.

## Animation
Hover card: nâng `-translate-y-2` 450ms ease-zen-smooth + tăng 1 cấp shadow (transition `box-shadow`).

## @Elevation Bottom · 4 cấp
Rê chuột để thấy card nâng lên.

## @Top Top · 4 cấp
Bóng hướng lên — cho thanh đáy màn hình, sticky CTA, bottom sheet.

## @Effects Effect · Kính & control
Đặt trên ảnh để thấy hiệu ứng kính (backdrop blur).
