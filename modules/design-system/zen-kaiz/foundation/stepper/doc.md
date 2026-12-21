---
ten: Stepper
tang: foundation
vai_tro: Hiển thị tiến trình nhiều bước (checkout, đăng ký) — ngang hoặc dọc, item Text/Icon, 4 trạng thái.
muc: chot
slug: stepper
level: Molecule
group: Components
order: 32
figma: Stepper › Stepper-Bar/Horizontal · Stepper-Bar/Vertical · .Primitives/Stepper/Item
keywords: các bước, tiến trình nhiều bước, bước thanh toán, quy trình đăng ký, đang ở bước mấy, stepper, wizard, progress steps, checkout steps
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Stepper · content/components/stepper.md
aid_type: main
aid_summary: Stepper: chuỗi mốc có tên và đường nối, dùng để cho biết người dùng đang ở đâu trong một quy trình nhiều bước.
aid_usage: Truyền danh sách steps và cập nhật current khi nút Tiếp tục hoặc Quay lại đổi bước. Giữ tiêu đề từng bước ngắn và dùng errorIndex để đánh dấu bước lỗi. Với bố cục dọc, có thể đặt nội dung của bước hiện tại trong content.
aid_use_when:
  - "Chỉ bước hiện tại khi khách đi từ giỏ hàng sang giao hàng và thanh toán"
  - "Hiện tiến trình đăng ký hồ sơ nhiều bước, kèm nội dung của bước đang điền"
  - "Đánh dấu bước thanh toán khi thẻ bị từ chối"
aid_dont:
  - text: "Chuyển tự do giữa các nhóm nội dung cùng cấp"
    use: "tabs"
  - text: "Hiện phần trăm hoàn thành của một thao tác tải lên"
    use: "progress"
aid_keywords:
  - "các bước"
  - "bước hiện tại"
  - "thanh bước"
  - "tiến trình"
  - "stepper"
  - "wizard"
  - "checkout"
  - "step indicator"
aid_anatomy:
  - part: "Step Style Container"
    desc: "Xếp mốc và đường nối của từng bước, theo hướng do orientation quyết định."
  - part: "Line"
    desc: "Nối các mốc, tô phần tiến trình đã đi qua dựa trên current."
  - part: "Item"
    desc: "Mốc tròn hiện số thứ tự, dấu hoàn tất hoặc biểu tượng lỗi tuỳ bước và style."
  - part: "Contents"
    desc: "Vùng chữ của bước, có thể mở nội dung content ở bước hiện tại trong bố cục dọc."
  - part: "Title"
    desc: "Hiện tên của bước, lấy từ title."
  - part: "Caption"
    desc: "Hiện thông tin phụ hoặc lý do lỗi, lấy từ caption."
---
## Import
```tsx
import { Stepper, StepIndicator } from '@zen/foundation/stepper/Stepper';
```

## Token naming
| State | Nền item | Chữ / icon | Ring |
|---|---|---|---|
| default | `Date-Picker-Item/Background/Unselected/Hover` → `zen-bg-neutral_flat_hover` | `Color/Content/Neutral/Light` | — |
| focused | `Color/Background/Neutral/Solid/Default` | `Color/Content/Inverse/Strongest` | `Color/Border/Active/Neutral/Subtle` 3px |
| passed | `Color/Background/Inverse/Solid/Default` + viền `Color/Border/Active/Neutral/Solid` | check `icon-check-solid` | — |
| error | `Color/Background/Negative/Subtle/Default` | `icon-info-octagon-solid` `Content/Negative/Light` | `Color/Focus/Negative/Subtle` 3px |

Đường nối: đã qua `Color/Background/Neutral/Solid/Default`, chưa qua `Color/Background/Neutral/Subtle/Default` (2px).
Tiêu đề `Body/Base/Bold`, caption `Body/Small/Regular` + `Content/Neutral/Light`.

## Anatomy
Horizontal: `Step-style-container` [line · Item 24 · line] (gap 8) → `Contents` (Title + Caption, pad 0/8, căn giữa).
Vertical: Item cột trái + line dọc, nội dung bên phải; bước hiện tại có thể mở form inline.

## Animation
- Tiến bước: item cũ thành passed ngay; **item mới chỉ đổi trạng thái khi đường nối chạy tới nơi** (900ms = 2 nửa × `--transition-duration-zen-slow`). Lùi bước đổi ngay.
- Đổi bước: đường nối giữa 2 item gồm 2 nửa, tô **nối tiếp** như 1 đường liền: nửa sau item trước chạy trước (450ms `ease-zen-exit`, tăng tốc) → nửa trước item sau chạy tiếp (`delay 450ms`, `ease-zen-standard`, giảm tốc). Lùi bước thì ngược lại. Đầu nối giữa 2 nửa vuông, chỉ bo phía sát item.
- Item: đổi màu + ring nở 450ms `ease-zen-smooth`; check / cảnh báo `animate-zen-pop`; số `animate-zen-fade-in`.
- Vertical: nội dung bước hiện tại `animate-zen-slide-down`.

## Do / Don't
- **Do:** 3–5 bước, tiêu đề ≤ 2 từ (Giỏ hàng · Giao hàng · Thanh toán).
- **Don't:** dùng cho điều hướng tự do giữa các trang → Tabs.

## A11y
`<ol>`, bước hiện tại `aria-current="step"`.

## @Demo UI Demo
Bấm Tiếp / Quay lại để thấy đường nối tô dần và item chuyển trạng thái.

## @Horizontal Biến thể · Horizontal
`indicator` `icon` và `text`, có bước lỗi.

## @Vertical Biến thể · Vertical
Stepper dọc, bước hiện tại mở nội dung inline.

## @Items Biến thể · Item state
4 state × 2 style của `.Primitives/Stepper/Item`.
