---
name: Emphasis Level
order: 9
figma: Emphasis Level
description: Cấp nhấn mạnh bằng độ đậm chữ (400/500/600) và độ dày viền active 2px.
keywords: emphasis nhan manh font weight border active
---
## Token
| Figma | Giá trị | Class |
|---|---|---|
| `Emphasis/Font-Weight/Regular` | 400 | `font-zen-regular` |
| `Emphasis/Font-Weight/Medium` | 500 | `font-zen-medium` |
| `Emphasis/Font-Weight/Bold` | 600 | `font-zen-bold` = `font-zen-semibold` |
| `Emphasis/Border-Weight/Active` | 2 | `border-(length:--zen-size-border-active)` |

## Quy tắc
- Phân cấp bằng **weight + cường độ màu chữ** (strongest/base/light), không dùng nhiều cỡ chữ.
- Viền trạng thái chọn/active (card active, chip secondary chọn, tab indicator) = 2px.

## Animation
Hàng được chọn đổi nền 200ms + co nhấn `pressable`.

## @Levels Các cấp
Bấm để chọn — ví dụ phân cấp trong danh sách.
