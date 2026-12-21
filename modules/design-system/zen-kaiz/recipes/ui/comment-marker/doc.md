---
ten: Comment Marker
tang: recipe-ui
vai_tro: Pin ghi chú trên canvas hoặc ảnh màn hình — mũi pin chỉ đúng điểm, số hoặc avatar, trạng thái mở, đã xử lý, đang viết, đang chọn, cụm và chưa đọc.
muc: nhap
slug: comment-marker
level: Molecule
group: Components
order: 120
figma: Không có trong file FREE — dựng theo token, ghép Avatar (plan-zen Z6)
status: DỰNG
keywords: pin ghi chú, đánh dấu bình luận, ghi chú QC trên màn, ghim, comment marker, comment pin, annotation pin, marker
nguon: plan-zen Z6 lô 3 (2026-12-14) — research-zen-gap P1
aid_type: element
aid_summary: "Comment Marker: pin ghi chú đặt lên canvas hoặc ảnh, cho biết chỗ có bình luận và trạng thái."
aid_usage: Đặt trong khung relative, truyền x và y theo phần trăm để mũi pin chỉ đúng điểm. Hiện index khi ghi chú có số thứ tự, author khi muốn thấy người viết, status theo tiến độ xử lý, active cho pin đang mở. Nội dung ghi chú đặt trong Popover hoặc panel bên cạnh.
aid_use_when:
  - "Ghi chú QC trên ảnh màn hình prototype"
  - "Bình luận trên canvas Flow viewer"
  - "Pin ghi chú mới khi người dùng đang viết"
aid_dont:
  - text: "Số đếm thông báo trên icon"
    use: "badge"
  - text: "Khung đọc và trả lời ghi chú"
    use: "popover"
aid_keywords:
  - "pin ghi chú"
  - "đánh dấu bình luận"
  - "ghi chú QC"
  - "comment marker"
  - "comment pin"
  - "annotation pin"
aid_anatomy:
  - part: "Pin"
    desc: "Giọt nước 32px bo 3 góc, góc dưới trái nhọn chỉ đúng điểm x, y."
  - part: "Content"
    desc: "Số thứ tự, avatar tác giả hoặc dấu cộng khi đang viết."
  - part: "Resolved Check"
    desc: "Dấu check nền xanh góc dưới phải khi đã xử lý."
  - part: "Count"
    desc: "Badge đếm góc trên phải khi nhiều ghi chú gộp một chỗ."
  - part: "Unread Dot"
    desc: "Chấm đỏ góc trên khi có ghi chú mới chưa đọc."
---
## Import
```tsx
import { CommentMarker } from '@zen/recipes/ui/comment-marker/CommentMarker';
```

## Anatomy
`button` › `Pin` › `Content` · `Resolved Check` · `Count` · `Unread Dot`. Có `x` + `y` → `absolute`, gốc biến đổi góc dưới trái (mũi pin).

## Trạng thái
| status | Pin | Content |
|---|---|---|
| open | `zen-bg-brand-primary zen-object-onbrand` viền trắng | số / avatar |
| resolved | `zen-bg-neutral_subtle` + check xanh | số / avatar |
| draft | viền đứt `zen-border-brand-primary` nền trắng | dấu + |

`active` → phóng 1.15 + vòng 4px `border-active-neutral-subtle`, `aria-pressed`.

## Token naming
| Phần | Class |
|---|---|
| Pin | `size-8 rounded-zen-pill rounded-bl-none border-2 shadow-zen-bottom_02` |
| Count | `zen-bg-neutral text-zen-caption zen-object-inverse_strong` |
| Unread | `size-2.5 zen-bg-error` |

## Do / Don't
- **Do:** nhãn đọc đủ "Ghi chú 3 của Mai, đang mở" (tự ghép) — tự đặt `label` khi cần.
- **Don't:** đặt nội dung ghi chú trong pin.

## @Demo UI Demo
Bấm pin để chọn.

## @States Biến thể · Trạng thái × Nội dung
