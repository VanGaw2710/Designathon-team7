---
ten: Dot Grid
tang: recipe-structure
vai_tro: Nền chấm kiểu FigJam cho canvas — lưới co giãn và trôi theo camera (zoom, pan), dưới 50% thưa gấp đôi; chỉ vẽ chấm, nền do khung chứa đặt.
muc: nhap
slug: dot-grid
level: Molecule
group: Components
order: 121
figma: Không có trong file FREE — lấy từ nền chấm /flow của workspace (plan-zen Z7)
status: DỰNG
keywords: nền chấm, lưới chấm, canvas, bảng trắng, dot grid, dot background, figjam, whiteboard
nguon: plan-zen Z7 (2026-12-14) — tách từ FlowViewer · FlowOverview
ly_do_tang: Khung nền của canvas, không màu nghiệp vụ, không content, không vai trò preset → Recipe Structure (plan-zen Z7 xếp cùng CanvasViewport)
aid_type: main
aid_summary: "Dot Grid: lớp nền chấm cho canvas, co giãn và trôi theo camera."
aid_usage: Đặt làm con đầu tiên của khung canvas có relative, truyền scale, x, y từ camera để chấm trôi cùng nội dung. Màu nền đặt ở khung chứa; color chỉ đổi màu chấm. Cần cả pan và zoom thì dùng Canvas Viewport, đã có sẵn Dot Grid bên trong.
aid_use_when:
  - "Nền canvas tự dựng camera riêng (Flow viewer)"
  - "Khung minh hoạ cần nền chấm tĩnh"
aid_dont:
  - text: "Canvas cần pan, zoom và cụm nút zoom"
    use: "canvas-viewport"
  - text: "Lưới bố cục nhiều cột"
    use: "layout-grid"
aid_keywords:
  - "nền chấm"
  - "lưới chấm"
  - "dot grid"
  - "canvas"
aid_anatomy:
  - part: "Dot Layer"
    desc: "Lớp absolute phủ khung, không bắt chuột, vẽ chấm bán kính 1px bằng radial-gradient."
---
## Import
```tsx
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
```

## Anatomy
Khung canvas (`relative`, đặt màu nền) → `DotGrid` (con đầu, `absolute inset-0`) → nội dung.

## Cỡ lưới
`dotGridSize(gap, scale)` = `gap × scale`, nhân đôi khi `scale < 0.5` (zoom xa không thành mảng xám). Chấm luôn 1px ở mọi mức zoom.

## Token naming
| Phần | Giá trị |
|---|---|
| Chấm | `color` — mặc định `var(--zen-border-color-neutral_subtle)`; workspace truyền `var(--ws-canvas-dot)` |
| Nền | của khung chứa (`zen-bg-layer-1` · `bg-ws-canvas`) |

## Do / Don't
- **Do:** truyền `x` / `y` = dịch camera để chấm trôi cùng nội dung.
- **Do:** đặt trước nội dung trong khung — các lớp sau vẽ đè lên.
- **Don't:** đặt màu nền qua DotGrid — nó chỉ vẽ chấm.
- **Don't:** tự viết `radial-gradient` cho canvas mới — dùng DotGrid để mọi canvas cùng mật độ.

## A11y
`aria-hidden`, `pointer-events-none` — thuần trang trí.

## @Demo UI Demo
Kéo tỉ lệ 10–200% — dưới 50% lưới thưa gấp đôi.

## @Gaps Biến thể · gap
gap 16 · 24 (mặc định) · 32.
