---
name: Breakpoint & Grid
order: 8
figma: Breakpoint & Grids
description: 3 viewport Mobile 390 · Tablet 744 · Desktop 1512 với margin, gutter, padding card/modal theo từng breakpoint.
keywords: breakpoint grid luoi responsive mobile tablet desktop margin gutter
---
## Token (collection `Breakpoint & Grids`)
| Token | Mobile | Tablet | Desktop | CSS var |
|---|---|---|---|---|
| Viewport-Width | 390 | 744 | 1512 | `--zen-space-grid-viewport-width` |
| Margin-Comfortable | 20 | 24 | 24 | `--zen-space-grid-margin_comfortable` |
| Margin-Small | 16 | 20 | 20 | `--zen-space-grid-margin_sm` |
| Gutter | 12 | 16 | 16 | `--zen-space-grid-gutter` |
| Card-padding-medium | 20 | 20 | 24 | `--zen-space-grid-card-padding_md` |
| Card-padding-small | 16 | 16 | 16 | `--zen-space-grid-card-padding_sm` |
| Modal-Padding | 20 | 20 | 24 | `--zen-space-grid-modal-padding` |

CSS var tự đổi theo media query: `< 744` Mobile · `≥ 744` Tablet · `≥ 1280` Desktop.

## Quy tắc
- Khung mobile: `max-w-[390px]`, padding ngang `px-(--zen-space-grid-margin_comfortable)`.
- Lưới cột gợi ý: 4 cột mobile · 8 tablet · 12 desktop, khoảng cột `gap-(--zen-space-grid-gutter)`.
- Tailwind breakpoint mặc định vẫn dùng được (`sm 640 · md 768 · lg 1024 · xl 1280`).

## Animation
Đổi breakpoint: khung co giãn `600ms ease-zen-smooth`, cột fade-in lần lượt.

## @Breakpoints Viewport & lưới
Chọn breakpoint để xem margin/gutter thật (đã scale theo khung).
