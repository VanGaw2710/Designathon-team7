---
ten: Top App Bar
tang: recipe-structure
vai_tro: Thanh đầu màn mobile — tiêu đề, nút Back/Logo bên trái, tối đa 2 hành động bên phải, 3 nền Solid/Glass/Transparent, vạch tiến độ cho onboarding.
muc: chot
slug: top-app-bar
level: Organism
group: Components
order: 70
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: thanh tiêu đề, đầu màn hình, nút quay lại, thanh trên cùng, tiến độ onboarding, top app bar, header, navigation bar, app bar
nguon: ZEN-KAIZ-DS@f2eced4 organisms/TopAppBar · content/components/top-app-bar.md
aid_type: main
aid_summary: Top App Bar: thanh đầu màn hình mobile, dùng để nhận diện màn hiện tại và đặt lối quay lại hoặc các thao tác của màn đó.
aid_usage: Đặt nút Quay lại trong leadingAction ở màn con, dùng logo hoặc Avatar ở màn chính. Giữ tối đa hai nút bên phải và gom các lệnh dư vào Popover Menu. Khi nội dung cần cuộn bên dưới thanh, dùng sticky cùng variant glass.
aid_use_when:
  - "Hiện tên cửa hàng và nút thông báo ở màn chính"
  - "Hiện mã đơn, trạng thái giao hàng và nút Quay lại ở màn chi tiết đơn"
  - "Hiện tên bước và vạch tiến độ trong luồng thiết lập ban đầu"
aid_dont:
  - text: "Điều hướng giữa các màn hình gốc của ứng dụng mobile"
    use: "bottom-navigation"
  - text: "Hiện thông báo toàn trang dính ở mép trên"
    use: "alert-banner"
  - text: "Thanh đầu trang desktop có breadcrumb và nhiều hành động"
    use: "header"
aid_keywords:
  - "thanh đầu màn"
  - "thanh tiêu đề"
  - "nút quay lại"
  - "đầu trang"
  - "top app bar"
  - "mobile header"
  - "app bar"
  - "onboarding"
aid_anatomy:
  - part: "Leading Action"
    desc: "Vùng bên trái cho nút Quay lại, logo hoặc ảnh đại diện, lấy từ leadingAction."
  - part: "Title"
    desc: "Tên màn hình hoặc bước hiện tại, lấy từ title và cắt khi thiếu chỗ."
  - part: "Subtitle"
    desc: "Dòng ngữ cảnh dưới tiêu đề, lấy từ subtitle."
  - part: "Trailing Actions"
    desc: "Vùng bên phải dành cho hành động của màn, lấy từ trailingActions."
  - part: "Children"
    desc: "Slot dưới hàng tiêu đề, có thể đặt Search Bar, Segmented hoặc Tabs."
  - part: "Progress"
    desc: "Vạch ở mép dưới biểu thị mức hoàn thành, lấy từ progress."
---
## Import
```tsx
import { TopAppBar } from '@zen/recipes/structure/top-app-bar/TopAppBar';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
```

## Props API
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `title` | `ReactNode` | — | 1 dòng, tự `truncate` |
| `subtitle` | `ReactNode` | — | Lời chào, ngữ cảnh, số bước |
| `leadingAction` | `ReactNode` | — | `IconButton` Back · `ZenLogo` · `Avatar` |
| `trailingActions` | `ReactNode` | — | Tối đa 2 `IconButton` |
| `variant` | `'solid' \| 'glass' \| 'transparent'` | `'solid'` | Glass khi nội dung cuộn dưới thanh |
| `sticky` | `boolean` | — | `sticky top-0` trong khung cuộn |
| `progress` | `number` 0–100 | — | Vạch 2px sát mép dưới |
| `children` | `ReactNode` | — | Slot dưới tiêu đề: `SearchBar`, `Segmented` |
| `dataId` | `string` | `'top-app-bar'` | Hậu tố `-title` `-leading` `-trailing` `-progress` |

## Token naming
| Phần | Class |
|---|---|
| Nền Solid | `zen-bg-layer-2 border-b zen-border-neutral_pale` |
| Nền Glass | `glass zen-bg-layer-2_glass` (blur `--blur-zen-popover`) |
| Tiêu đề | `text-zen-body_lg font-zen-bold zen-object-primary` |
| Phụ đề | `text-zen-body_sm zen-object-tertiary` |
| Vạch tiến độ | nền `zen-bg-neutral_subtle` · đầy `zen-bg-brand-primary` |
| Cao tối thiểu | `min-h-14` (56) |

## Animation
- Tiêu đề `animate-zen-fade-in` mỗi khi đổi (key = title).
- Vạch tiến độ chạy `--transition-duration-zen-slow` `ease-zen-smooth` (mượt khi sang bước).
- Nền / viền đổi `--transition-duration-zen-base` `ease-zen-standard` khi đổi variant.

## Do / Don't
- **Do:** màn con luôn có Back bên trái; màn chính dùng Logo/Avatar.
- **Do:** nội dung cuộn dưới thanh → `variant="glass"` + `sticky`.
- **Don't:** quá 2 nút bên phải — gom phần còn lại vào `PopoverMenu` "…".
- **Don't:** dùng cho desktop dashboard có sidebar — dùng `Header`.

## @Demo UI Demo
Khung mobile cuộn được: thanh Glass dính đỉnh, nội dung chạy mờ phía sau.

## @Variants Biến thể · Variant
Solid · Glass · Transparent; màn chính (Logo) và màn con (Back).

## @Progress Biến thể · Tiến độ onboarding
Bấm Tiếp tục / Quay lại để xem vạch tiến độ chạy mượt.
