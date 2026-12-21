---
ten: Scroll Area
tang: recipe-structure
vai_tro: Vùng cuộn có tên — dọc / ngang / cả hai, mép mờ báo còn nội dung, giữ vị trí cuộn theo pane, nhận focus để cuộn bằng phím.
muc: nhap
slug: scroll-area
level: Molecule
group: Components
order: 87
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: vùng cuộn, khung cuộn, cuộn ngang, giữ vị trí cuộn, scroll area, scrollable, overflow, scroll container
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Scroll Area: vùng có chiều cao hoặc chiều rộng cố định, cho nội dung dài cuộn bên trong mà không đẩy trang."
aid_usage: Đặt chiều cao qua className (h-80 hoặc flex-1 min-h-0 trong cột flex) và padding qua contentClassName. Truyền persistKey khi pane bị ẩn hiện hoặc đổi tab để người dùng quay lại đúng chỗ. Truyền label để vùng nhận focus và cuộn được bằng bàn phím.
aid_use_when:
  - "Danh sách ghi chú dài trong một panel cạnh nội dung chính"
  - "Hàng chip lọc tràn ngang trên khổ hẹp"
  - "Nhật ký thay đổi mở lại vẫn giữ vị trí đang đọc"
aid_dont:
  - text: "Cả trang dài cuộn bình thường theo trình duyệt"
    use: "app-shell"
  - text: "Chia hai vùng có thể kéo đổi kích thước"
    use: "resizable-panels"
aid_keywords:
  - "vùng cuộn"
  - "khung cuộn"
  - "giữ vị trí cuộn"
  - "scroll area"
  - "scrollable"
  - "overflow"
aid_anatomy:
  - part: "Viewport"
    desc: "Khung cố định kích thước, cuộn theo direction; nhận focus khi có label."
  - part: "Content"
    desc: "Khối nội dung bên trong, padding và gap qua contentClassName."
  - part: "Fade"
    desc: "Mép mờ ở phía còn nội dung bị che, tắt bằng fade={false}."
---
## Import
```tsx
import { ScrollArea } from '@zen/recipes/structure/scroll-area/ScrollArea';
```

## Anatomy
`Viewport` (cỡ cố định, `overflow` theo `direction`) → `Content` · mép `Fade` (mask, chỉ ở phía còn nội dung).

## Token naming
| Phần | Giá trị |
|---|---|
| Độ dài mép mờ | `--zen-dm-24` |
| Thanh cuộn | không tự vẽ — thanh nổi toàn cục của khung (`ScrollbarReveal`) |
| Focus | ring toàn cục `:focus-visible` khi có `label` |

## Giữ vị trí cuộn
`persistKey` lưu `scrollLeft,scrollTop` vào `sessionStorage` (`zen-scroll:<key>`) sau khi ngừng cuộn 120ms, khôi phục trước khi vẽ (không giật). Mỗi pane 1 key riêng.

## Do / Don't
- **Do:** vùng cuộn trong cột flex → `className="flex-1 min-h-0"` (thiếu `min-h-0` thì không cuộn).
- **Do:** pane nào đổi qua lại (tab, Segmented) → `persistKey` riêng.
- **Don't:** tự style scrollbar hay chừa padding cho scrollbar.
- **Don't:** lồng 2 Scroll Area cùng chiều.

## A11y
Có `label` → `role="region"` + `aria-label` + `tabIndex=0`: Tab vào vùng, cuộn bằng phím mũi tên / PageUp / PageDown. `overscroll-contain` để cuộn tới đáy không kéo trang cha.

## @Demo UI Demo
2 pane dọc qua Segmented — vị trí cuộn mỗi pane được giữ khi đổi qua lại.

## @Horizontal Biến thể · Ngang
Hàng chip tràn ngang, mép phải mờ báo còn nội dung.

## @Both Biến thể · Cả hai chiều
Lưới 8 × 8 cuộn dọc + ngang, có và không có mép mờ.
