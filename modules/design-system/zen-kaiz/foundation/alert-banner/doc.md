---
ten: Alert Banner
tang: foundation
vai_tro: Thanh thông báo toàn trang dính mép trên — 5 tone màu (`tone`) nền Solid, 2 size, có nút hành động và đóng.
muc: chot
slug: alert-banner
level: Molecule
group: Components
order: 40
figma: Alert Banner › Alert-Banner
keywords: thông báo đầu trang, thanh thông báo, cảnh báo toàn trang, mất kết nối, bảo trì, thông báo hệ thống, banner, alert, notice, top bar
nguon: ZEN-KAIZ-DS@f2eced4 molecules/AlertBanner · content/components/alert-banner.md
aid_type: main
aid_summary: Alert Banner: thanh thông báo toàn chiều ngang ở đầu trang, để báo sự việc ảnh hưởng đến toàn trang hoặc ứng dụng.
aid_usage: Đặt trên header và chỉ hiển thị một banner tại một thời điểm. Viết nội dung gọn trong một dòng, tối đa 80 ký tự. Nếu cần nút xử lý, dùng size md và truyền actionLabel cùng onAction.
aid_use_when:
  - "Báo lịch bảo trì hệ thống trên toàn trang"
  - "Cảnh báo mất kết nối máy chủ ảnh hưởng đến ứng dụng"
  - "Thông báo đợt khuyến mãi áp dụng trên toàn site"
aid_dont:
  - text: "Hiện phản hồi riêng cho một biểu mẫu ngay cạnh nội dung liên quan"
    use: "inline-message"
  - text: "Báo ngắn rằng thao tác vừa hoàn tất rồi tự ẩn thông báo"
    use: "toast"
aid_keywords:
  - "thanh thông báo"
  - "cảnh báo"
  - "bảo trì"
  - "mất kết nối"
  - "banner đầu trang"
  - "alert banner"
  - "system notice"
  - "sitewide alert"
aid_anatomy:
  - part: "Visual"
    desc: "Icon đầu thanh báo hiệu loại thông báo theo theme, có thể thay qua prop icon."
  - part: "Text"
    desc: "Câu thông báo lấy từ children, chiếm phần chiều ngang còn lại."
  - part: "Actions"
    desc: "Nút xử lý hiện ở size md khi có actionLabel và gọi onAction khi bấm."
  - part: "Close"
    desc: "Nút đóng hiện khi dismissible bật, thu thanh rồi gọi onDismiss nếu được truyền."
---
## Import
```tsx
import { AlertBanner } from '@zen/foundation/alert-banner/AlertBanner';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền Default | `Color/Background/Neutral/Solid/Default` | `zen-bg-neutral` |
| Chữ Default | `Color/Content/Inverse/Strongest` | `zen-object-inverse_strong` |
| Nền Info / Positive / Negative | `Color/Background/{Info,Positive,Negative}/Solid/Default` | `zen-bg-information` … |
| Chữ trên màu | `Color/Content/On-Colors` | `zen-object-oncolor` |
| Nền Warning + chữ | `Color/Background/Warning/Solid/Default` + `Color/Content/On-Brights` | `zen-bg-warning zen-object-onbright` |
| Nút Overlay | `Color/Background/White-Overlay/*` | `zen-bg-overlay-white` |
| Chữ | `Body/Base/Medium` · `Body/Small/Medium` | `text-zen-body_md font-zen-medium` |

## Anatomy
`Visual` (icon) → `Text` (fill) → `Actions` (Button/Overlay Small, chỉ size md) → `Close` (icon-x-small-line).

## Kích thước
| Size | Cao | Padding | Gap | Icon | Chữ |
|---|---|---|---|---|---|
| md | 56 | 12 / 20 | 12 | 20 | Body/Base/Medium |
| sm | 32 | 8 / 16 | 8 | 16 | Body/Small/Medium |

## Animation
- Vào: `animate-zen-slide-down` (450ms ease-zen-smooth).
- Đóng: thu chiều cao `grid-template-rows 1fr → 0fr` + `opacity` 450ms, xong mới gọi `onDismiss`.
- Nút đóng xoay 90° khi hover; nút hành động `pressable`.

## Vì sao vuông
Alert Banner **dính mép trên của trang / app** (full-width, nằm trên cả header) nên Figma để **không bo góc** — bo góc sẽ hở nền ở 2 góc trên khi banner chạm mép màn hình. Bo góc thuộc về khung chứa (cửa sổ app, card), không thuộc banner. Docs xem banner trong khung trang mẫu để thấy đúng ngữ cảnh.
- Cần thông báo **bo góc, nằm trong nội dung** → dùng `InlineMessage`, không phải Alert Banner.

## Do / Don't
- **Do:** dùng cho thông báo cấp hệ thống (bảo trì, mất kết nối, khuyến mãi toàn site), đặt trên cùng layout, full width.
- **Don't:** dùng cho phản hồi của 1 form → `InlineMessage`. Không xếp chồng > 1 banner.
- Nội dung 1 dòng, ≤ 80 ký tự.

## A11y
`role="status"`; nút đóng có `aria-label="Đóng thông báo"`.

## @Demo UI Demo
Bấm × để thấy banner thu lại; bấm "Hiện lại" để banner trượt xuống.

## @Themes Biến thể · Tone
5 giá trị `tone`: `default · info · positive · warning · negative` — size md có nút Overlay.

## @Sizes Biến thể · Size
`md` (56) cho desktop/top layout, `sm` (32) cho thanh nhắc mảnh trên mobile.
