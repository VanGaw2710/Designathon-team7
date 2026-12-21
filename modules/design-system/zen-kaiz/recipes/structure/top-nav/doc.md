---
ten: Top Nav
tang: recipe-structure
vai_tro: Điều hướng cấp cao nằm ngang — link, mục active có vạch dưới, mục có menu con, thiếu chỗ thì dồn mục cuối vào menu Thêm.
muc: nhap
slug: top-nav
level: Organism
group: Components
order: 116
figma: PRO Top-Nav (khoá) — dựng mới bằng token ZEN, đặt vào slot nav của Header (plan-zen Z6)
status: DỰNG
keywords: điều hướng ngang, thanh menu trên, menu con, mục đang mở, top nav, navigation bar, menubar, horizontal navigation
nguon: plan-zen Z6 lô 3 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Top Nav: thanh điều hướng ngang giữa các khu vực lớn, tự dồn mục thừa vào menu Thêm."
aid_usage: Truyền items gồm id, label, href hoặc children cho mục có menu con, value là id đang mở. Đặt vào slot nav của Header, Header ẩn nav khi khung dưới 42rem. Dùng linkAs để gắn Link của router.
aid_use_when:
  - "Chuyển giữa các khu vực lớn của một ứng dụng trên desktop"
  - "Thanh đầu trang docs có mục DS chia menu con"
  - "Mục của một luồng như Màn, Ghi chú, Lịch sử"
aid_dont:
  - text: "Điều hướng chính dọc bên trái nhiều mục"
    use: "sidebar-nav"
  - text: "Đổi chế độ xem trong cùng một trang"
    use: "tabs"
  - text: "Thanh đầu màn mobile có nút Back"
    use: "top-app-bar"
aid_keywords:
  - "điều hướng ngang"
  - "menu con"
  - "mục đang mở"
  - "top nav"
  - "navigation bar"
  - "menubar"
aid_anatomy:
  - part: "Item"
    desc: "Link hoặc nút cao 32px, active chữ đậm màu Strongest kèm vạch dưới trượt vào."
  - part: "Submenu Trigger"
    desc: "Mục có children kèm mũi tên xuống, mở PopoverMenu các mục con."
  - part: "More"
    desc: "Nút Thêm chứa các mục không đủ chỗ, sáng khi mục active nằm trong đó."
---
## Import
```tsx
import { TopNav, type TopNavItem } from '@zen/recipes/structure/top-nav/TopNav';
```

## Anatomy
`nav` › `Item` · `Submenu Trigger` (PopoverMenu) · `More` (PopoverMenu). Hàng đo ẩn tính bề rộng thật từng mục.

## Tràn
Đo bằng ResizeObserver trên khung chứa (không theo breakpoint): vừa hết thì hiện hết; thiếu thì giữ mục đầu tới khi đủ chỗ cho nút **Thêm**, phần còn lại (mục có con thì trải mục con) vào menu Thêm.

## Trong Header
Đặt vào `nav`: tiêu đề Header theo nội dung (tối đa 2/5), TopNav lấp phần còn lại. Header ẩn nav < 42rem — dưới đó dùng SidebarNav / Drawer.

## Token naming
| Phần | Class |
|---|---|
| Item | `h-8 px-2.5 rounded-zen-sm text-zen-body_md font-zen-medium` · thường `zen-object-tertiary hover:zen-bg-neutral_flat_hover` |
| Active | `zen-object-primary` + vạch `h-0.5 bg-(color:--zen-object-color-primary)` (scale-x) · `aria-current="page"` |

## Do / Don't
- **Do:** ≤ 7 mục cấp cao, nhãn 1–2 từ.
- **Don't:** menu con 2 cấp — dùng SidebarNav.

## @Demo UI Demo
Đổi bề rộng khung → mục cuối dồn vào Thêm.

## @InHeader Biến thể · Trong Header
Bản rộng 56rem — mở tab preview riêng.

## @Standalone Biến thể · Đứng riêng · Disabled
