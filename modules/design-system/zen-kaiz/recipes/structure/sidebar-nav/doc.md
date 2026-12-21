---
ten: Sidebar Nav
tang: recipe-structure
vai_tro: Điều hướng chính dọc cạnh trái khung app — icon + nhãn, mục active, nhóm có tiêu đề, thu gọn thành cột icon (tooltip nhãn) hoặc dạng rail; mobile đặt trong Drawer.
muc: nhap
slug: sidebar-nav
level: Organism
group: Components
order: 91
figma: Không có trong file FREE (PRO Sidebar) — dựng theo token, theo rail khung workspace (plan-zen Z4)
status: DỰNG
keywords: thanh bên, điều hướng bên trái, menu trái, rail, thu gọn thanh bên, sidebar, side nav, navigation rail, left nav
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Sidebar Nav: cột điều hướng chính bên trái, để chuyển giữa các khu vực lớn của ứng dụng desktop."
aid_usage: Truyền sections gồm các mục có icon, iconActive và nhãn ngắn; giữ dưới 8 mục ở nhóm chính. Truyền onCollapsedChange để hiện nút thu gọn, header và footer dạng hàm để đổi logo full sang mark khi thu gọn. Trên mobile đặt Sidebar Nav trong App Shell, nó tự chuyển sang Drawer bên trái.
aid_use_when:
  - "Rail bốn tab Tổng quan, Flow viewer, Design System, Research của khung workspace"
  - "Điều hướng chính của trang quản trị có nhóm Khác ở dưới"
  - "Thanh bên thu gọn thành cột icon để nhường chỗ cho nội dung"
aid_dont:
  - text: "Điều hướng giữa các màn gốc của ứng dụng mobile"
    use: "bottom-navigation"
  - text: "Mục lục nhiều cấp trong một trang tài liệu"
    use: "tree-view"
  - text: "Chuyển giữa vài chế độ xem của cùng một nội dung"
    use: "tabs"
aid_keywords:
  - "thanh bên"
  - "điều hướng bên trái"
  - "thu gọn thanh bên"
  - "sidebar"
  - "side nav"
  - "navigation rail"
aid_anatomy:
  - part: "Header"
    desc: "Slot logo trên cùng, nhận trạng thái thu gọn."
  - part: "Section"
    desc: "Nhóm mục, có tiêu đề nhỏ; khi thu gọn thành đường kẻ."
  - part: "Item"
    desc: "Icon và nhãn; mục active nền Neutral Subtle và đổi sang iconActive."
  - part: "Badge"
    desc: "Số đếm sau nhãn; khi thu gọn hoặc rail thành chấm màu nhấn trên icon."
  - part: "Footer"
    desc: "Slot chân cho avatar, kèm nút Thu gọn khi có onCollapsedChange."
---
## Import
```tsx
import { SidebarNav, type SidebarNavSection } from '@zen/recipes/structure/sidebar-nav/SidebarNav';
```

## Anatomy
`Header` → `Section` [`Label` · `Item` (Icon · Label · Badge)] … → `Footer` (+ nút Thu gọn).

## Layout
| | Bề rộng | Nhãn | Dùng khi |
|---|---|---|---|
| `sidebar` (mặc định) | `w-60` | ngang icon | trang quản trị, nhiều mục |
| `sidebar` + `collapsed` | `w-16` | ẩn — tooltip bên phải | nhường chỗ nội dung |
| `rail` | `w-20` | chữ nhỏ dưới icon, tối đa 2 dòng | ≤ 5 mục, khung công cụ (4 tab workspace) |

## Token naming
| Phần | Class |
|---|---|
| Nền | `zen-bg-layer-3` |
| Mục | `h-10 rounded-zen-md text-zen-body_md font-zen-medium` · `zen-object-secondary` |
| Hover | `hover:zen-bg-neutral_flat_hover` |
| Active | `zen-bg-neutral_subtle zen-object-primary` + `iconActive` |
| Tiêu đề nhóm | `text-zen-body_sm font-zen-medium zen-object-tertiary` |
| Chấm badge | `zen-bg-brand-primary` |

## Animation
Thu gọn / mở rộng: bề rộng `--transition-duration-zen-fast` `ease-zen-standard` (công cụ — không nảy). Nền mục đổi `--transition-duration-zen-fast`. Nhấn `pressable`.

## Do / Don't
- **Do:** nhãn 1–3 từ; luôn có `iconActive` để mục đang chọn rõ cả khi thu gọn.
- **Do:** link của framework (next/link) → `linkAs={Link}` + `href`.
- **Don't:** lồng menu con nhiều cấp — dùng `TreeView` trong panel thứ 2.
- **Don't:** dùng trực tiếp trên mobile — đặt trong `AppShell` (tự thành Drawer trái).

## A11y
`<nav aria-label>`; mục active `aria-current="page"`; thu gọn thì mục có `aria-label` = nhãn + tooltip khi rê / focus. ↑ ↓ / Home / End đi giữa các mục. Nút Thu gọn có `aria-expanded`.

## @Demo UI Demo
Sidebar 2 nhóm, logo đổi full ↔ mark, bấm Thu gọn ở chân.

## @Layouts Biến thể · Layout
Mở rộng · thu gọn · rail — cùng 4 tab workspace.
