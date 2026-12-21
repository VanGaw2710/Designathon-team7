---
ten: Tabs
tang: foundation
vai_tro: Thanh tab chuyển giữa các nhóm nội dung cùng cấp — 2 style (Indicator / Subtle), 2 size, icon + badge.
muc: chot
slug: tabs
level: Molecule
group: Components
order: 30
figma: Tab › Tab-Bar · Primitives/Tab-Item
keywords: thẻ tab, chuyển tab, chuyển nhóm nội dung, chuyên mục, tab, tabs, tab bar
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Tabs · content/components/tabs.md
aid_type: main
aid_summary: Tabs: thanh tiêu đề có dấu chỉ mục đang chọn, dùng để chuyển giữa các nhóm nội dung cùng cấp trên một màn hình.
aid_usage: Đặt thanh tab ngay trên vùng nội dung và dùng value cùng onChange để ứng dụng hiển thị nhóm đang chọn. Giữ nhãn ngắn để dễ quét, trên mobile có thể cuộn ngang nếu các mục tràn.
aid_use_when:
  - "Chuyển giữa Thông số, Đánh giá và Hỏi đáp trên trang sản phẩm"
  - "Xem các nhóm đơn đang giao, đã giao và đã huỷ trong lịch sử đơn hàng"
aid_dont:
  - text: "Đổi giữa chế độ lưới và danh sách cho cùng một tập sản phẩm"
    use: "segmented"
  - text: "Đi giữa các màn hình gốc của ứng dụng mobile"
    use: "bottom-navigation"
aid_keywords:
  - "thanh tab"
  - "chuyển mục"
  - "nhóm nội dung"
  - "thẻ chuyển mục"
  - "tabs"
  - "tab bar"
  - "tab navigation"
aid_anatomy:
  - part: "Tab Bar"
    desc: "Chứa các mục tab và cho cuộn ngang khi thiếu chỗ."
  - part: "Tab Item"
    desc: "Một mục trong items, được chọn khi value của mục trùng với value của thanh."
  - part: "Label"
    desc: "Tên nhóm nội dung, lấy từ label của mục."
  - part: "Icon"
    desc: "Biểu tượng đi cùng nhãn, lấy từ icon của mục."
  - part: "Badge"
    desc: "Hiện số đếm hoặc nội dung ngắn lấy từ badge của mục."
  - part: "Indicator"
    desc: "Đánh dấu tab đang chọn bằng gạch chân hoặc nền trượt theo variant."
---
## Import
```tsx
import { Tabs } from '@zen/foundation/tabs/Tabs';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Chữ default / hover / selected | `Tab/Content/{Default,Hover,Selected}` | `text-(--zen-object-color-tab)` · `-hover` · `-selected` |
| Nền hover | `Tab/Background/Hover` | `bg-(--zen-bg-color-tab_hover)` |
| Nền selected (Subtle) | `Tab/Background/Selected` | `bg-(--zen-bg-color-tab_selected)` |
| Gạch chân (Indicator) | `Tab/Border/Selected` (2px = `Emphasis/Border-Weight/Active`) | `bg-(--zen-border-color-tab_selected)` |
| Cao | `Tab-Item/Size/{Medium,Small}/Height` | `h-(--size-zen-tab-item_md)` |
| Bo item | `Corner-Radius/Base` | `rounded-zen-md` |
| Chữ | Selected `Body/Base/Bold` · Default `Body/Base/Medium` | `text-zen-body_md font-zen-semibold` |

> Emphasis Brand: nền Subtle selected = Accent Subtle, gạch chân = Accent Solid (tự đổi theo `data-emphasis`).

## Kích thước
| Size | Cao (Compact/Comfortable) | Chữ | Icon |
|---|---|---|---|
| md | 40 / 48 | Body Base | 20 |
| sm | 32 / 40 | Body Small | 16 |

## Animation
- Indicator / nền pill trượt sang tab mới: `transform + width` 450ms `ease-zen-smooth`.
- Chữ đổi màu 200ms; icon co 0.9 khi nhấn; panel nội dung `animate-zen-fade-in` khi đổi tab (đặt `key={value}`).

## Do / Don't
- **Do:** 2–6 tab, nhãn 1–2 từ. Tràn ngang trên mobile → cuộn ngang (đã ẩn scrollbar).
- **Don't:** dùng Tabs để điều hướng giữa các trang khác cấp → `Breadcrumbs` / `BottomNavigation`. Chọn 2–3 view ngắn gọn → `Segmented`.

## A11y
`role="tablist"` / `role="tab"` + `aria-selected`, roving tabindex, phím ← → Home End.

## @Demo UI Demo
Tab Indicator có badge, đổi tab để thấy gạch chân trượt và panel fade.

## @Styles Biến thể · Style
`indicator` (gạch chân) và `subtle` (nền pill).

## @Sizes Biến thể · Size & Icon
`md` / `sm`, có icon, có tab disabled.
