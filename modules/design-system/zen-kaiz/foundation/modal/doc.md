---
ten: Modal & Dialog
tang: foundation
vai_tro: Lớp phủ ưu tiên cao cho quyết định quan trọng — 5 tone màu (`tone`), 1–3 nút ngang/dọc, đóng bằng Esc / nền / nút ×.
muc: chot
slug: modal
level: Organism
group: Components
order: 50
figma: Modal & Dialog › Modal/Dialog · .Primitives/Modal/Actions · .Primitives/Modal/Header
keywords: hộp thoại, xác nhận, xác nhận xoá, cảnh báo quan trọng, cửa sổ nổi, popup, modal, dialog, confirm dialog, overlay
nguon: ZEN-KAIZ-DS@f2eced4 organisms/Modal · content/components/modal.md
aid_type: main
aid_summary: Modal & Dialog: hộp thoại phủ lên màn hình, để người dùng xác nhận quyết định quan trọng hoặc tập trung xử lý một việc ngắn.
aid_usage: Điều khiển trạng thái bằng open và cập nhật lại khi onClose được gọi. Viết rõ hệ quả trong description, đặt nút chính ở đầu actions và gắn onClick cho thao tác cần thực hiện.
aid_use_when:
  - "Xác nhận huỷ đơn khi ưu đãi đi kèm cũng bị huỷ"
  - "Hỏi lại trước khi xoá tài khoản"
  - "Hỏi người dùng có muốn rời trang khi còn thay đổi chưa lưu"
aid_dont:
  - text: "Mở danh sách lựa chọn trên điện thoại"
    use: "bottom-sheet"
  - text: "Đặt hướng dẫn hoặc cảnh báo cạnh nội dung liên quan để người dùng vẫn thao tác được"
    use: "inline-message"
aid_keywords:
  - "hộp thoại"
  - "hộp xác nhận"
  - "cửa sổ nổi"
  - "lớp phủ"
  - "ô xác nhận"
  - "modal"
  - "dialog"
  - "popup"
  - "confirmation dialog"
aid_anatomy:
  - part: "Backdrop"
    desc: "Nền mờ dùng class zen-bg-overlay. Bấm nền để đóng khi dismissible được bật."
  - part: "Content Container"
    desc: "Khung giữa màn hình chứa nội dung hộp thoại và nhận nội dung bổ sung qua children."
  - part: "Icon Wrapper"
    desc: "Vùng biểu tượng theo theme, xuất hiện với theme khác default."
  - part: "Heading"
    desc: "Tiêu đề lấy từ title, nêu quyết định hoặc nội dung chính."
  - part: "Close"
    desc: "Nút Đóng ở góc trên để thoát khỏi hộp thoại."
  - part: "Caption"
    desc: "Đoạn mô tả lấy từ description, giải thích hệ quả hoặc cung cấp thông tin cần đọc."
  - part: "Actions"
    desc: "Nhóm nút lấy từ actions và xếp ngang hoặc dọc theo direction."
---
## Import
```tsx
import { Modal, ModalPanel } from '@zen/foundation/modal/Modal';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền panel | `Color/Background/Container` | `zen-bg-layer-3` |
| Viền | `Container/Border` → `Color/Border/Container/Subtle` | `zen-border-layer-3` |
| Bo góc | `Corner-Radius/XGiant` (36 Rounded / 32 Standard) | `rounded-zen-xgiant` |
| Shadow | DROP_SHADOW 4/24 + blur 120 | `shadow-zen-bottom_03` |
| Nền mờ | `Color/Background/Overlay` | `zen-bg-overlay` |
| Tiêu đề | `.Primitives/Modal/Heading-Text` | `text-zen-heading_4 font-zen-semibold` |
| Mô tả | `Color/Content/Neutral/Base` + Body | `text-zen-body_md zen-object-secondary` |
| Icon theme | `Color/Content/{Negative,Warning,Info,Positive}/Light` | `zen-object-error_subtle` … |

## Anatomy
`Content-Container` (pad 24, gap 16): [Icon-Wrapper 48 (theo theme) · Heading · Close] + Caption → `Actions` (pad 12/24/24/24, gap 12, căn phải).
Rộng 440 (`max-w-md`), mobile co theo màn hình (pad 16).

## Actions (.Primitives/Modal/Actions)
| Button | Horizontal | Vertical |
|---|---|---|
| Single | 1 nút chính | full width |
| Dual | Phụ (Tertiary) · Chính | Chính trên, Phụ dưới |
| Triple | Phụ 2 · Phụ · Chính | xếp dọc |

Nút chính tự đổi level theo `tone`: negative → `danger`, positive → `positive`, còn lại `primary`.

## Animation
- Mở: nền `animate-zen-fade-in`, panel `animate-zen-scale-in` (300ms ease-zen-smooth), icon theme `animate-zen-pop`.
- Đóng (Esc · bấm nền · ×): panel scale 0.95 + mờ, nền mờ dần 200ms `ease-zen-exit` → rồi mới `onClose`.

## Do / Don't
- **Do:** xác nhận hành động không hoàn tác (xoá, huỷ đơn), form ngắn ≤ 3 trường.
- **Don't:** dùng trên mobile cho lựa chọn danh sách → `BottomSheet`. Không lồng modal trong modal.

## A11y
`<dialog>` + `showModal()` → focus trap, Esc, `inert` nền native. Nút × có nhãn "Đóng".

## @Demo UI Demo
Bấm để mở modal thật — thử Esc, bấm nền, Tab vòng trong modal.

## @Themes Biến thể · Tone
5 giá trị `tone`: `default · negative · warning · info · positive` (panel tĩnh).

## @Actions Biến thể · Actions
Single / Dual / Triple × Horizontal / Vertical.
