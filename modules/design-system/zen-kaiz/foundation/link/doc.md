---
ten: Link
tang: foundation
vai_tro: Liên kết điều hướng — nằm trong câu hoặc đứng riêng, trong / ngoài site (mở tab mới + icon), focus, đã ghé.
muc: nhap
slug: link
level: Atom
group: Components
order: 82
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: liên kết, đường dẫn, xem thêm, mở tab mới, link, hyperlink, anchor, external link
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Link: chữ bấm được để chuyển sang trang hoặc tài liệu khác."
aid_usage: Dùng variant inline khi link nằm trong câu, standalone cho dòng xem thêm đứng riêng. Link ra ngoài site tự mở tab mới và có icon mũi tên chéo. Bấm để thực hiện hành động như lưu hay xoá thì dùng Button.
aid_use_when:
  - "Dẫn tới tài liệu PRD gốc trong đoạn mô tả"
  - "Dòng xem tất cả dưới một danh sách"
  - "Trỏ ra trang Figma hoặc site bên ngoài"
aid_dont:
  - text: "Bấm để lưu, gửi hoặc xoá dữ liệu"
    use: "button"
  - text: "Chỉ đường cấp bậc trang hiện tại"
    use: "breadcrumbs"
aid_keywords:
  - "liên kết"
  - "đường dẫn"
  - "xem thêm"
  - "link"
  - "hyperlink"
aid_anatomy:
  - part: "Text"
    desc: "Chữ của link, gạch chân luôn với inline, chỉ khi hover với standalone."
  - part: "Leading Icon"
    desc: "Icon trước chữ từ icon, chỉ ở standalone."
  - part: "External Icon"
    desc: "Mũi tên chéo tự thêm khi external hoặc href bắt đầu bằng http."
---
## Import
```tsx
import { Link } from '@zen/foundation/link/Link';
```

## Anatomy
`Leading icon` (standalone) → `Text` → `External icon` (+ chữ ẩn "(mở tab mới)").

## Token naming
| Phần | Class |
|---|---|
| Accent | `zen-object-brand-primary` · hover `zen-object-brand-primary_strong` |
| Neutral | `zen-object-primary` · hover `zen-object-secondary` |
| Đã ghé (`showVisited`) | `visited:zen-object-information` |
| Disabled | `zen-object-disabled` |
| Gạch chân | `decoration-current/40` → hover `decoration-2` |

## Animation
Màu + độ dày gạch chân `200ms ease-zen-standard` khi hover.

## Do / Don't
- **Do:** chữ link nói đích đến ("Mở PRD v3"), không "bấm vào đây".
- **Do:** `showVisited` cho danh sách tài liệu đọc dần; tắt ở điều hướng khung.
- **Don't:** dùng Link để chạy hành động → `Button level="flat-accent"`.
- **Don't:** link trong app (Next) cần prefetch → bọc `next/link` ở khung app, ZEN không import Next.

## A11y
External tự thêm `target="_blank"` + `rel="noopener noreferrer"` + chữ ẩn "(mở tab mới)". Disabled bỏ `href`, đặt `aria-disabled`.

## @Demo UI Demo
Đoạn mô tả có link trong câu + dòng "Xem tất cả".

## @Variants Biến thể · Variant × Tone × Size
inline / standalone × accent / neutral × sm / md · external · disabled.
