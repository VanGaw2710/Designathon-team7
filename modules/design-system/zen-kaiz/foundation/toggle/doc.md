---
ten: Toggle
tang: foundation
vai_tro: Công tắc bật/tắt một cài đặt, có hiệu lực ngay không cần bấm Lưu.
muc: chot
slug: toggle
level: Atom
order: 22
figma: Toggle › Toggle-Button · Toggle · .Primitives/Toggle/Content
keywords: công tắc, bật tắt, bật tắt cài đặt, bật thông báo, toggle, switch, on off
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Toggle · content/components/toggle.md
aid_type: main
aid_summary: Toggle: công tắc hai trạng thái, dùng để bật hoặc tắt một cài đặt có hiệu lực ngay.
aid_usage: Đặt ở hàng cài đặt và dùng label để nói rõ điều gì xảy ra khi bật. Thêm caption nếu cần giải thích phạm vi cài đặt, dùng checked và onChange để cập nhật giá trị khi gạt.
aid_use_when:
  - "Bật thông báo cập nhật đơn hàng từ màn cài đặt"
  - "Tắt thông báo khuyến mãi"
  - "Bật chế độ tối và áp dụng ngay"
aid_dont:
  - text: "Đánh dấu đồng ý điều khoản trước khi gửi biểu mẫu"
    use: "checkbox"
  - text: "Chọn một phương thức thanh toán trong nhóm lựa chọn loại trừ nhau"
    use: "radio"
aid_keywords:
  - "công tắc"
  - "bật tắt"
  - "gạt nút"
  - "nút gạt"
  - "cài đặt"
  - "toggle"
  - "switch"
  - "settings switch"
aid_anatomy:
  - part: "Track"
    desc: "Rãnh công tắc đổi màu theo checked và disabled."
  - part: "Knob"
    desc: "Nút tròn trượt sang trái hoặc phải khi giá trị checked đổi."
  - part: "Label"
    desc: "Tên cài đặt lấy từ label, có thể bấm để đổi trạng thái."
  - part: "Caption"
    desc: "Dòng giải thích dưới nhãn, lấy từ caption."
---
## Import
```tsx
import { Toggle } from '@zen/foundation/toggle/Toggle';
```

## Token naming
| Phần | Token Figma | CSS var |
|---|---|---|
| Track tắt | `Toggle/Bar/Background/Unselected/{Default,Hover,Disabled}` | `--zen-bg-color-toggle-bar[-hover/-disabled]` |
| Track bật | `Toggle/Bar/Background/Seclected/{Default,Disabled}` | `--zen-bg-color-toggle-bar_selected[-disabled]` |
| Knob | `Toggle/Dot/Background/{Unselected,Seclected}-{Default,Disabled}` | `--c-toggle-dot-bg-*` |
| Knob size | `Toggle/Item/Size/{Small,Medium,Large}` (12/16/20 Compact · 16/20/24 Comfortable) | `--toggle-item-size-{sm,md,lg}` |
| Knob shadow | `Shadow/Action/Basic` + viền 0.5 `Border/Neutral/Pale` | `shadow-zen-action ring-[0.5px]` |

## Kích thước
Track = 2 × knob + pad 2 mỗi bên: **sm 28×16 · md 36×20 · lg 44×24** (Compact). Bo `full`.

## Animation
- Knob **trượt** `translate-x` `450ms ease-zen-smooth` (mượt, không nảy).
- Nhấn giữ: knob giãn ngang `scale-x 1.1` (cảm giác "kéo").
- Track đổi màu `300ms ease-zen-standard`. Focus: ring 3px.

## Do / Don't
- **Do:** cài đặt có hiệu lực tức thì (thông báo, dark mode, lưu đăng nhập).
- **Don't:** dùng trong form phải bấm "Gửi" — dùng Checkbox.
- Nhãn mô tả trạng thái BẬT ("Nhận thông báo khuyến mãi"), không viết "Bật/Tắt …".

## A11y
`<input type="checkbox" role="switch">` → Space bật/tắt; screen reader đọc "switch, on/off".

## @Demo UI Demo
Màn cài đặt thông báo: Text-First, nhãn + caption, một mục disabled.

## @Sizes Biến thể · Size
sm / md / lg × tắt / bật.

## @Themes Biến thể · Vị trí nhãn & State
`labelPosition="start"` (Figma Text-First: chữ trước, công tắc phải — danh sách cài đặt) vs `labelPosition="end"` (Toggle-First: công tắc trước — form ngắn). Disabled bật/tắt.
