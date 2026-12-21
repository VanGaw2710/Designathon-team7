---
name: Aspect Ratio
order: 11
figma: Aspect Ratio
description: 8 tỉ lệ chuẩn cho ảnh/media 1:1 · 5:4 · 4:3 · 7:5 · 3:2 · 5:3 · 16:9 · 2:1, mỗi tỉ lệ có bản Portrait.
keywords: ty le anh aspect ratio image media
---
## Token → class
| Figma `Aspect ratio=` | Landscape | Portrait |
|---|---|---|
| 1:1 | `aspect-[1/1]` | `aspect-[1/1]` |
| 5:4 | `aspect-[5/4]` | `aspect-[4/5]` |
| 4:3 | `aspect-[4/3]` | `aspect-[3/4]` |
| 7:5 | `aspect-[7/5]` | `aspect-[5/7]` |
| 3:2 | `aspect-[3/2]` | `aspect-[2/3]` |
| 5:3 | `aspect-[5/3]` | `aspect-[3/5]` |
| 16:9 | `aspect-[16/9]` | `aspect-[9/16]` |
| 2:1 | `aspect-[2/1]` | `aspect-[1/2]` |

## Quy tắc
- Ảnh sản phẩm / avatar: 1:1. Thumbnail bài viết: 3:2 hoặc 16:9. Banner: 2:1. Story/mobile full: 9:16.
- Luôn `object-cover` + khung `overflow-hidden` bo theo card.
- Ảnh mẫu: `/zen/images/1…11.webp` (fill style `Images/*` trong .fig).

## Animation
Hover ảnh zoom `scale 1.1` 600ms ease-zen-smooth trong khung cố định.

## @Ratios Các tỉ lệ
Đổi Landscape / Portrait.
