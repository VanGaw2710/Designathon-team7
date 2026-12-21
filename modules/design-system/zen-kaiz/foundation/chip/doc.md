---
ten: Chip / Pill
tang: foundation
vai_tro: Phần tử nhỏ để lọc, chọn nhanh, phân loại — chọn đơn hoặc nhiều. Có icon, ảnh, số.
muc: chot
slug: chip
level: Atom
order: 24
figma: Chip/Pill › Chip/Normal · Chip/Number-Only · Chip/Advanced
keywords: bộ lọc, lọc nhanh, lọc sản phẩm, chọn nhanh, chọn nhiều danh mục, nhãn chọn được, cuộn ngang, chip, filter chip, choice chip, pill
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Chip · content/components/chip.md
aid_type: main
aid_summary: Chip / Pill: nhãn gọn có thể bấm, dùng để chọn nhanh một hoặc nhiều giá trị lọc.
aid_usage: Đặt nhóm bộ lọc trong hàng cuộn ngang trên mobile và cập nhật selected khi người dùng chọn. Với bộ lọc nhiều lựa chọn, dùng showCheck trên các chip không có icon hoặc ảnh đầu để có dấu nhận biết ngoài màu.
aid_use_when:
  - "Chọn nhiều hãng trên danh sách điện thoại"
  - "Chọn một khoảng giá có sẵn khi lọc sản phẩm"
  - "Hiện các bộ lọc đang áp dụng để người dùng bỏ từng mục"
aid_dont:
  - text: "Thực hiện hành động chính như mua ngay hoặc gửi biểu mẫu"
    use: "button"
  - text: "Gắn nhãn cho từ khoá người dùng đã nhập và cho phép xoá từng từ"
    use: "tag"
aid_keywords:
  - "bộ lọc"
  - "chọn nhanh"
  - "lọc theo hãng"
  - "nút lọc"
  - "nhãn lọc"
  - "chip"
  - "pill"
  - "filter chip"
aid_anatomy:
  - part: "Container"
    desc: "Vùng bấm bao quanh nội dung. Prop selected đánh dấu lựa chọn hiện tại."
  - part: "Leading Icon"
    desc: "Biểu tượng đầu chip nhận từ icon."
  - part: "Leading Photo"
    desc: "Ảnh tròn đầu chip lấy từ đường dẫn photo."
  - part: "Check"
    desc: "Dấu tick xuất hiện khi showCheck và selected cùng bật, đồng thời không có icon hoặc photo."
  - part: "Label"
    desc: "Chữ hoặc số của lựa chọn, truyền qua children."
  - part: "Trailing"
    desc: "Phần cuối hiện dấu mở danh sách hoặc nút bỏ chọn theo trailing. Nút bỏ chọn gọi onRemove."
---
## Import
```tsx
import { Chip } from '@zen/foundation/chip/Chip';
```

## Token naming
| Phần | Token Figma | CSS var |
|---|---|---|
| Primary chưa chọn | `Chip-Primary/Background/Unselected/{Default,Hover}` · `Chip-Primary/Border/*` | `--zen-bg-color-chip-primary*` · `--zen-border-color-chip-primary*` |
| Primary đã chọn | `Chip-Primary/Background/Seclected/*` · `Chip-Primary/Content/Selected` | `--zen-bg-color-chip-primary_selected*` · `--zen-object-color-chip-primary_selected` |
| Secondary đã chọn | `Chip-Secondary/Background/Seclected/*` · `Chip-Secondary/Border/Selected` · `Content/Selected` | `--c-chip-secondary-*-selected` |
| Cao | `Chip/Size/{Medium,Small,XSmall}` 40/32/28 (Compact) | `--chip-{md,sm,xs}-h` |
| Padding | `Chip/Spacing/{Size}/Horizontal-Padding` 16/12/8 · `Customized-Padding` (cạnh có icon) 10/8/6 · `Minimum-Padding` (cạnh có ảnh) 4 | `--spacing-zen-chip-x_md` · `--spacing-zen-chip-x-custom_md` · `--spacing-zen-chip-x-min_md` |
| Gap | `Chip/Spacing/{Size}/Gap` 8/4/4 | `--spacing-zen-chip-gap_md` |
| Bo | Action radius (pill) | `rounded-action-{md,sm,xs}` |
| Chữ | Semi Bold, ls -2% | `text-zen-button_md font-zen-semibold` |

## Level
- **Primary**: chọn = nền đặc (đen/hồng theo emphasis) — filter chính, ít lựa chọn.
- **Secondary**: chọn = nền trắng + viền đặc — nhiều chip cạnh nhau, nhẹ thị giác hơn.

## Animation
- Nền/viền `200ms`, nhấn co `0.95`.
- Vừa chọn: nội dung **pop** (`ease-zen-smooth`), dấu check xuất hiện (`showCheck`).
- Nút xoá xoay 90° khi hover; chevron dropdown nhích xuống.

## Do / Don't
- **Do:** nhóm chip filter cuộn ngang trên mobile (`overflow-x-auto no-scrollbar`).
- **Do:** chip lọc nhiều lựa chọn → `showCheck` để không chỉ dựa vào màu.
- **Don't:** dùng chip làm CTA — dùng Button. Không trộn Primary và Secondary trong 1 nhóm.

## A11y
`<button aria-pressed>` → screen reader đọc "đã nhấn/chưa nhấn". Nút xoá có `aria-label`.

## @Demo UI Demo
Bộ lọc điện thoại: hãng (chọn nhiều, có check), mức giá (chọn 1), chip đang áp dụng có nút xoá.

## @Levels Biến thể · Level & Select
Primary / Secondary × chưa chọn / đã chọn.

## @Themes Biến thể · Theme
Text-Only · Leading-Icon · Leading-Photo · Number-Only · Trailing dropdown.

## @Sizes Biến thể · Size
md 40 · sm 32 · xs 28.
