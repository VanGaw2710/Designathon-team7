---
ten: Date Input
tang: foundation
vai_tro: Ô gõ tay ngày dd/mm/yyyy — tự chèn dấu /, kiểm ngày có thật và min / max; kèm DateRangeInput cho khoảng Từ ngày – Đến ngày.
muc: nhap
slug: date-input
level: Molecule
group: Components
order: 113
figma: Không có trong file FREE — dựng trên vỏ Input (plan-zen Z6)
status: DỰNG
keywords: nhập ngày, gõ ngày, ngày tháng năm, từ ngày đến ngày, ngày sinh, hạn chót, date input, date field, date range input
nguon: plan-zen Z6 lô 2 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Date Input: ô gõ tay ngày theo dạng dd/mm/yyyy, tự kiểm ngày sai và giới hạn."
aid_usage: Truyền value là Date hoặc null và nhận lại qua onChange, ô chỉ gọi onChange khi đã đủ một ngày hợp lệ hoặc bị xoá trắng. Đặt min, max để chặn ngày ngoài phạm vi, lỗi nghiệp vụ khác truyền qua error. Hai ngày bắt đầu và kết thúc dùng DateRangeInput.
aid_use_when:
  - "Ngày sinh, ngày cấp giấy tờ người dùng đã biết sẵn"
  - "Hạn chót của task gõ nhanh không cần mở lịch"
  - "Khoảng ngày bắt đầu và kết thúc của sprint"
aid_dont:
  - text: "Chọn ngày cần nhìn lịch, ngày khoá, preset khoảng"
    use: "date-picker"
  - text: "Nhập giờ phút"
    use: "input"
aid_keywords:
  - "nhập ngày"
  - "ngày tháng năm"
  - "từ ngày đến ngày"
  - "date input"
  - "date field"
  - "date range input"
aid_anatomy:
  - part: "Field"
    desc: "Vỏ Input với nhãn, help text và lỗi."
  - part: "Input"
    desc: "Ô chỉ nhận số, hiện dạng dd/mm/yyyy, số thẳng cột."
  - part: "Calendar Icon"
    desc: "Icon lịch trang trí cuối ô, không bấm được."
  - part: "Range"
    desc: "DateRangeInput gồm legend và hai ô Từ ngày, Đến ngày trong một fieldset."
---
## Import
```tsx
import { DateInput, DateRangeInput, formatDateVN } from '@zen/foundation/date-input/DateInput';
```

## Anatomy
`Field` (Label · help · lỗi) › vỏ `fieldShell` › `Input` · `Calendar Icon`. `DateRangeInput` = `fieldset` › legend · 2 DateInput.

## Kiểm lỗi
| Khi | Lỗi |
|---|---|
| Rời ô khi chưa đủ 8 số | Nhập đủ ngày/tháng/năm (dd/mm/yyyy) |
| 31/02 · tháng 13 · năm < 1900 | Ngày không có thật |
| Trước `min` / sau `max` | Chọn từ ngày … / Chọn tới ngày … |
| Range: Đến ngày < Từ ngày | Ngày kết thúc trước ngày bắt đầu (ở ô Đến ngày) |

`error` từ ngoài đè lỗi định dạng.

## DateInput hay DatePicker
DateInput: người dùng **đã biết** ngày, gõ nhanh. DatePicker: cần **nhìn lịch** (thứ, ngày khoá, preset 7 ngày).

## Token naming
Vỏ dùng chung Input: `fieldShell` + `FIELD_SIZE[size]`. Chữ `tabular-nums`, icon `zen-object-tertiary`.

## Do / Don't
- **Do:** lưu `Date`, hiện `dd/mm/yyyy` — đừng lưu chuỗi.
- **Don't:** dùng cho ngày tương đối (hôm qua, tuần trước) — dùng DatePicker preset.

## @Demo UI Demo
Gõ "15122026" → 15/12/2026; gõ 31/02 → lỗi; nút Hôm nay đặt từ ngoài.

## @States Biến thể · Size × Trạng thái
sm · lg · min / max · lỗi ngoài · read-only · disabled.

## @Range Biến thể · Khoảng ngày
