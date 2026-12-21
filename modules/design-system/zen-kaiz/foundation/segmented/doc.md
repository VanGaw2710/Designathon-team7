---
ten: Segmented
tang: foundation
vai_tro: Điều khiển gọn để chuyển giữa các view/danh mục loại trừ nhau trong cùng ngữ cảnh.
muc: chot
slug: segmented
level: Molecule
order: 27
figma: Segmented › Segmented · Primitives/Segmented/Item
keywords: chuyển chế độ xem, chuyển ngày tuần tháng, nút chuyển đổi, nhóm lựa chọn loại trừ, lọc theo thời gian, segmented control, toggle group, switcher
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Segmented · content/components/segmented.md
aid_type: main
aid_summary: Segmented: cụm nút có một mục được chọn, dùng để đổi cách xem cùng một tập dữ liệu ngay tại chỗ.
aid_usage: Đặt cạnh vùng dữ liệu mà nó điều khiển, truyền options và dùng value cùng onChange để cập nhật phần hiển thị. Giữ nhãn ngắn, gần bằng nhau và dùng block nếu cần chia đều chiều ngang trên mobile.
aid_use_when:
  - "Đổi kỳ xem doanh số giữa Ngày, Tuần và Tháng"
  - "Chuyển danh sách sản phẩm giữa dạng lưới và dạng danh sách"
  - "Lọc cùng một danh sách theo Tất cả, Mới hoặc Giảm giá"
aid_dont:
  - text: "Chuyển giữa Thông số, Đánh giá và Hỏi đáp trong trang sản phẩm"
    use: "tabs"
  - text: "Bật nhiều bộ lọc sản phẩm độc lập cùng lúc"
    use: "chip"
aid_keywords:
  - "chuyển chế độ"
  - "đổi cách xem"
  - "nút chia đoạn"
  - "lọc thời gian"
  - "lưới danh sách"
  - "segmented"
  - "segmented control"
  - "view switcher"
aid_anatomy:
  - part: "Container"
    desc: "Bao các lựa chọn, dùng block để giãn cả nhóm theo chiều ngang."
  - part: "Thumb"
    desc: "Nền trượt theo vị trí của mục có value đang chọn."
  - part: "Item"
    desc: "Nút đại diện cho một mục trong options, gọi onChange với giá trị của mục khi bấm."
  - part: "Icon"
    desc: "Biểu tượng bổ sung cho lựa chọn, lấy từ icon của mục."
  - part: "Label"
    desc: "Tên hiển thị của lựa chọn, lấy từ label của mục."
---
## Import
```tsx
import { Segmented } from '@zen/foundation/segmented/Segmented';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Container | `Color/Background/Neutral/Subtle` · pad 4 | `zen-bg-neutral_subtle p-1` |
| Bo container | `Segmented/Container-Corner-Radius-{Medium,Small}` 16 / full | `--zen-radius-segmented-container_md` |
| Bo item | `Segmented/Item-Corner-Radius-{Medium,Small}` 12 / full | `--zen-radius-segmented-item_md` |
| Item chọn Primary | `Segmented-Item-Primary/Background/Seclected` + `Content/Selected` | `--zen-bg-color-segmented-item-primary_selected` · `-fg-selected` |
| Item chọn Secondary | `Segmented-Item-Secondary/Background/Seclected` (Inverse/Solid) + viền Pale 0.5 + shadow | `--zen-bg-color-segmented-item-secondary_selected` |
| Item chưa chọn | `Segmented-Item-*/Background/Unselected/{Default,Hover}` + `Content/Neutral/Light` | `hover:zen-bg-neutral_flat_hover` |
| Cao item | `Segmented/Size/{Medium,Small,XSmall}` 32/24/16 (Compact) | `--segmented-{md,sm}-h` |
| Padding / gap | `Segmented/Spacing/{Size}/*` | `--spacing-zen-segmented-x_md` · `--spacing-zen-segmented-gap_md` |

## Animation
- **Thumb trượt** sang item mới: `translateX + width` `450ms ease-zen-smooth` (đo bằng ResizeObserver — tự cập nhật khi đổi size/density).
- Chữ đổi màu `200ms`, nhấn co `0.95`, hover nền Flat.

## Segmented vs Tab
Segmented: 2–5 lựa chọn ngắn, đổi **cách xem** cùng dữ liệu (Ngày/Tuần/Tháng, Lưới/Danh sách). Tab: chuyển **nội dung** khác nhau.

## Do / Don't
- **Do:** nhãn ngắn 1–2 từ, độ dài tương đương. `block` để chia đều trên mobile.
- **Don't:** > 5 lựa chọn · trộn item có icon và không icon.

## A11y
`role="tablist"` + item `role="tab" aria-selected`.

## @Demo UI Demo
Báo cáo doanh số đổi Ngày / Tuần / Tháng — số liệu đổi theo (DỰNG).

## @Levels Biến thể · Level
Secondary (mặc định — thumb trắng nổi) và Primary (thumb đặc).

## @Sizes Biến thể · Size & Icon
md / sm, có icon, icon-only (cần `aria-label` qua label ẩn), block full-width.
