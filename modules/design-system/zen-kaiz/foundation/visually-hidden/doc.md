---
ten: Visually Hidden
tang: foundation
vai_tro: Chữ chỉ dành cho trình đọc màn hình — không chiếm chỗ, không hiện; bản focusable làm skip link hiện khi Tab tới.
muc: nhap
slug: visually-hidden
level: Atom
group: Components
order: 107
figma: Không có trong Figma — tiện ích a11y (plan-zen Z6)
status: DỰNG
keywords: ẩn khỏi mắt, nhãn trình đọc màn hình, bỏ qua tới nội dung, chữ ẩn, visually hidden, screen reader only, sr-only, skip link
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: element
aid_summary: "Visually Hidden: chữ chỉ trình đọc màn hình nghe được, không hiện trên giao diện."
aid_usage: Bọc phần chữ cần đọc nhưng không cần thấy, như ý nghĩa của con số hay tiêu đề vùng. Bật focusable kèm href cho skip link đầu trang. Nút chỉ có icon thì truyền label cho IconButton thay vì tự bọc.
aid_use_when:
  - "Skip link Bỏ qua tới nội dung ở đầu khung app"
  - "Giải thích con số trong badge cho trình đọc màn hình"
  - "Tiêu đề vùng cho landmark không có tiêu đề hiện"
aid_dont:
  - text: "Nút chỉ có icon cần tên"
    use: "button"
  - text: "Gợi ý chữ hiện khi rê chuột"
    use: "tooltip"
aid_keywords:
  - "ẩn khỏi mắt"
  - "trình đọc màn hình"
  - "bỏ qua tới nội dung"
  - "visually hidden"
  - "sr-only"
  - "skip link"
aid_anatomy:
  - part: "Text"
    desc: "Phần chữ bị cắt về 1px, không chiếm chỗ, vẫn nằm trong cây truy cập."
  - part: "Focus State"
    desc: "Bản focusable hiện thành nhãn nổi góc trên trái khi nhận focus bàn phím."
---
## Import
```tsx
import { VisuallyHidden } from '@zen/foundation/visually-hidden/VisuallyHidden';
```

## Anatomy
1 thẻ (`span` mặc định, `a` khi có `href`) mang class `sr-only`. `focusable` thêm `focus:not-sr-only` → hiện khi Tab tới.

## Token naming
| Phần | Class |
|---|---|
| Skip link khi focus | `zen-bg-layer-2 text-zen-body_md font-zen-medium shadow-zen-bottom_03 rounded-zen-md` |

## Do / Don't
- **Do:** đặt skip link là phần tử focus đầu tiên của trang, trỏ tới `main` có `tabIndex={-1}`.
- **Don't:** dùng để giấu nội dung khỏi người nhìn mà vẫn cần cho họ — thông tin quan trọng phải hiện.
- **Don't:** tự bọc nhãn cho IconButton — IconButton đã nhận `label`.

## @Demo UI Demo
Skip link: focus vào khung rồi nhấn Tab.

## @Usage Biến thể · Nhãn chỉ để đọc
IconButton có tên · số chưa xử lý đọc thành "3 chưa xử lý".
