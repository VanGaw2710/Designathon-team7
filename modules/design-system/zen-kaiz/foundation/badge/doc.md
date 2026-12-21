---
ten: Badge
tang: foundation
vai_tro: Nhãn ngắn cho trạng thái, số đếm, phân loại — 3 size, 20 tone màu (`tone`), nền Solid/Subtle (`variant`).
muc: chot
slug: badge
level: Atom
group: Components
order: 20
figma: Badge › Badge
keywords: nhãn trạng thái, số đếm, số thông báo chưa đọc, chấm đỏ, nhãn mới, nhãn giảm giá, badge, count, status pill, label
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Badge · content/components/badge.md
aid_type: main
aid_summary: Badge: nhãn ngắn đặt cạnh đối tượng hoặc trên icon, để đọc nhanh trạng thái, phân loại hoặc số đếm.
aid_usage: Giữ nhãn trong một hoặc hai từ và ghi 99+ nếu số đếm vượt 99. Dùng tone phù hợp với ý nghĩa trạng thái. Nếu gắn số đếm lên nút chỉ có icon, đưa cả số đếm vào nhãn hỗ trợ đọc màn hình của nút cha.
aid_use_when:
  - "Hiện số thông báo chưa đọc trên icon chuông"
  - "Đánh dấu đơn hàng Đã giao trong danh sách"
  - "Gắn nhãn Giao 2h để phân loại dịch vụ giao hàng"
aid_dont:
  - text: "Bấm để chọn nhanh một tiêu chí lọc sản phẩm"
    use: "chip"
  - text: "Hiện và xoá từng từ khoá người dùng đã nhập"
    use: "tag"
aid_keywords:
  - "nhãn trạng thái"
  - "số đếm"
  - "chấm báo"
  - "chưa đọc"
  - "nhãn nhỏ"
  - "badge"
  - "status label"
  - "notification count"
aid_anatomy:
  - part: "Container"
    desc: "Khung bo tròn theo class rounded-zen-pill, màu lấy từ tone và variant."
  - part: "Leading"
    desc: "Dấu hiệu ở đầu nhãn, dùng icon nếu được truyền hoặc chấm tròn khi bật dot."
  - part: "Text-Wrapper"
    desc: "Khung chữ hoặc số lấy từ children."
  - part: "Remove"
    desc: "Nút xoá nhãn hiện khi có onRemove, gọi hàm sau hiệu ứng thu nhỏ."
---
## Import
```tsx
import { Badge } from '@zen/foundation/badge/Badge';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền Solid màu | `Color/Background/Support/{Hue}/Solid` | `bg-bg-support-{hue}-solid` |
| Chữ trên Solid | `Color/Content/On-Colors` (Yellow: `On-Brights`) | `zen-object-oncolor` |
| Nền Subtle màu | `Color/Background/Support/{Hue}/Subtle` | `bg-bg-support-{hue}-subtle` |
| Chữ trên Subtle | `Color/Content/Support/{Hue}/Strongest` | `text-content-support-{hue}-strongest` |
| Accent | `Color/Background/Accent/{Solid,Subtle}` | `zen-bg-brand-primary` · `zen-bg-brand-primary_subtle` |
| Inverse / On-Color | `Background/Inverse/Solid` · `Background/White-Solid` | `zen-bg-inverse` · `zen-bg-white` |
| Kích thước | `Badge/Size/{XSmall,Small,Medium}` | `--badge-{xs,sm,md}-h` |
| Padding / gap | `Badge/Spacing/{Size}/{Horizontal-Padding,Gap,Text-Wrapper-Padding}` | `--spacing-zen-badge-x_sm` … |
| Chữ | `Typography/Font-Size/Badge-Label-{S,M}` | `text-zen-badge_sm` · `text-zen-badge_md` · `font-zen-medium` |

Map màu dùng chung ở `src/lib/tones.ts` (`TONE_SOLID`, `TONE_SUBTLE`) — Badge, Avatar, Dock Icon cùng một bảng.

## Anatomy
`Container` (bo full) → `Leading` (chấm `icon-circle-small-solid` hoặc icon) → `Text-Wrapper` → `Remove` (`icon-x-circle-solid`, tuỳ chọn).

## Kích thước (Compact)
| Size | Cao | Pad ngang | Gap | Chữ | Icon |
|---|---|---|---|---|---|
| xs | 16 | 2 | 2 | Body/Small 12/16 | 12 |
| sm | 20 | 6 | 0 | Badge-Label/S | 12 |
| md | 28 | 8 | 4 | Badge-Label/M | 16 |

## Animation
- Xuất hiện: `animate-zen-pop` (scale 0.6 → 1.08 → 1, ease-zen-smooth).
- Đổi nội dung (số đếm): chữ remount theo `key` → `animate-zen-fade-in`.
- Xoá: nút Remove phóng 1.25 khi hover; bấm → `animate-zen-scale-out` rồi mới gọi `onRemove`.

## Do / Don't
- **Do:** tối đa 1–2 từ; số > 99 viết `99+`.
- **Do:** trạng thái dùng màu ngữ nghĩa: xanh (thành công), cam/vàng (chờ), đỏ (lỗi/huỷ).
- **Don't:** dùng Badge làm nút bấm — cần chọn/lọc dùng Chip, cần gắn nhãn có tương tác dùng Tag.
- **Don't:** đặt chữ dài có dấu chồng trong size `xs` (10–12px dễ cắt dấu).

## A11y
Badge số đếm trên icon: thêm `aria-label` cho nút cha (vd "Thông báo, 3 chưa đọc"). Nút xoá có sẵn `aria-label="Xoá nhãn"`.

## @Demo UI Demo
Bấm "Thêm thông báo" — badge số pop khi đổi giá trị. Bấm dấu x trên tag để thấy hiệu ứng thu nhỏ khi xoá.

## @Themes Biến thể · Tone × Variant
16 tone màu × `variant` Solid/Subtle + 3 tone đặc biệt Inverse / On-Color (dùng trên nền đậm). Hue `green` = ramp Grass, `red` = Tomato trong Figma.

## @Sizes Biến thể · Size
`xs` (16) cho số đếm đè lên icon · `sm` (20) mặc định trong bảng/list · `md` (28) cho bộ lọc đã chọn, header.

## @WithIcon Biến thể · Leading / Remove
`dot` = chấm tròn trạng thái · `icon` = glyph tuỳ chọn · `onRemove` = hiện nút xoá.
