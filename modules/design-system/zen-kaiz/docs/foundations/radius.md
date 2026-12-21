---
name: Corner Radius
order: 5
figma: Corner Radius
description: 25 token bo góc, 2 mode Rounded (mặc định — control dạng pill) và Standard (bo vừa).
keywords: bo goc radius rounded corner
---
## Token → class
| Figma | Class | Rounded | Standard | Dùng cho |
|---|---|---|---|---|
| `Corner-Radius/2XSmall` | `rounded-zen-2xs` | 2 | 1 | Vạch, chỉ báo nhỏ |
| `XSmall` | `rounded-zen-xs` | 4 | 2 | Checkbox mark |
| `Small` | `rounded-zen-sm` | 8 | 4 | Tooltip, breadcrumb item |
| `Base` | `rounded-zen-md` | 12 | 8 | Tab item, segmented item, skeleton |
| `Large` | `rounded-zen-lg` | 16 | 12 | Inline message, accordion box, segmented container |
| `XLarge` | `rounded-zen-xl` | 20 | 16 | Card nhỏ |
| `2XLarge` | `rounded-zen-2xl` | 24 | 20 | Card, toast |
| `3XLarge` | `rounded-zen-3xl` | 28 | 24 | Bottom sheet (góc trên) |
| `Giant` / `XGiant` | `rounded-zen-giant` / `rounded-zen-xgiant` | 32 / 36 | 28 / 32 | Modal dialog (36) |
| `Rounded` | `rounded-zen-pill` | 1000 | 1000 | Avatar, badge, dot |
| `Action/{XSmall…XLarge}` | `rounded-action-{xs…xl}` | 1000 | 1000 / 8 / 8 / 12 / 12 | **Button, Chip, Tag** |
| `Input/{Small…XLarge}` | `rounded-input-{sm…xl}` | 8 / 12 / 16 / 16 | 4 / 8 / 12 / 12 | **Input, Select, Textarea** |

## Quy tắc
- Control tương tác (button, chip) dùng `rounded-action-*` cùng size → đổi mode Radius là cả hệ đổi.
- Lồng nhau: radius trong = radius ngoài − padding (vd card 24, padding 12 → ảnh bên trong 12).
- Tên `rounded-md`, `rounded-zen-lg` mặc định Tailwind đã bị thay bằng thang ZEN — tra bảng trên.

## Animation
Ô minh hoạ phóng to `ease-zen-smooth` khi hover; đổi mode Radius → transition `450ms`.

## @Scale Thang radius
Hiển thị theo mode hiện tại (đổi ở nút Cài đặt (góc phải header)). Bấm chip copy class.

## @Controls Radius cho control
Action (button/chip) và Input — 2 mode khác nhau rõ nhất.
