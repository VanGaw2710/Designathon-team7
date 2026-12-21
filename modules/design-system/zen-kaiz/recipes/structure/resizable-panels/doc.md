---
ten: Resizable Panels
tang: recipe-structure
vai_tro: Chia khung thành nhiều pane ngang hoặc dọc, kéo tay cầm hoặc dùng phím để đổi cỡ, có min / max từng pane và giữ cỡ đã kéo.
muc: nhap
slug: resizable-panels
level: Organism
group: Components
order: 88
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: chia khung, kéo đổi cỡ, tay cầm kéo, pane, panel kéo giãn, resizable, split view, resize handle, splitter
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Resizable Panels: chia một khung thành các pane cạnh nhau, người dùng kéo ranh giới để đổi cỡ từng pane."
aid_usage: Mỗi con là một pane; đặt defaultSizes theo phần trăm và minSizes, maxSizes để pane không bị bóp mất nội dung. Truyền persistKey để lần sau mở lại đúng cỡ đã kéo. Muốn chia hai chiều thì lồng một Resizable Panels dọc vào trong một pane.
aid_use_when:
  - "Danh sách màn, khung xem và inspector cạnh nhau trong Flow viewer"
  - "Trình sửa phía trên và console phía dưới đổi được chiều cao"
  - "So sánh hai phiên bản tài liệu đặt cạnh nhau"
aid_dont:
  - text: "Panel bật tắt cạnh nội dung, không cần kéo đổi cỡ"
    use: "drawer"
  - text: "Vùng nội dung dài cần cuộn trong khung cố định"
    use: "scroll-area"
aid_keywords:
  - "chia khung"
  - "kéo đổi cỡ"
  - "tay cầm kéo"
  - "resizable"
  - "split view"
  - "splitter"
aid_anatomy:
  - part: "Pane"
    desc: "Mỗi con của component, cỡ tính theo phần trăm khung."
  - part: "Handle"
    desc: "Tay cầm giữa hai pane, vạch mảnh sáng màu nhấn khi rê chuột, kéo hoặc focus."
---
## Import
```tsx
import { ResizablePanels } from '@zen/recipes/structure/resizable-panels/ResizablePanels';
```

## Anatomy
`Pane` → `Handle` → `Pane` … — tay cầm i chỉ đổi 2 pane hai bên nó, tổng luôn 100%.

## Token naming
| Phần | Class |
|---|---|
| Vạch tay cầm | `bg-(color:--zen-border-color-neutral_pale)` · rộng 1px, vùng bấm 8px |
| Hover / kéo / focus | `zen-bg-brand-primary`, vạch dày gấp đôi (`--transition-duration-zen-fast` `ease-zen-standard`) |
| Con trỏ | `cursor-col-resize` (ngang) · `cursor-row-resize` (dọc) |

## Do / Don't
- **Do:** luôn đặt `minSizes` cho pane có nội dung tối thiểu (danh sách, inspector).
- **Do:** khung cha có chiều cao cố định (`h-*` hoặc `flex-1 min-h-0`).
- **Don't:** quá 3 pane một chiều — lồng thêm chiều kia.
- **Don't:** dùng để ẩn / hiện panel — dùng `Drawer` docked.

## A11y
Tay cầm `role="separator"` + `aria-orientation` + `aria-valuenow/min/max` (cỡ pane trước, %), `aria-label` "Đổi cỡ <tên>" từ `labels`. Phím: mũi tên ±2% · Shift ±10% · Home / End về min / max · Enter hoặc nhấp đúp về cỡ ban đầu.

## @Demo UI Demo
3 pane ngang kiểu Flow viewer, có min / max, cỡ được giữ khi tải lại.

## @Vertical Biến thể · Dọc
Nội dung trên, console dưới.

## @Nested Biến thể · Lồng
Ngang ngoài, dọc trong pane phải.
