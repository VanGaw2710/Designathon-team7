---
ten: Kbd
tang: foundation
vai_tro: Hiển thị phím tắt — 1 phím hoặc tổ hợp, nhãn đổi theo hệ điều hành (Cmd trên Mac, Ctrl trên Windows).
muc: nhap
slug: kbd
level: Atom
group: Components
order: 94
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: phím tắt, tổ hợp phím, bàn phím, keycap, kbd, keyboard shortcut, hotkey
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0
aid_type: element
aid_summary: "Kbd: keycap hiển thị phím tắt, một phím hoặc tổ hợp, nhãn theo hệ điều hành."
aid_usage: Truyền keys là một chuỗi hoặc mảng phím, dùng mod cho phím Cmd trên Mac và Ctrl trên máy khác. Đặt cạnh nhãn lệnh trong menu, tooltip hoặc ô tìm kiếm. Trên nền tối dùng tone on-dark.
aid_use_when:
  - "Ghi phím tắt cạnh lệnh trong menu"
  - "Gợi ý phím mở ô tìm kiếm ở cuối ô nhập"
  - "Hướng dẫn phím điều khiển trong tài liệu"
aid_dont:
  - text: "Hiển thị đoạn mã hoặc tên biến trong câu"
    use: "code-block"
  - text: "Nhãn trạng thái hoặc phân loại"
    use: "badge"
aid_keywords:
  - "phím tắt"
  - "tổ hợp phím"
  - "bàn phím"
  - "keycap"
  - "kbd"
  - "keyboard shortcut"
  - "hotkey"
aid_anatomy:
  - part: "Keycap"
    desc: "Ô viền mảnh đáy dày cho từng phím, chứa chữ hoặc glyph Command."
  - part: "Combo"
    desc: "Các keycap xếp liền nhau theo thứ tự trong keys, đọc thành một tổ hợp."
---
## Import
```tsx
import { Kbd } from '@zen/foundation/kbd/Kbd';
```

## Anatomy
`<kbd>` gốc (có `aria-label` cả tổ hợp, vd "Command cộng K") chứa 1 keycap / phím. Keycap: viền `border` + `border-b-2`, chữ Medium.

## Tên phím đặc biệt
| keys | Mac | Windows / khác |
|---|---|---|
| `mod` | glyph Command | Ctrl |
| `alt` · `option` | Option | Alt |
| `shift` · `ctrl` · `enter` · `esc` · `tab` · `space` · `backspace` | chữ | chữ |
| `up` · `down` · `left` · `right` | icon mũi tên | icon mũi tên |

Chữ 1 ký tự tự viết hoa. **Không dùng ký tự ⌘ ⇧ ⌥** (luật icon) — Command là glyph `IconCommandLine` như PanelSearch.

## Token naming
| Phần | Class |
|---|---|
| Keycap neutral | `zen-bg-layer-2 zen-border-neutral_subtle zen-object-secondary` |
| Keycap on-dark | `zen-bg-overlay-white zen-border-overlay_subtle zen-object-onoverlay-dark` |
| Size | sm `h-5 text-zen-caption rounded-zen-xs` · md `h-6 text-zen-body_sm rounded-zen-sm` |

## Do / Don't
- **Do:** dùng `mod` thay vì viết cứng Ctrl / Cmd.
- **Do:** `os="auto"` (mặc định) — server dựng bản Windows, client đổi sang Mac sau khi mount (không lệch hydration).
- **Don't:** dùng Kbd làm nút bấm — chỉ hiển thị.

## @Demo UI Demo
Menu lệnh có phím tắt — mở bằng Mac sẽ thấy glyph Command, Windows thấy Ctrl.

## @Sizes Biến thể · Size × Tone
sm · md × neutral · on-dark; phím mũi tên là icon.

## @Os Biến thể · Theo hệ điều hành
Ép `os="mac"` / `os="other"` để so nhãn.
