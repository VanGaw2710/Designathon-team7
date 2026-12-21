---
ten: Date Picker
tang: recipe-ui
vai_tro: Chọn 1 ngày hoặc khoảng ngày và khung giờ — dải ngày trượt ngang cho mobile hoặc lịch tháng, kèm chọn nhanh, chấm đánh dấu ngày có lịch, giới hạn min/max, khoá ngày lẻ, nút xoá.
muc: chot
slug: date-picker
level: Molecule
group: Components
order: 76
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: chọn ngày, khoảng ngày, lọc theo ngày, lịch, chọn giờ, khung giờ, đặt lịch hẹn, ngày giao hàng, dải ngày, date picker, calendar, time slot, booking, date range
nguon: ZEN-KAIZ-DS@f2eced4 molecules/DatePicker · content/components/date-picker.md
aid_type: main
aid_summary: Date Picker: bộ chọn theo dải ngày hoặc lịch tháng, dùng để chọn một ngày và kèm khung giờ khi cần.
aid_usage: Khi đặt lịch trên mobile, đặt dải ngày trong Bottom Sheet. Bật showTimeSlots và truyền timeSlots nếu cần chọn giờ. Truyền startDate cố định để giữ ngày đầu của dải khi value đổi, dùng minDate và maxDate để khoá ngày ngoài khoảng cho phép.
aid_use_when:
  - "Đặt lịch hẹn bằng cách chọn ngày rồi chọn giờ"
  - "Chọn ngày trên lịch tháng và nhìn chấm đánh dấu ngày đã có lịch"
aid_dont:
  - text: "Chỉ chọn một giờ trong các khung có sẵn khi ngày đã được ấn định"
    use: "chip"
aid_keywords:
  - "chọn ngày"
  - "đặt lịch"
  - "khung giờ"
  - "lịch hẹn"
  - "ô chọn ngày"
  - "lịch cuộn"
  - "date picker"
  - "calendar"
  - "time slot"
aid_anatomy:
  - part: "Presets"
    desc: "Hàng chọn nhanh phía trên, tạo từ quickPresets và gọi onChange khi chọn."
  - part: "Strip"
    desc: "Dải ngày cuộn ngang khi mode là strip. Prop days quy định số ô."
  - part: "Calendar"
    desc: "Lưới ngày của tháng có tên tháng và nút chuyển tháng khi mode là calendar."
  - part: "Day"
    desc: "Ô bấm hiển thị số ngày và đánh dấu ngày khớp với value."
  - part: "Dot"
    desc: "Chấm dưới số ngày, lấy ngày và trạng thái từ highlightDates."
  - part: "Time Slots"
    desc: "Các khung giờ lấy từ timeSlots, hiện khi showTimeSlots bật và danh sách có giờ."
---
## Import
```tsx
import { DatePicker } from '@zen/recipes/ui/date-picker/DatePicker';
```

## Props API
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `mode` | `'strip' \| 'calendar'` | `'strip'` | Mobile ưu tiên strip |
| `selection` | `'single' \| 'range'` | `'single'` | range: bấm lần 1 = ngày đầu, lần 2 = ngày cuối, rê chuột xem trước (Z4 lô 3) |
| `value` · `onChange` | `Date \| null` · `(d) => void` | — | Single. Ngày trả về đã cắt giờ (00:00) |
| `range` · `onRangeChange` | `{ start; end }` · `(r) => void` | — | Range. Bấm ngày trước ngày đầu → làm ngày đầu mới |
| `rangePresets` | `{ label; start; end }[]` | — | Chip chọn nhanh khoảng |
| `isDateDisabled` | `(d) => boolean` | — | Khoá ngày lẻ ngoài min/max (gạch ngang) |
| `onClear` | `() => void` | — | Có → hàng dưới lịch: ngày / khoảng đang chọn + nút Xoá |
| `startDate` | `Date` | `value` → `minDate` | **Luôn truyền ngày neo** (xem lưu ý) |
| `days` | `number` | `14` | Độ dài dải strip |
| `minDate` · `maxDate` | `Date` | — | Ngoài khoảng → disabled |
| `quickPresets` | `{ label; date }[]` | — | Chip chọn nhanh phía trên |
| `showTimeSlots` · `timeSlots` · `selectedTime` · `onTimeChange` | | | Khung giờ dạng Chip |
| `highlightDates` | `{ date; status?: 'accent'\|'warning'\|'negative' }[]` | `[]` | Chấm dưới ngày |
| `dataId` | `string` | `'date-picker'` | `-day-{y-m-d}` `-preset-{label}` `-range-preset-{label}` `-time-{t}` `-prev` `-next` `-footer` `-clear` |

