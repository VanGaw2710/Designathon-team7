---
ten: Time Input
tang: foundation
vai_tro: Ô gõ giờ:phút — tự chèn dấu :, 24h hoặc 12h có SA / CH, phím mũi tên đổi giờ hoặc phút theo bước, kiểm min / max.
muc: nhap
slug: time-input
level: Molecule
group: Components
order: 114
figma: Không có trong file FREE — dựng trên vỏ Input (plan-zen Z6)
status: DỰNG
keywords: nhập giờ, giờ phút, giờ họp, khung giờ, sáng chiều, time input, time picker, hour minute
nguon: plan-zen Z6 lô 2 (2026-12-14) — research-zen-gap P1 (Date/time giờ)
aid_type: main
aid_summary: "Time Input: ô gõ giờ và phút, hiển thị 24 giờ hoặc 12 giờ, luôn lưu dạng HH:mm."
aid_usage: Truyền value dạng chuỗi HH:mm 24 giờ hoặc null, hourCycle chỉ đổi cách hiện. Đặt step để phím mũi tên trên phần phút nhảy theo khung 15 hoặc 30 phút, min và max để giới hạn giờ làm việc. Ngày đi kèm giờ thì đặt cạnh DateInput.
aid_use_when:
  - "Giờ bắt đầu cuộc họp"
  - "Khung giờ làm việc từ và đến"
  - "Giờ gửi thông báo hằng ngày"
aid_dont:
  - text: "Nhập ngày tháng năm"
    use: "date-input"
  - text: "Thời lượng tính bằng số phút"
    use: "number-stepper"
aid_keywords:
  - "nhập giờ"
  - "giờ phút"
  - "sáng chiều"
  - "time input"
  - "time picker"
  - "hour minute"
aid_anatomy:
  - part: "Field"
    desc: "Vỏ Input với nhãn, help text và lỗi."
  - part: "Input"
    desc: "Ô chỉ nhận số dạng hh:mm, mũi tên lên xuống đổi phần đang đặt con trỏ."
  - part: "Period Toggle"
    desc: "Cặp nút SA và CH khi hourCycle là 12."
  - part: "Clock Icon"
    desc: "Icon đồng hồ trang trí cuối ô."
---
## Import
```tsx
import { TimeInput } from '@zen/foundation/time-input/TimeInput';
```

## Anatomy
`Field` › vỏ `fieldShell` › `Input` · `Period Toggle` (12h) · `Clock Icon`.

## Bàn phím
| Phím | Con trỏ ở giờ (trước ":") | Con trỏ ở phút |
|---|---|---|
| ↑ / ↓ | ±1 giờ | ±`step` phút |
| Shift + ↑ / ↓ | ±10 giờ | ±10 × `step` phút |

Vòng qua nửa đêm (23:45 + 15 = 00:00).

## Kiểm lỗi
Giờ > 23 (24h) hoặc ngoài 1–12 (12h) · phút > 59 · rời ô chưa đủ 4 số · ngoài `min` / `max`.

## Token naming
Vỏ dùng chung Input. Period Toggle: nền `zen-bg-neutral_subtle`, nút chọn `zen-bg-layer-2 shadow-zen-action zen-object-primary`.

## Do / Don't
- **Do:** mặc định 24h (chuẩn VN); 12h chỉ khi người dùng quen.
- **Don't:** lưu chuỗi 12h — value luôn `HH:mm` 24h.

## @Demo UI Demo
Gõ "0930" · ↑ ↓ ở phần phút đổi 15 phút.

## @HourCycle Biến thể · 24h / 12h
Cùng value "14:30".

## @States Biến thể · min / max · lỗi · disabled
