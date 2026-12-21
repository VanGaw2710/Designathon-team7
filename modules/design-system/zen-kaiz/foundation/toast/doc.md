---
ten: Toast
tang: foundation
vai_tro: Phản hồi tạm thời ở mép dưới màn hình — 6 tone màu (`tone`), tự đóng có thanh thời gian, vuốt ngang để đóng.
muc: chot
slug: toast
level: Molecule
group: Components
order: 42
figma: Toast-Message › Toast-Message
keywords: thông báo tạm thời, thông báo ngắn, đã lưu, lưu thành công, thêm vào giỏ thành công, tự biến mất, hoàn tác, toast, snackbar, notification, feedback
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Toast · content/components/toast.md
aid_type: main
aid_summary: Toast: thông báo ngắn ở mép dưới màn hình, dùng để phản hồi ngay sau một thao tác.
aid_usage: Bọc vùng ứng dụng bằng Toaster rồi gọi toast qua useToast sau thao tác. Giữ title trong một dòng, thêm actionLabel và onAction nếu có thao tác tiếp theo như Hoàn tác.
aid_use_when:
  - "Xác nhận sản phẩm vừa được thêm vào giỏ"
  - "Báo mã giảm giá đã được sao chép"
  - "Cho hoàn tác ngay sau khi xoá sản phẩm khỏi giỏ"
aid_dont:
  - text: "Báo lỗi cạnh nội dung đang làm và giữ hướng dẫn sửa tại chỗ"
    use: "inline-message"
  - text: "Yêu cầu xác nhận trước khi thực hiện thao tác quan trọng"
    use: "modal"
aid_keywords:
  - "thông báo nhanh"
  - "phản hồi"
  - "báo đã lưu"
  - "hoàn tác"
  - "toast"
  - "snackbar"
  - "notification"
  - "action feedback"
aid_anatomy:
  - part: "Icon Container"
    desc: "Hiện biểu tượng theo type hoặc dùng biểu tượng được truyền qua icon."
  - part: "Body"
    desc: "Nhóm phần chữ và nút hành động trên cùng hàng."
  - part: "Title"
    desc: "Hiện kết quả chính của thao tác, lấy từ title."
  - part: "Description"
    desc: "Bổ sung chi tiết khi có description."
  - part: "Button"
    desc: "Hiện chữ từ actionLabel và gọi onAction khi bấm."
  - part: "Close"
    desc: "Nút đóng thông báo, xuất hiện khi có onClose."
  - part: "Progress Bar"
    desc: "Vạch cho biết thời gian còn lại, hiện khi duration lớn hơn 0. Toaster quản lý việc tự đóng thông báo."
---
## Import
```tsx
import { Toaster, useToast } from '@zen/foundation/toast/Toaster';
import { Toast } from '@zen/foundation/toast/Toast'; // khối tĩnh
```
Bọc vùng app bằng `<Toaster>` 1 lần, gọi `const { toast } = useToast(); toast({ tone: 'positive', title: 'Đã lưu' })`.

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền Neutral | `Color/Background/Neutral/Solid/Default` | `zen-bg-neutral` |
| Nền Info/Positive/Warning/Negative | `Color/Background/{Type}/Solid/Default` | `zen-bg-success` … |
| Chữ trên màu | `Color/Content/On-Colors` · `On-Brights` (warning) · `Inverse/Strongest` (neutral) | `zen-object-oncolor` |
| Nền Subtle | `Color/Background/Popover/Default` + `Color/Border/Popover/Subtle` + `Shadow/Bottom/Level-2` + `Effect/Popover` blur | `zen-bg-layer-4 zen-border-layer-4 shadow-zen-bottom_02 glass` |
| Nút | Button/Overlay (`White-Overlay`) · Button/Main Tertiary (Subtle) | `zen-bg-overlay-white` |
| Bo góc | `Corner-Radius/2XLarge` (24) | `rounded-zen-2xl` |
| Chữ | Title `Body/Base/Bold` · Mô tả `Body/Base/Regular` | `text-zen-body_md font-zen-semibold` |

## Anatomy
`icon-Container` (20) → `Body` [Content (Title + Description, gap 2) · Button Small] → `Close`. Padding 16/20, gap 16.

## Hành vi
- Tối đa 3 toast cùng lúc (mới nhất ở dưới), mặc định tự đóng sau **4000ms**; `duration: 0` = giữ đến khi đóng.
- Hover → dừng đếm + dừng thanh thời gian. Vuốt ngang > 80px → đóng.

## Animation
- Vào: `animate-zen-slide-up` (450ms ease-zen-smooth), icon `animate-zen-pop`.
- Thanh thời gian: scaleX 1 → 0 linear theo `duration` (WAAPI, pause được).
- Ra: trượt xuống + scale 0.95 + mờ 200ms `ease-zen-exit`; vuốt → bay theo hướng vuốt. Thả tay chưa đủ ngưỡng → bật về `ease-zen-smooth`.

## Do / Don't
- **Do:** xác nhận hành động vừa làm ("Đã thêm vào giỏ"), có nút Hoàn tác nếu đảo ngược được.
- **Don't:** dùng cho lỗi cần người dùng xử lý → `InlineMessage` / `Modal`. Không quá 1 dòng tiêu đề.

## A11y
Vùng `aria-live="polite"`; `negative` dùng `role="alert"`.

## @Demo UI Demo
Bấm các nút để bắn toast thật (hover để dừng, vuốt ngang để đóng).

## @Types Biến thể · Tone
6 giá trị `tone`: `neutral · info · positive · warning · negative · subtle`.

## @Content Biến thể · Nội dung
Chỉ tiêu đề · tiêu đề + mô tả · có nút hành động · có thanh thời gian.
