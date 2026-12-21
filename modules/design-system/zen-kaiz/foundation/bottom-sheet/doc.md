---
ten: Bottom Sheet
tang: foundation
vai_tro: Bề mặt trượt lên từ đáy màn hình cho nội dung bổ sung hoặc danh sách lựa chọn — kéo xuống để đóng.
muc: chot
slug: bottom-sheet
level: Organism
group: Components
order: 51
figma: Bottom Sheet › Bottom-Sheet · Primitives/Sheet-Actions/Item · .Primitives/Bottom-Sheet/Header
keywords: bảng trượt từ đáy, trượt lên từ dưới, kéo xuống để đóng, chọn size, chọn biến thể, chọn địa chỉ, chọn phương thức thanh toán, danh sách lựa chọn, bottom sheet, action sheet, drawer
nguon: ZEN-KAIZ-DS@f2eced4 organisms/BottomSheet · content/components/bottom-sheet.md
aid_type: main
aid_summary: Bottom Sheet: khung phủ trượt lên từ đáy màn hình, để người dùng xem nội dung bổ sung hoặc chọn phương án ngay trong luồng hiện tại.
aid_usage: Mở từ nút tại chỗ người dùng cần chọn và điều khiển qua open cùng onClose. Với danh sách lựa chọn, dùng SheetActionItem và truyền selected cho mục đang chọn, thêm nút xác nhận trong footer nếu cần. Chỉ mở một sheet tại một thời điểm.
aid_use_when:
  - "Chọn hình thức giao hàng trong bước thanh toán"
  - "Chọn địa chỉ nhận hàng để xem phí giao và thời gian dự kiến"
  - "Chọn biến thể sản phẩm trên mobile"
aid_dont:
  - text: "Cần người dùng xác nhận một quyết định quan trọng như xoá dữ liệu"
    use: "modal"
  - text: "Mở nhóm lệnh ngắn ngay cạnh nút ba chấm trên desktop"
    use: "popover-menu"
aid_keywords:
  - "khung trượt"
  - "tấm kéo"
  - "kéo xuống"
  - "danh sách chọn"
  - "bottom sheet"
  - "action sheet"
  - "drag handle"
  - "mobile overlay"
aid_anatomy:
  - part: "System/Top-Indicator"
    desc: "Thanh bám ở mép trên để kéo đổi chiều cao hoặc kéo xuống đóng sheet."
  - part: "Header"
    desc: "Vùng tiêu đề lấy từ title, thêm description khi có và nút đóng khi có onClose."
  - part: "Body"
    desc: "Vùng cuộn chứa nội dung truyền qua children."
  - part: "Footer"
    desc: "Vùng cố định dưới nội dung, nhận các nút thao tác qua footer."
  - part: "Sheet-Actions/Item"
    desc: "Một hàng hành động hoặc lựa chọn trong thân sheet, hiển thị dấu chọn khi có selected."
---
## Import
```tsx
import { BottomSheet, BottomSheetPanel, SheetActionItem } from '@zen/foundation/bottom-sheet/BottomSheet';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền | `Color/Background/Container` | `zen-bg-layer-3` |
| Viền | `Color/Border/Container/Subtle` | `zen-border-layer-3` |
| Bo góc trên | `Corner-Radius/3XLarge` (28 Rounded) | `rounded-t-zen-3xl` |
| Shadow | DROP_SHADOW 4/24 (hướng lên) | `shadow-zen-top_03` |
| Nền mờ | `Color/Background/Overlay` | `zen-bg-overlay` |
| Item chọn | `Color/Background/Active/Accent/Subtle` | `zen-bg-selected` |
| Item hover / pressed | `Color/Background/Neutral/Flat/Hover` · `Neutral/Subtle/Pressed` | `hover:zen-bg-neutral_flat_hover` |
| Bo item | `Corner-Radius/Base` (12) | `rounded-zen-md` |

## Anatomy
`System/Top-Indicator` (thanh kéo, pad 8/20) → `Header` (pad 20, tiêu đề + ×) → `Body` (pad 20) → `Footer` (pad 16/20, nút Dual) → `System/Bottom-Indicator`.
Type **Action**: Body pad 4, danh sách `Sheet-Actions/Item` (cao 44, pad 12/16, gap 8).

## Animation
- Mở: nền `animate-zen-fade-in`, sheet `animate-zen-sheet-up` (600ms ease-zen-smooth).
- Thanh kéo (handle) **tĩnh**, không hover/animation riêng — chỉ là điểm bám.
- Kéo thanh trên: **mép trên sheet bám đúng vị trí con trỏ**.
  - Lên: sheet cao dần, chạm 85% khung thì đứng yên. Thả ở đâu giữ chiều cao ở đó.
  - Xuống: thấp dần về chiều cao gốc (theo nội dung), kéo tiếp thì cả sheet trượt xuống; thả > 120px hoặc vuốt nhanh → đóng, chưa đủ → trượt về `ease-zen-smooth`.
- Sau khi trượt lên xong, `animate-zen-sheet-up` được gỡ (fill `both` của keyframe đè transform lúc kéo).
- Đóng (×, nền, Esc **và** cha tự set `open={false}`, vd nút Xác nhận): luôn trượt xuống 200ms `ease-zen-exit` rồi mới gỡ khỏi DOM. Item chọn: check `animate-zen-pop`.
- Footer: padding đều 16px 4 phía; cụm 2 nút dùng `grid grid-cols-2 gap-3` để 2 nút bằng nhau.

## Do / Don't
- **Do:** mobile ưu tiên Bottom Sheet thay Modal (nguyên tắc Mobile-Native): chọn biến thể, địa chỉ, phương thức thanh toán.
- **Don't:** chồng 2 sheet; cao quá 85% màn hình (giới hạn `max-h-[85%]`).

## A11y
`role="dialog" aria-modal`, Esc đóng, nút × có nhãn. Item lựa chọn `role="menuitemradio"` + `aria-checked`.

## @Demo UI Demo
Trong khung mobile 390px: mở sheet chọn phương thức giao hàng, kéo thanh trên xuống để đóng.

## @Modal Biến thể · Type Modal
Sheet nội dung có tiêu đề, body, footer 2 nút (tĩnh).

## @Action Biến thể · Type Action
Action sheet: item Default · Single-Selected · destructive (tĩnh).
