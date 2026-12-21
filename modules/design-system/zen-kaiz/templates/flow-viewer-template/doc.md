---
ten: Flow Viewer Template
tang: template
vai_tro: Trang xem 1 luồng — cột màn trái, canvas chấm pan / zoom với toolbar và cụm nút nổi, inspector phải; khung hẹp cột màn thành Drawer.
muc: nhap
slug: flow-viewer-template
level: Template
group: Components
order: 125
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: xem luồng, flow viewer, canvas màn hình, prototype viewer, figjam, storyboard
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Flow Viewer Template: xem các màn của một luồng trên canvas chấm có pan và zoom."
aid_usage: Truyền danh sách màn vào panel, khung màn làm children theo toạ độ canvas và contentSize để vừa khung. toolbar nổi giữa trên (mode, khổ màn), actions nổi trên-phải. Thông tin luồng đặt trong inspector.
aid_use_when:
  - "Xem toàn bộ màn của một luồng"
  - "Bảng storyboard, sơ đồ màn cần kéo và thu phóng"
aid_dont:
  - text: "Canvas đơn lẻ không cột màn"
    use: "canvas-viewport"
  - text: "Khung tab workspace chung"
    use: "workspace-shell-template"
aid_keywords:
  - "xem luồng"
  - "flow viewer"
  - "canvas màn hình"
  - "prototype viewer"
aid_anatomy:
  - part: "Panel"
    desc: "Cột trái: đầu cột + danh sách màn cuộn."
  - part: "Canvas"
    desc: "CanvasViewport: nền chấm, camera, cụm zoom."
  - part: "Toolbar"
    desc: "Lớp nổi giữa trên, không bị zoom."
  - part: "Actions"
    desc: "Cụm nút nổi trên-phải."
  - part: "Inspector"
    desc: "Drawer phải."
---
## Import
```tsx
import { FlowViewerTemplate } from '@zen/templates/flow-viewer-template/FlowViewerTemplate';
```

## Anatomy
`Panel` → `Canvas` (`Toolbar` · `Actions` · `Zoom`) → `Inspector`.

## Token naming
| Phần | Class |
|---|---|
| Panel | `zen-bg-layer-3 border-r w-(--zen-size-sidebar-default-width)` |
| Toolbar · Actions | `zen-bg-layer-3 zen-border-neutral_pale rounded-zen-pill shadow-zen-bottom_01 p-1` |

## Do / Don't
- **Do:** Khung màn đặt `absolute` theo toạ độ px canvas.
- **Do:** `toolbar` dạng hàm khi cần đọc / đổi camera (`view` · `zoomTo` · `fit`).
- **Don't:** Bọc canvas trong ScrollArea — cuộn đã là pan.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Luồng Mua hàng 4 màn: chọn màn ở cột trái hoặc bấm khung, toolbar Xem · Ghi chú · Dev, nút Thông tin luồng mở inspector.
