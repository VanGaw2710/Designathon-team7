---
ten: Workspace Shell Template
tang: template
vai_tro: Khung 1 tab của workspace — rail tab, side panel, header, vùng canvas bo góc, inspector; khung hẹp rail + panel thành Drawer.
muc: nhap
slug: workspace-shell-template
level: Template
group: Components
order: 123
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: khung workspace, khung tab, rail và side panel, workspace shell, app layout, figma like layout
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Workspace Shell Template: khung một tab workspace có rail, side panel, header, canvas và inspector."
aid_usage: Truyền 4 tab vào tabs, cây trang hoặc danh sách vào panel, nội dung tab làm children. surface canvas đặt nội dung trong khung bo góc lùi khỏi rail; plain cho trang tự dựng nền. Inspector điều khiển bằng inspectorOpen.
aid_use_when:
  - "Dựng một tab mới của khung workspace"
  - "Màn công cụ desktop có rail, panel và canvas"
aid_dont:
  - text: "Trang tài liệu có mục lục"
    use: "docs-template"
  - text: "Xem luồng nhiều màn trên canvas"
    use: "flow-viewer-template"
aid_keywords:
  - "khung workspace"
  - "khung tab"
  - "rail và side panel"
  - "workspace shell"
aid_anatomy:
  - part: "Rail"
    desc: "SidebarNav layout rail — tab, logo, chân rail."
  - part: "Side Panel"
    desc: "Cột cạnh rail: tiêu đề + nội dung cuộn."
  - part: "Header"
    desc: "Tiêu đề, breadcrumb, hành động; khung hẹp thêm nút mở menu."
  - part: "Canvas"
    desc: "Khung bo góc có viền, bóng nhẹ, tự cuộn."
  - part: "Inspector"
    desc: "Drawer phải của AppShell."
---
## Import
```tsx
import { WorkspaceShellTemplate } from '@zen/templates/workspace-shell-template/WorkspaceShellTemplate';
```

## Anatomy
`Rail` · `Side Panel` → [`Header` · `Canvas`] → `Inspector`.

## Token naming
| Phần | Class |
|---|---|
| Side panel | `zen-bg-layer-3 border-r zen-border-neutral_pale w-(--zen-size-sidebar-default-width)` |
| Canvas | `rounded-zen-lg zen-border-neutral_pale zen-bg-layer-1_alt shadow-zen-bottom_01`, lùi `p-2` |

## Do / Don't
- **Do:** `tabs` giữ đúng 4 tab của workspace (D4) — module mới không thêm tab.
- **Do:** Nội dung canvas cần pan / zoom → đặt `CanvasViewport` làm children.
- **Don't:** Tự dựng rail / panel bên ngoài template — mất chế độ gọn.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Rail 4 tab, panel luồng, canvas chấm, inspector — đổi 64rem / 36rem để thấy rail + panel thành Drawer.
