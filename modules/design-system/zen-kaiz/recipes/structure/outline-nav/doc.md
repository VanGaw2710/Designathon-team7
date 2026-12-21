---
ten: Outline Nav
tang: recipe-structure
vai_tro: Mục lục Trong trang này theo tiêu đề — mục đang đọc sáng, vạch trái trượt theo khi cuộn, mục con thụt vào, bản gập cho chỗ hẹp.
muc: nhap
slug: outline-nav
level: Organism
group: Components
order: 117
figma: Không có trong file FREE — dựng theo token, thay Toc của lớp docs ở Z8 (plan-zen Z6)
status: DỰNG
keywords: mục lục, trong trang này, theo dõi mục đang đọc, nhảy tới mục, outline, table of contents, toc, scroll spy
nguon: plan-zen Z6 lô 3 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Outline Nav: mục lục theo tiêu đề của trang, sáng mục đang đọc và cuộn tới mục khi bấm."
aid_usage: Truyền items gồm id của tiêu đề có thật trong trang, title và level 2 hoặc 3. Đặt variant list ở cột phải trang docs, variant collapsible ở đầu trang khi khung hẹp. Tài liệu cuộn trong một khung riêng thì truyền scrollRoot, có header dính thì đặt offsetTop bằng chiều cao header.
aid_use_when:
  - "Cột phải trang tài liệu PRD dài"
  - "Đầu trang docs khi màn hẹp không có cột phải"
  - "Panel đọc tài liệu cuộn riêng trong Workspace"
aid_dont:
  - text: "Điều hướng giữa các trang khác nhau"
    use: "sidebar-nav"
  - text: "Đường dẫn vị trí của trang trong cây"
    use: "breadcrumbs"
aid_keywords:
  - "mục lục"
  - "trong trang này"
  - "nhảy tới mục"
  - "outline"
  - "table of contents"
  - "scroll spy"
aid_anatomy:
  - part: "Title"
    desc: "Chữ Trong trang này đậm vừa trên danh sách."
  - part: "Track"
    desc: "Đường dọc mảnh bên trái, vạch đậm trượt tới mục đang đọc, cao bằng hàng đó."
  - part: "Link"
    desc: "Mỗi mục là link #id, mục cấp 3 thụt vào, mục đang đọc có aria-current."
  - part: "Toggle"
    desc: "Bản collapsible: nút hiện tên mục đang đọc, bấm mở danh sách trượt xuống."
---
## Import
```tsx
import { OutlineNav, type OutlineItem } from '@zen/recipes/structure/outline-nav/OutlineNav';
```

## Anatomy
`nav` › `Title` · `Track` · `Link` × n. Bản `collapsible`: `Toggle` › danh sách.

## Cách xét mục đang đọc
IntersectionObserver trên các tiêu đề có `id`, vùng xét từ `offsetTop` px dưới mép trên tới 40% khung — tiêu đề cao nhất trong vùng thắng. Tiêu đề dùng `Heading` (`id` + `scroll-mt-20`) hoặc `Section id`.

## Token naming
| Phần | Class |
|---|---|
| Link | `text-zen-body_sm zen-object-tertiary` · đang đọc `font-zen-medium zen-object-primary` |
| Track | `w-px bg-(color:--zen-border-color-neutral_pale)` · vạch `w-0.5 bg-(color:--zen-object-color-primary)` |
| Toggle | `rounded-zen-md border zen-border-neutral_pale` |

## Do / Don't
- **Do:** chỉ 2 cấp (h2, h3) — sâu hơn thì tách trang.
- **Don't:** ghi mục không có tiêu đề thật trong trang.

## @Demo UI Demo
Cuộn tài liệu trong khung → vạch trượt theo; bấm mục cuộn mượt.

## @Collapsible Biến thể · Bản gập
