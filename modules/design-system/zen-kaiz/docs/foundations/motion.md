---
name: Motion
order: 12
status: DỰNG
description: Hệ chuyển động chuẩn hoá cho toàn DS — 5 thời lượng, easing trượt mượt mặc định (bounce chỉ cho cảnh báo), 15 keyframe. Mọi component bắt buộc có animation tương tác.
keywords: animation chuyen dong motion easing duration transition keyframe
---
> **DỰNG** — file ZEN Kaiz FREE không có motion token. Bộ này được chuẩn hoá thêm để đáp ứng yêu cầu "không component nào tĩnh".

## Token
| Loại | Token | Giá trị |
|---|---|---|
| Thời lượng | `--transition-duration-zen-instant` · `--transition-duration-zen-fast` · `--transition-duration-zen-base` · `--transition-duration-zen-slow` · `--transition-duration-zen-slower` | 120 · 200 · 300 · 450 · 600ms |
| Easing | `ease-zen-standard` · **`ease-zen-smooth`** · `ease-zen-exit` | màu · **trượt mượt mặc định** (giảm tốc, không vượt) · thoát |
| Easing nảy (chỉ cảnh báo) | `ease-zen-emphasized` · `ease-zen-spring` · `ease-zen-bounce` | 3 đường spring CSS `linear()` vượt 4 · 16 · 30% — giữ lại, CHỈ dùng cho `warning` / `negative` |
| Keyframe | `animate-zen-fade-in/out` · `scale-in/out` · `slide-up/down/in-right` · `sheet-up` · `pop` · `shake` · `spin` · `shimmer` · `float` · `indeterminate` · `ping` | định nghĩa ở `globals.css` — tất cả trượt mượt, không nảy |
| Keyframe nảy (chỉ cảnh báo) | `animate-zen-pop-bounce` · `animate-zen-squash-soft` · `animate-zen-squash` · `animate-zen-squash-strong` | pop kiểu thạch + squash & stretch |
| Tiện ích | `pressable` | ấn xuống co đều `scale(0.97)` trong 120ms, nhả ra trượt mượt về 1 trong 300ms `ease-zen-smooth` |

> **2026-12-03 — Tạm bỏ bounce.** Mặc định mọi chuyển động `transform` dùng `ease-zen-smooth` (trượt mượt). Token nảy vẫn giữ nhưng chỉ dùng cho trường hợp **cảnh báo** (Toast / AlertBanner / InlineMessage loại `warning` · `negative`: icon `animate-zen-pop-bounce`).

## Quy tắc chọn
| Tình huống | Thời lượng | Easing |
|---|---|---|
| Đổi màu nền / chữ / viền | fast 200 | standard |
| Hover nâng card, phóng icon | base 300 – slow 450 | smooth |
| Ấn / nhả control | `pressable` (120 xuống · 300 lên) | standard → smooth |
| Xuất hiện (dropdown, tooltip, toast, modal) | slow 450 | smooth (`animate-zen-scale-in`, `animate-zen-slide-up`) |
| Biến mất | fast 200 | exit |
| Trượt indicator / thumb / tab / knob | slow 450 | smooth |
| Sheet, drawer, đổi layout | slower 600 | smooth |
| Phản hồi thành công (check, badge số) | base 300 | `animate-zen-pop` (mượt) |
| **Cảnh báo** (warning / negative xuất hiện) | slow 450 | `animate-zen-pop-bounce` / `ease-zen-bounce` |
| Lỗi nhập liệu | 480 | shake (5 nhịp tắt dần) |

- Cú pháp Tailwind: `transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard` · `transition-transform duration-(--transition-duration-zen-slow) ease-zen-smooth` · `animate-zen-scale-in`.
- KHÔNG dùng `ease-zen-spring` / `ease-zen-emphasized` / `ease-zen-bounce` / `animate-zen-squash*` / `animate-zen-pop-bounce` ngoài trường hợp cảnh báo.
- Khi dùng nảy cho cảnh báo: tối thiểu `--transition-duration-zen-base`; phần tử nảy không được vượt ra ngoài khung chứa; chỉ nảy `transform`.
- Class `transition` không ghi duration → mặc định `--transition-duration-zen-base` + `ease-zen-standard` (đã set `--default-transition-*`).
- Animate `transform` / `opacity` (rẻ). Chiều cao động → kỹ thuật `grid-template-rows: 0fr → 1fr` (Accordion).
- `prefers-reduced-motion: reduce` → global ép 1ms, không cần xử lý riêng.

## Animation
Trang này chính là demo: bấm **Chạy thử / Phát lại**.

## @Easing Easing
6 đường cong — bóng chạy cùng thời lượng 600ms để so sánh. `ease-zen-smooth` là mặc định; 3 đường spring/bounce chỉ cho cảnh báo.

## @Duration Thời lượng
5 bậc thời lượng và khi nào dùng.

## @Keyframes Keyframe có sẵn
Dùng thẳng class `animate-*`.
