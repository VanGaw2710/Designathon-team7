---
ten: Carousel
tang: recipe-structure
vai_tro: Dãy slide cuộn ngang bằng scroll-snap — vuốt, nút trước sau tự khoá ở 2 đầu, chấm vị trí, phím mũi tên, 1 hoặc nhiều slide mỗi khung.
muc: nhap
slug: carousel
level: Organism
group: Components
order: 119
figma: Không có trong file FREE — dựng theo token (plan-zen Z6)
status: DỰNG
keywords: trình chiếu ảnh, lướt ngang, ảnh màn hình, slide, carousel, slider ảnh, gallery, scroll snap
nguon: plan-zen Z6 lô 3 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Carousel: dãy slide lướt ngang có nút trước sau, chấm vị trí và phím mũi tên."
aid_usage: Mỗi con là một slide, truyền label mô tả cả dãy cho trình đọc màn hình. Để slideWidth full cho ảnh lớn từng tấm, đặt độ dài như 16rem để thấy nhiều thẻ và mép thẻ sau. Chọn controls header khi có tiêu đề, overlay khi slide là ảnh.
aid_use_when:
  - "Xem lần lượt ảnh màn hình của một luồng"
  - "Hàng thẻ luồng gần đây lướt ngang"
  - "Ảnh minh hoạ trong tài liệu research"
aid_dont:
  - text: "Cần thấy mọi mục cùng lúc để so sánh"
    use: "layout-grid"
  - text: "Chuyển nội dung theo nhãn"
    use: "tabs"
aid_keywords:
  - "lướt ngang"
  - "ảnh màn hình"
  - "trình chiếu ảnh"
  - "carousel"
  - "gallery"
  - "scroll snap"
aid_anatomy:
  - part: "Track"
    desc: "Khung cuộn ngang scroll-snap, ẩn thanh cuộn, focus được để dùng phím."
  - part: "Slide"
    desc: "Mỗi con, rộng bằng khung hoặc theo slideWidth, đọc là slide 2 trên 6."
  - part: "Controls"
    desc: "Nút trước sau nổi 2 mép hiện khi rê chuột, hoặc đặt góc phải cạnh tiêu đề; tự khoá ở 2 đầu."
  - part: "Dots"
    desc: "Chấm vị trí bấm được, chấm hiện tại dài ra."
---
## Import
```tsx
import { Carousel } from '@zen/recipes/structure/carousel/Carousel';
```

## Anatomy
`section` (`aria-roledescription="carousel"`) › `Track` › `Slide` × n · `Controls` · `Dots` · vùng `aria-live` đọc "Slide 2 / 6".

## Hành vi
- Cuộn / vuốt / trackpad do trình duyệt (`snap-x snap-mandatory`) — không tự viết kéo
- full: trước / sau = 1 slide · nhiều slide: = 90% khung
- Không auto-play (khó đọc, khó a11y)
- `prefers-reduced-motion` → nhảy thẳng, không cuộn mượt

## Token naming
| Phần | Class |
|---|---|
| Nút overlay · header | `IconButton level="secondary"` · `level="tertiary"` size sm |
| Dot | `h-1.5 rounded-zen-pill` · hiện tại `w-5 bg-(color:--zen-object-color-primary)` · khác `w-1.5 zen-bg-neutral_subtle` |

## Do / Don't
- **Do:** nội dung quan trọng nhất ở slide đầu.
- **Don't:** giấu thông tin bắt buộc ở slide sau.

## @Demo UI Demo
1 slide / khung · rê chuột hiện nút · ← → khi focus.

## @Multi Biến thể · Nhiều slide · Nút ở header
