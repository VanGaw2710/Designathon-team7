---
ten: Number Stepper & Slider
tang: foundation
vai_tro: Ô số có nút − / + để tăng giảm từng đơn vị (số lượng, số khách) — giới hạn min / max, có bàn phím.
muc: chot
slug: number-stepper
level: Atom
group: Components
order: 77
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: số lượng, tăng giảm số lượng, nút cộng trừ, chọn số khách, số người, quantity, number stepper, stepper input
nguon: ZEN-KAIZ-DS@f2eced4 atoms/NumberStepper · content/components/number-stepper.md
aid_type: main
aid_summary: Number Stepper & Slider: bộ điều khiển số bằng nút tăng giảm hoặc thanh kéo, để chỉnh một giá trị hay chọn khoảng số có giới hạn.
aid_usage: Truyền value và cập nhật lại qua onChange. Đặt min, max và step theo giới hạn nghiệp vụ. Dùng NumberStepper cho số lượng nhỏ, RangeSlider cho mức hoặc khoảng, và dùng formatValue để hiện đơn vị trên thanh kéo.
aid_use_when:
  - "Tăng giảm số hộp cần mua"
  - "Chỉnh bán kính tìm điểm thu gom"
  - "Lọc điểm thu gom theo khoảng ngân sách"
  - "Đặt mức pin tối thiểu cho bộ lọc"
aid_dont:
  - text: "Nhập chính xác một mức giá lớn bằng bàn phím"
    use: "input"
  - text: "Chọn đúng một phương thức giao hàng từ các phương án có tên"
    use: "radio"
aid_keywords:
  - "số lượng"
  - "tăng giảm số"
  - "nút cộng trừ"
  - "thanh kéo"
  - "khoảng giá"
  - "number stepper"
  - "range slider"
  - "quantity"
  - "spinbutton"
aid_anatomy:
  - part: "Minus"
    desc: "Nút giảm value theo step, bị vô hiệu hoá khi chạm min hoặc khi disabled."
  - part: "Value"
    desc: "Số hiện tại của NumberStepper, kèm đơn vị khi có prop unit."
  - part: "Plus"
    desc: "Nút tăng value theo step, bị vô hiệu hoá khi chạm max hoặc khi disabled."
  - part: "Track"
    desc: "Thanh nền biểu thị toàn dải từ min đến max của RangeSlider."
  - part: "Fill"
    desc: "Phần màu biểu thị đoạn từ min đến giá trị đang chọn hoặc đoạn giữa hai đầu khoảng."
  - part: "Thumb"
    desc: "Nút kéo đặt theo value. RangeSlider hiện hai nút khi value là một cặp số."
  - part: "Value Label"
    desc: "Nhãn nổi trên nút kéo khi rê chuột, lấy nét bằng bàn phím hoặc kéo. Nội dung do formatValue định dạng."
---
## Import
```tsx
import { NumberStepper } from '@zen/foundation/number-stepper/NumberStepper';
import { RangeSlider } from '@zen/foundation/range-slider/RangeSlider';
```

## Props API · NumberStepper
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `value` · `onChange` | `number` · `(n) => void` | — | Controlled, tự kẹp trong min/max |
| `min` · `max` · `step` | `number` | `0` · ∞ · `1` | Nút tự disable ở 2 đầu |
| `unit` | `string` | — | "người", "kg", "hộp" |
| `size` | `'md' \| 'sm'` | `'md'` | md = IconButton sm · sm = IconButton xs |
| `label` | `string` | `'Số lượng'` | Nhãn trình đọc màn hình |
| `disabled` · `dataId` | | `'number-stepper'` | `-minus` `-value` `-plus` |

## Props API · RangeSlider
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `value` · `onChange` | `number \| [number, number]` | — | Cặp → 2 nút kéo, không cho vượt nhau |
| `min` · `max` · `step` | `number` | `0` · `100` · `1` | |
| `label` | `string` | — | Hàng nhãn + giá trị phía trên |
| `formatValue` | `(v) => string` | `String` | `(v) => \`${v} km\`` · `${v.toLocaleString('vi-VN')}đ` |
| `showTicks` | `boolean` | — | Tối đa 11 vạch |
| `marks` | `{ value, label }[]` | — | Vạch có nhãn dưới thanh, bấm nhãn nhảy tới giá trị (Z6) |
| `minDistance` | `number` | `0` | Kép: 2 nút luôn cách nhau ít nhất chừng này (Z6) |
| `onChangeEnd` | `(v) => void` | — | Gọi khi thả chuột / nhả phím — lọc server, lưu (Z6) |
| `disabled` · `dataId` | | `'range-slider'` | `-value` `-thumb-{i}` `-marks` · gốc `data-ds="RangeSlider"` |

## Token naming
| Phần | Class |
|---|---|
| Vỏ stepper | `rounded-zen-pill border zen-border-neutral_subtle zen-bg-layer-2` · nút `IconButton level="tertiary"` |
| Số | `font-zen-bold tabular-nums` |
| Thanh nền / đầy | `zen-bg-neutral_subtle` · `zen-bg-brand-primary` |
| Nút kéo | `size-5 border-2 zen-border-brand-primary zen-bg-layer-2 shadow-zen-action` |
| Nhãn nổi | `zen-bg-neutral zen-object-inverse_strong` |

## Animation
- Stepper: số đổi → `animate-zen-pop`; nút `pressable`.
- Slider: nút kéo hover/kéo/focus phóng `1.1` `ease-zen-smooth` + nhãn giá trị nổi (scale 0.75→1 + fade, mượt); thanh đầy chạy mượt khi bấm/bàn phím, bám tay khi kéo.

## Bàn phím
Stepper (focus ô số): `↑ ↓ PageUp PageDown Home End`. Slider: `← → ↑ ↓` 1 bước · `PageUp PageDown` 10% · `Home End`.

## Do / Don't
- **Do:** số lượng nhỏ (1–20) → Stepper; khoảng liên tục (giá, bán kính) → Slider.
- **Do:** giá trị tiền theo chuẩn VN qua `formatValue` (`2.600.000đ`).
- **Don't:** chọn trong khoảng liên tục (giá, bán kính) → `RangeSlider` · số lớn cần nhập chính xác (số tiền, số điện thoại) → `TextField`.

## @Demo UI Demo
Bộ lọc tìm điểm thu gom: số người, bán kính, khoảng ngân sách.

## @Sizes Biến thể · Size & State
Stepper md / sm / disabled · Slider có vạch / disabled.

## @Slider Biến thể · Slider đơn / kép × vạch nhãn × khoảng tối thiểu
Vạch nhãn bấm được · kép cách nhau ≥ 10 · `onChangeEnd` chỉ báo khi thả.
