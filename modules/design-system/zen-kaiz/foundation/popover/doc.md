---
ten: Popover
tang: foundation
vai_tro: Khung nổi neo vào trigger, chứa nội dung tuỳ ý (form nhỏ, bộ lọc, thẻ thông tin) — mở bằng click hoặc hover card, tự lật khi sát mép.
muc: nhap
slug: popover
level: Molecule
group: Components
order: 84
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: khung nổi, hộp nổi, thẻ xem nhanh, bộ lọc nổi, popover, hover card, popup, floating panel
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Popover: khung nổi cạnh một nút, chứa nội dung tương tác nhỏ như bộ lọc, form ngắn hay thẻ thông tin."
aid_usage: Truyền nút mở vào trigger và nội dung vào children; dùng hàm children(close) khi cần tự đóng sau khi lưu. Chọn mode hover cho thẻ thông tin chỉ để đọc. Nội dung dài trên mobile thì dùng BottomSheet.
aid_use_when:
  - "Bộ lọc ngày và trạng thái mở từ nút Lọc"
  - "Sửa nhanh tên một mục mà không rời trang"
  - "Thẻ xem nhanh thông tin người khi rê chuột vào avatar"
aid_dont:
  - text: "Danh sách lệnh cho một mục"
    use: "popover-menu"
  - text: "Gợi ý một dòng cho icon"
    use: "tooltip"
  - text: "Nội dung dài hoặc cần xác nhận quan trọng"
    use: "modal"
aid_keywords:
  - "khung nổi"
  - "thẻ xem nhanh"
  - "bộ lọc nổi"
  - "popover"
  - "hover card"
aid_anatomy:
  - part: "Trigger"
    desc: "Phần tử mở popover, truyền qua trigger."
  - part: "Panel"
    desc: "Khung nổi glass, vị trí theo side và align, tự lật sang phía đối diện khi sát mép."
  - part: "Title"
    desc: "Tiêu đề tuỳ chọn, đặt tên cho dialog."
  - part: "Content"
    desc: "Nội dung tuỳ ý từ children."
---
## Import
```tsx
import { Popover } from '@zen/foundation/popover/Popover';
```

## Anatomy
`Trigger` → `Panel` (`glass` · padding 16 · gap 12) [`Title` · `Content`].

## Token naming
| Phần | Class |
|---|---|
| Nền | `glass zen-bg-layer-4 border zen-border-layer-4 shadow-zen-popover rounded-zen-md` |
| Tiêu đề | `font-zen-semibold zen-object-primary` |

## Vị trí
`side` (top · bottom · left · right) + `align` (start · center · end). Panel `position: fixed` → không bị panel cuộn cắt; đo lại khi cuộn / đổi cỡ; **không đủ chỗ thì lật** sang phía đối diện, rồi kẹp trong viewport (cách mép 8).

## Animation
Mở `animate-zen-scale-in` từ phía trigger (`origin` theo phía thật sau khi lật). Hover card mở sau 300ms, đóng sau 150ms khi rời.

## Do / Don't
- **Do:** form trong popover ≤ 3 trường, có nút Lưu gọi `close()`.
- **Do:** `mode="hover"` chỉ cho nội dung để đọc — không đặt nút trong hover card.
- **Don't:** danh sách lệnh → `PopoverMenu`. Một dòng gợi ý → `Tooltip`.
- **Don't:** lồng popover trong popover.

## A11y
Click: `role="dialog"` (có `title` thì `aria-labelledby`), mở xong focus phần tử tương tác đầu tiên, `Esc` / click ngoài đóng và **trả focus về trigger**. Hover: `role="tooltip"`, cũng mở khi trigger được focus bằng bàn phím.

## @Demo UI Demo
Nút "Lọc" mở bộ lọc trạng thái + ngày — Áp dụng thì đóng và hiện kết quả.

## @Placement Biến thể · Side × Align
4 phía × start / center / end.

## @HoverCard Biến thể · Hover card
Rê chuột vào tên người để xem thẻ thông tin.

## @Edge Biến thể · Sát mép
Nút ở đáy khung — popover `side="bottom"` tự lật lên trên khi không đủ chỗ.
