---
ten: Inline Message
tang: foundation
vai_tro: Thông điệp theo ngữ cảnh nằm trong nội dung — 6 tone màu (`tone`) nền Subtle, có tiêu đề, mô tả, hành động, đóng.
muc: chot
slug: inline-message
level: Molecule
group: Components
order: 41
figma: Inline Message › Inline-Message
keywords: thông điệp trong nội dung, cảnh báo trong trang, báo lỗi cần xử lý, thông tin lưu ý, hướng dẫn, inline message, callout, notice, note
nguon: ZEN-KAIZ-DS@f2eced4 molecules/InlineMessage · content/components/inline-message.md
aid_type: main
aid_summary: Inline Message: khối thông điệp có biểu tượng, dùng để báo lỗi, rủi ro, xác nhận hoặc gợi ý cạnh nội dung liên quan.
aid_usage: Đặt khối ngay trên hoặc dưới phần liên quan, chẳng hạn khu vực thanh toán hoặc thông tin giao hàng. Chọn theme theo ý nghĩa thông điệp, dùng actionLabel và onAction khi có bước xử lý. Tránh đặt quá hai khối liền nhau.
aid_use_when:
  - "Báo thẻ bị từ chối ngay trong khối thanh toán"
  - "Nhắc bổ sung số nhà cạnh phần địa chỉ giao hàng"
  - "Xác nhận mã giảm giá đã được áp dụng ngay trong giỏ hàng"
  - "Báo sắp hết hàng cạnh thông tin sản phẩm và cho phép đặt trước"
aid_dont:
  - text: "Báo nhanh một thao tác vừa xong rồi tự biến mất"
    use: "toast"
  - text: "Đặt thông báo chung cho cả trang ở mép trên"
    use: "alert-banner"
aid_keywords:
  - "thông báo lỗi"
  - "cảnh báo"
  - "hộp lưu ý"
  - "nhắc tại chỗ"
  - "inline message"
  - "callout"
  - "contextual message"
aid_anatomy:
  - part: "Container"
    desc: "Khung nền bo góc dùng class rounded-zen-lg và đổi màu theo theme."
  - part: "Icon-Wrapper"
    desc: "Vùng biểu tượng đầu khối, lấy biểu tượng mặc định theo theme hoặc nhận icon riêng."
  - part: "Content"
    desc: "Cụm chữ nhận tiêu đề qua title và phần mô tả qua children."
  - part: "Action"
    desc: "Nút tuỳ chọn bên dưới phần chữ. Prop actionLabel đặt nhãn và onAction xử lý khi bấm."
  - part: "Close"
    desc: "Nút ở cuối khối, chỉ hiện khi dismissible bật và thu gọn thông điệp khi bấm."
---
## Import
```tsx
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền | `Color/Background/{Negative,Warning,Positive,Info,Neutral}/Subtle/Default` | `zen-bg-information_subtle` … |
| Nền Custom | `Color/Background/Accent/Subtle/Default` | `zen-bg-brand-primary_subtle` |
| Icon | `Color/Content/{Theme}/Light` | `zen-object-information_subtle` |
| Tiêu đề | `Color/Content/{Theme}/Strongest` + `Body/Base/Bold` | `zen-object-information_strong font-zen-semibold` |
| Nội dung | `Color/Content/Neutral/Strongest` + `Body/Base/Regular` | `text-zen-body_md` |
| Bo góc | `Corner-Radius/Large` (16) | `rounded-zen-lg` |

## Anatomy
`Icon-Wrapper` (20) → `Content` (Title + Caption, gap 2) → `Action` (Button Small Tertiary, ẩn mặc định) → `Close`.
Container: auto-layout ngang, padding 16, gap 12.

## Animation
- Vào: `animate-zen-slide-up`; icon `animate-zen-pop`.
- Đóng: thu chiều cao + mờ 450ms `ease-zen-smooth`, nút đóng xoay 90° khi hover.

## Do / Don't
- **Do:** đặt ngay trên/dưới khối liên quan (form, bảng giá, giỏ hàng).
- **Do:** `negative` cho lỗi chặn thao tác, `warning` cho rủi ro, `positive` xác nhận, `info` gợi ý.
- **Don't:** dùng thay Toast cho phản hồi tạm thời; không đặt > 2 message liền nhau.

## A11y
`negative` → `role="alert"`, còn lại `role="status"`.

## @Demo UI Demo
Message có hành động + đóng — bấm × để thấy hiệu ứng thu gọn.

## @Themes Biến thể · Tone
6 giá trị `tone`: `negative · warning · positive · info · neutral · custom`.

## @Content Biến thể · Nội dung
Chỉ tiêu đề · chỉ mô tả · đủ tiêu đề + mô tả + hành động.
