---
ten: App Shell
tang: recipe-structure
vai_tro: Khung trang có slot rail · header · main · inspector — rộng thì rail cố định và inspector docked, khung hẹp thì rail thành Drawer trái và inspector thành Drawer phủ; có link bỏ qua tới main.
muc: nhap
slug: app-shell
level: Organism
group: Components
order: 93
figma: Không có trong file FREE — dựng theo token, theo khung workspace (plan-zen Z4)
status: DỰNG
keywords: khung trang, khung ứng dụng, bố cục trang, rail và inspector, app shell, layout, page layout, ui shell
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "App Shell: khung bao cả trang ứng dụng desktop, xếp sẵn chỗ cho điều hướng, đầu trang, nội dung chính và inspector."
aid_usage: Truyền Sidebar Nav vào sidebar, Header vào header dạng hàm để biết khi nào compact và đặt nút mở menu gọi openNav. Nội dung chính là children, tự cuộn trong main; inspector điều khiển bằng inspectorOpen. Đặt chiều cao qua className, h-dvh khi App Shell là cả trang.
aid_use_when:
  - "Khung workspace bốn tab có inspector bên phải"
  - "Trang quản trị có thanh bên, đầu trang và vùng nội dung cuộn"
  - "Màn danh sách và chi tiết cần co về một cột trên khổ hẹp"
aid_dont:
  - text: "Màn mobile một cột có thanh dưới"
    use: "bottom-navigation"
  - text: "Chia vùng nội dung cho người dùng kéo đổi cỡ"
    use: "resizable-panels"
aid_keywords:
  - "khung trang"
  - "bố cục trang"
  - "khung ứng dụng"
  - "app shell"
  - "page layout"
  - "ui shell"
aid_anatomy:
  - part: "Skip Link"
    desc: "Link bỏ qua tới nội dung chính, chỉ hiện khi focus bằng Tab."
  - part: "Sidebar"
    desc: "Slot điều hướng bên trái; khung hẹp thành Drawer trái."
  - part: "Header"
    desc: "Slot đầu vùng chính, nhận compact và openNav."
  - part: "Main"
    desc: "Nội dung chính, tự cuộn, nhận focus từ Skip Link."
  - part: "Inspector"
    desc: "Slot bên phải; rộng thì docked, hẹp thì Drawer phủ, mobile thành BottomSheet."
---
## Import
```tsx
import { AppShell } from '@zen/recipes/structure/app-shell/AppShell';
```

## Anatomy
`Skip Link` · `Sidebar` → [`Header` · `Main` (cuộn)] → `Inspector`.

## Co giãn
Đo theo bề rộng **khung** (ResizeObserver), mặc định `compactBelow = 1024`.

| | Khung ≥ compactBelow | Khung < compactBelow |
|---|---|---|
| Sidebar | cố định trái | ẩn — `openNav()` mở Drawer trái, chọn mục thì đóng |
| Inspector | Drawer `docked`, đẩy main hẹp lại | Drawer `modal` phủ trong khung · khung < 480px thành BottomSheet |
| `compact` gửi cho slot | `false` | `true` — Header đặt nút menu ở `leading` |

## Token naming
| Phần | Class |
|---|---|
| Nền khung | `zen-bg-layer-1` |
| Skip link | `zen-bg-layer-3 shadow-zen-popover rounded-zen-md text-zen-body_md font-zen-medium` |
| Rail · Header · Inspector | theo SidebarNav · Header · Drawer |

## Do / Don't
- **Do:** `header` dạng hàm `({ compact, openNav }) => …` để có nút mở menu khi gọn.
- **Do:** cả trang → `className="h-dvh"`; nội dung tự cuộn trong `main`, không cuộn `body`.
- **Don't:** đặt Header bên ngoài App Shell — mất chế độ gọn và skip link.
- **Don't:** dùng trực tiếp lên Screen — Screen dùng qua Template (luật tầng).

## A11y
Skip link là phần tử Tab đầu tiên, đưa focus vào `<main tabIndex=-1>`. Sidebar giữ `<nav>` của SidebarNav; Drawer điều hướng có `aria-label` "Điều hướng". Inspector theo A11y của Drawer (docked `complementary`, modal giữ focus).

## @Demo UI Demo
Khung workspace thu nhỏ: rail 4 tab, Header, danh sách màn, inspector — đổi bề rộng 64rem · 36rem · 22rem (demo đặt `compactBelow={720}`; khung docs hẹp thì mở preview ở tab mới để thấy bản rộng).
