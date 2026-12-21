---
ten: Canvas Viewport
tang: recipe-structure
vai_tro: Vùng canvas kiểu FigJam — nền chấm, camera pan / zoom bằng chuột, trackpad và phím, cụm zoom nổi, vừa khung theo kích thước nội dung.
muc: nhap
slug: canvas-viewport
level: Organism
group: Components
order: 122
figma: Không có trong file FREE — dựng theo canvas /flow của workspace (plan-zen Z7)
status: DỰNG
keywords: canvas, bảng vẽ, pan zoom, thu phóng, vừa khung, canvas viewport, infinite canvas, whiteboard, figjam
nguon: plan-zen Z7 (2026-12-14) — camera useCanvasView dời từ src/lib/canvas-view (dùng chung với Flow viewer)
aid_type: main
aid_summary: "Canvas Viewport: vùng canvas có nền chấm, kéo và thu phóng nội dung tự do."
aid_usage: Đặt nội dung theo toạ độ canvas làm children, truyền contentSize để Vừa khung đúng và đặt chiều cao qua className. Toolbar nổi đặt trong overlay, nhận view, zoomTo, fit. Cần camera tự điều khiển hơn (iframe, phím riêng) thì dùng hook useCanvasView cùng DotGrid.
aid_use_when:
  - "Xem nhiều màn của một luồng trên bảng chấm"
  - "Sơ đồ, bảng trắng cần kéo và thu phóng"
aid_dont:
  - text: "Chỉ cần nền chấm tĩnh"
    use: "dot-grid"
  - text: "Vùng nội dung cuộn dọc bình thường"
    use: "scroll-area"
aid_keywords:
  - "canvas"
  - "pan zoom"
  - "thu phóng"
  - "infinite canvas"
aid_anatomy:
  - part: "Surface"
    desc: "Vùng nhận cuộn, kéo và phím; focus được, role region."
  - part: "Dot Grid"
    desc: "Nền chấm trôi theo camera."
  - part: "Content"
    desc: "Lớp nội dung được translate và scale theo camera."
  - part: "Overlay"
    desc: "Lớp nổi không bị zoom cho toolbar."
  - part: "Zoom Controls"
    desc: "Thu nhỏ, phần trăm (bấm về 100%), phóng to, vừa khung."
---
## Import
```tsx
import { CanvasViewport } from '@zen/recipes/structure/canvas-viewport/CanvasViewport';
// camera tự dựng: import { useCanvasView } from '@zen/recipes/structure/canvas-viewport/useCanvasView';
```

## Anatomy
`Surface` → [`DotGrid` · `Content` (translate + scale)] · `Overlay` · `Zoom Controls` (dưới-phải).

## Thao tác
| Thao tác | Kết quả |
|---|---|
| Cuộn · vuốt trackpad | pan |
| Ctrl/Cmd + cuộn · pinch | zoom quanh con trỏ (5%–400%) |
| Kéo chuột giữa · chuột phải · Space + chuột trái | pan |
| Phím (focus canvas): `+` `−` · `0` · `Shift+1` · mũi tên | zoom ×1.25 · về 100% · vừa khung · pan 48px |

## Token naming
| Phần | Class |
|---|---|
| Nền | `zen-bg-layer-1` (đè bằng className bố cục nếu khung cần nền khác) |
| Chấm | DotGrid — `--zen-border-color-neutral_subtle` |
| Cụm zoom | `zen-bg-layer-3 zen-border-neutral_pale rounded-zen-pill shadow-zen-bottom_01` · IconButton `flat sm` |

## Do / Don't
- **Do:** truyền `contentSize` — camera mở ở chế độ vừa khung, nút Vừa khung đúng.
- **Do:** toolbar nổi đặt trong `overlay` để không bị zoom theo.
- **Don't:** lồng ScrollArea quanh canvas — cuộn đã là pan.
- **Don't:** đặt nội dung bằng `%` — lớp nội dung dùng toạ độ px canvas.

## A11y
Surface `role="region"` + `aria-roledescription="canvas"` + `aria-label`, focus được bằng Tab để dùng phím. Nút zoom có nhãn + tooltip.

## @Demo UI Demo
4 màn của 1 luồng trên canvas — cuộn để pan, Ctrl/Cmd + cuộn để zoom, bấm vào canvas rồi dùng phím.