**Lưu ý hydration:** không truyền `startDate` / `value` / `minDate` thì component dùng ngày của máy — server (UTC) và client (ICT) có thể lệch 1 ngày quanh nửa đêm. Data demo dùng ngày cố định.

## Token naming
| Phần | Class |
|---|---|
| Ô chọn | `zen-bg-brand-primary zen-object-onbrand` |
| Ô hover | `zen-bg-neutral_flat_hover` |
| Trong khoảng | `zen-bg-brand-primary_subtle zen-object-brand-primary_strong rounded-none` (lưới range bỏ gap ngang cho liền) |
| Ngày khoá | `zen-object-disabled line-through` |
| Ô strip | `h-16 w-12 rounded-zen-md` · số `text-zen-body_lg font-zen-bold` |
| Chấm trạng thái | `zen-bg-brand-primary` · `zen-bg-warning` · `zen-bg-error` |

## Animation
- Ô chọn `animate-zen-pop`; ô ngày `pressable`.
- Strip: ngày chọn tự cuộn vào giữa (smooth), snap theo ô.
- Calendar: đổi tháng trượt theo hướng — sau `animate-zen-slide-in-right`, trước `zen-slide-in-left`; tiêu đề tháng `animate-zen-fade-in`.

## Bàn phím
Cả lịch / dải ngày chỉ có **1 ô nhận Tab** (roving tabindex): ngày đang chọn → hôm nay → ngày đầu đang hiện.

| Phím | Lịch tháng | Dải ngày |
|---|---|---|
| ← → | ±1 ngày (qua tháng thì lịch tự lật) | ±1 ngày |
| ↑ ↓ | ±1 tuần | — |
| Home / End | đầu / cuối tuần | ngày đầu / cuối của dải |
| PageUp / PageDown | ±1 tháng | — |
| Enter / Space | chọn ngày (range: lần 1 = ngày đầu, lần 2 = ngày cuối) | chọn ngày |

Ngày bị khoá (`minDate` · `maxDate` · `isDateDisabled`) bị bỏ qua khi đi bằng mũi tên. Mỗi ô đọc đủ "thứ ngày/tháng/năm" + "ngày đầu / ngày cuối / trong khoảng".

## Do / Don't
- **Do:** đặt lịch trên mobile → strip + quick presets + time slots trong `BottomSheet`.
- **Do:** đánh dấu ngày đã có lịch / sắp hết hạn bằng `highlightDates`.
- **Do:** lọc báo cáo theo khoảng → `selection="range"` + `rangePresets` + `onClear`.
- **Don't:** khoảng vượt qua ngày khoá vẫn hợp lệ — cha tự kiểm nếu nghiệp vụ cấm.

## @Demo UI Demo
Đặt lịch hẹn: chọn nhanh, dải ngày, khung giờ.

## @Calendar Biến thể · Lịch tháng
Giới hạn trong 2 tháng, chấm vàng/đỏ = lịch đã có.

## @Range Biến thể · Khoảng ngày
Bấm ngày đầu → rê chuột xem trước → bấm ngày cuối. Chủ nhật bị khoá · chọn nhanh 7 / 30 ngày · nút Xoá.
