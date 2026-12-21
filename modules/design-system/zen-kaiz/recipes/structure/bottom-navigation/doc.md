---
ten: Bottom Navigation
tang: recipe-structure
vai_tro: Thanh điều hướng gốc của app mobile — 3 kiểu (Default / Floating / Floating-Glass), theme Neutral/Accent, chấm thông báo.
muc: chot
slug: bottom-navigation
level: Organism
group: Components
order: 52
figma: Bottom-Navigations (Mobile) › Bottom-Navigation/Mobile/Default · Floating · Floating-Glass
keywords: thanh điều hướng dưới, menu dưới đáy, thanh tab dưới, chuyển màn chính, trang chủ, bottom navigation, tab bar, nav bar
nguon: ZEN-KAIZ-DS@f2eced4 organisms/BottomNavigation · content/components/bottom-navigation.md
aid_type: main
aid_summary: Bottom Navigation: thanh mục ở đáy ứng dụng mobile, để chuyển giữa các khu vực cấp gốc và nhận ra khu vực đang mở.
aid_usage: Đặt dưới vùng nội dung chính và giữ từ 3 đến 5 mục cấp gốc. Truyền value của mục đang mở và cập nhật màn hình qua onChange. Cấp label cho từng mục, dùng icon nét khi chưa chọn và activeIcon dạng đặc khi được chọn.
aid_use_when:
  - "Chuyển giữa Trang chủ, Giỏ hàng, Thông báo và Tài khoản trong app mua sắm"
  - "Báo có thông báo mới ngay trên mục Thông báo"
aid_dont:
  - text: "Chuyển nhóm nội dung trong cùng một màn hình mà vẫn ở nguyên khu vực hiện tại"
    use: "tabs"
  - text: "Xác nhận xoá dữ liệu trước khi thực hiện thao tác không hoàn tác được"
    use: "modal"
aid_keywords:
  - "điều hướng chính"
  - "menu dưới"
  - "thanh đáy"
  - "mục cấp gốc"
  - "bottom navigation"
  - "tab bar"
  - "mobile navigation"
  - "notification dot"
aid_anatomy:
  - part: "Items"
    desc: "Các mục lấy từ items, hiển thị icon, nhãn theo showLabel và chấm báo theo dot của từng mục."
  - part: "Active Indicator"
    desc: "Vạch hoặc nền bo tròn đi theo mục khớp với value."
  - part: "Pill"
    desc: "Khung bo tròn chứa các mục khi dùng variant floating hoặc floating-glass."
  - part: "CTA"
    desc: "Nút hành động tròn đứng riêng bên phải thanh nổi khi có prop cta."
---
## Import
```tsx
import { BottomNavigation } from '@zen/recipes/structure/bottom-navigation/BottomNavigation';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền Default | `Color/Background/Surface/Default` + shadow trên | `zen-bg-layer-2 shadow-zen-top_01` |
| Nền Floating-Glass | `Color/Background/Surface/Glass` + `Effect/Popover` blur | `zen-bg-layer-2_glass glass` |
| Viền pill | `Color/Border/Neutral/Pale/Default` 0.5px | `zen-border-neutral_pale` |
| Shadow pill | `Effect/Container` | `shadow-zen-container` |
| Item chọn (Surface) | `Color/Background/Surface/Default` | `zen-bg-layer-2` |
| Item chọn (Solid) | `Color/Background/Active/{Neutral,Accent}/Solid` | `zen-bg-selected-neutral_strong` |
| Icon chọn | `Color/Content/Neutral/Strongest` · `Accent/Base` | `zen-object-primary` |
| Icon chưa chọn | `Color/Content/Neutral/Light` | `zen-object-tertiary` |
| Chấm noti | `Color/Background/Negative/Solid` + viền `Color/Border/Inverse` 2px | `zen-bg-error ring-(color:--zen-border-color-inverse)` |
| Nhãn | `Label/Small` → Caption (Base 14) | `text-zen-caption` |

## Anatomy
- **Default:** Items (4 × flex-1, cao 56, icon 24) + `System/Bottom-Indicator` (28).
- **Floating:** pill (cao 64, pad 4, radius full) chứa item 56 + nút CTA tròn 64 bên phải (gap 12, lề 16).

## Animation
- Item chọn: vạch (Default) / pill (Floating) trượt `transform + width` 450ms `ease-zen-smooth`.
- Icon đổi sang bản solid + `animate-zen-pop`; nhấn `pressable`; chấm thông báo `animate-zen-ping`.
- CTA xoay 90° khi hover `ease-zen-smooth`.

## Do / Don't
- **Do:** 3–5 mục cấp gốc, icon line khi chưa chọn → solid khi chọn.
- **Don't:** dùng trên desktop; không đặt hành động phá huỷ trong thanh.
- Tap target 56 ≥ 44pt (nguyên tắc Mobile-Native).

## A11y
`role="tablist"`, item `role="tab"` + `aria-selected` + `aria-label`.

## @Demo UI Demo
Khung mobile 390px với Floating-Glass + CTA — bấm từng mục để thấy pill trượt.

## @Default Biến thể · Default
Thanh full width, theme `neutral` và `accent`, có nhãn.

## @Floating Biến thể · Floating
Pill nổi: item chọn `surface` / `solid`, theme `neutral` / `accent`.
