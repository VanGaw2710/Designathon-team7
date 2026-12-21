---
ten: Input
tang: foundation
vai_tro: Ô nhập liệu — Text Field, Select Field, Text Area với 4 size và đủ 9 state Figma (focus, lỗi, chỉ đọc, disabled).
muc: chot
slug: input
level: Molecule
order: 23
figma: Input › Input/Text-Field · Input/Select-Field · Input/Text-Area · .Primitives/Input/Field-Only
keywords: ô nhập, ô nhập liệu, nhập chữ, số điện thoại, đăng nhập, email, mật khẩu, họ tên, địa chỉ, báo lỗi dưới ô, chọn từ danh sách, ghi chú nhiều dòng, form, text field, select, dropdown, textarea, input
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Input · content/components/input.md
aid_type: main
aid_summary: Input: ô nhập liệu và ô chọn trong biểu mẫu, để người dùng điền thông tin hoặc chọn giá trị có sẵn.
aid_usage: Luôn đặt label trên ô và dùng placeholder để gợi ý. Dùng SelectField cho danh sách giá trị định sẵn, TextArea cho nội dung nhiều dòng. Kiểm tra khi người dùng rời ô hoặc gửi biểu mẫu, rồi dùng error để nói cách sửa.
aid_use_when:
  - "Nhập họ tên và số điện thoại nhận hàng"
  - "Chọn tỉnh hoặc thành phố trong biểu mẫu địa chỉ"
  - "Viết ghi chú cho người giao hàng"
aid_dont:
  - text: "Tìm sản phẩm theo từ khoá kèm gợi ý hoặc lịch sử tìm kiếm"
    use: "search-bar"
  - text: "Chọn một trong vài phương thức giao hàng cần hiện hết để so sánh"
    use: "radio"
aid_keywords:
  - "ô nhập"
  - "nhập liệu"
  - "ô điền"
  - "hộp chọn"
  - "biểu mẫu"
  - "input"
  - "text field"
  - "select field"
  - "textarea"
  - "form field"
aid_not_props:
  - "Hover"
  - "Focused"
  - "Typing"
  - "Inputted"
aid_anatomy:
  - part: "Label"
    desc: "Tên trường lấy từ label. Prop required hiện dấu bắt buộc, còn TextArea hiện bộ đếm khi bật showCount và có maxLength."
  - part: "Field"
    desc: "Khung bao quanh ô nhập hoặc nút mở danh sách chọn."
  - part: "Leading Icon / Prefix"
    desc: "Phần đầu ô. leadingIcon hiện biểu tượng trong TextField và SelectField, còn prefix thêm nội dung cố định trước giá trị trong TextField."
  - part: "Content"
    desc: "Vùng hiển thị nội dung nhập, lựa chọn hiện tại hoặc placeholder khi chưa có giá trị."
  - part: "Clear"
    desc: "Nút xoá của TextField xuất hiện khi bật clearable, có value và ô chỉnh sửa được. Nút gọi onClear."
  - part: "Trailing / Suffix"
    desc: "Phần cuối ô, có thể hiện suffix hoặc nút hiện mật khẩu của TextField, hay biểu tượng mở danh sách của SelectField."
  - part: "Help Text"
    desc: "Dòng dưới ô, ưu tiên error, rồi success nếu có hỗ trợ, sau đó đến helpText."
---
## Import
```tsx
import { TextField, SelectField, TextArea, Field } from '@zen/foundation/input/Input';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Nền | `Input/Background/{Default,Hover,Focused}` (= Neutral/Pale) | `--zen-bg-color-input[-hover/-focused]` |
| Viền mặc định | `Input/Border/{Default,Hover}` (trong suốt) | `--zen-border-color-input` |
| Viền focus (trong) | `Color/Focus/Neutral/Solid` 1px | `zen-border-focus-neutral` |
| Vòng focus (ngoài) | `Color/Border/Active/Neutral/Subtle` 3px OUTSIDE | `shadow-[0_0_0_3px_var(--zen-border-color-selected-neutral_subtle)]` |
| Viền lỗi | `Color/Border/Negative/Solid/Default` | `zen-border-error` |
| Read-only | bỏ nền + `Color/Border/Neutral/Subtle` | `zen-border-neutral_subtle` |
| Hiệu ứng | Effect style `Effect/Input` (inner shadow 3 + 1) | `shadow-zen-input` |
| Cao | `Input/Size/{Small,Medium,Large,XLarge}` 32/40/48/56 (Compact) | `--input-{sm,md,lg,xl}-h` |
| Padding | `Input/Spacing/{Size}/{Horizontal,Vertical}-Padding` | `--spacing-zen-input-x_md` · `--spacing-zen-input-y_md` |
| Gap trong / ngoài | `Inside-Field-Gap` 8 · `Outside-Field-Gap` 8 (sm 4) | `--spacing-zen-input-gap-inner_md` · `--spacing-zen-input-gap-outer_md` |
| Bo góc | `Corner-Radius/Input/{Size}` 8/12/16/16 (Rounded) | `rounded-input-{sm,md,lg,xl}` |
| Text Area cao | `Text-Area/Size/{Small,Medium,Large}` 96/112/144 | `--text-area-{sm,md,lg}-h` |
| Placeholder | `Color/Content/Placeholder` | `placeholder:zen-object-placeholder` |
| Label / Help | `Body/Small` Medium / Regular | `text-zen-body_sm` |

## Anatomy
`Label` (+ `*` bắt buộc, + bộ đếm) → `Field` [Leading icon/prefix · Content · Clear · Trailing/suffix] → `Help-Text` (Neutral · Negative · Positive).

## State (9 state Figma)
| State | Hiển thị |
|---|---|
| Default | nền Pale, không viền |
| Hover | nền Pale/Hover |
| Focused / Typing | viền trong Focus/Neutral/Solid + vòng ngoài 3px |
| Inputted | như Default, có giá trị (+ nút xoá nếu `clearable`) |
| Read-Only | không nền, viền Neutral/Subtle, icon khoá |
| Disabled | chữ Content/Disabled, không hover |
| Inputted-Error / Blank-Error | viền Negative/Solid, help text đỏ có icon |

## Animation
- Nền/viền/vòng focus `200ms ease-zen-standard`.
- Chuyển sang lỗi: field **rung** 360ms (Web Animations API); help text **trượt xuống** + fade.
- Nút xoá & icon mắt mật khẩu **pop**. Select: chevron xoay 180° `ease-zen-smooth`, danh sách **scale-in** từ trên, dấu check pop.

## Do / Don't
- **Do:** luôn có `label` (không dùng placeholder thay label). Lỗi phải nói cách sửa: "Số điện thoại cần 10 số".
- **Do:** form mobile dùng `md`/`lg`; `inputMode` đúng (`numeric`, `tel`, `email`).
- **Don't:** báo lỗi khi người dùng đang gõ lần đầu — validate khi blur/submit.
- **Don't:** dùng `<select>` native cho select có icon/mô tả — dùng `SelectField`.

## A11y
Label (component `Label`) gắn `htmlFor`; lỗi đặt `aria-invalid`. Select chọn nhiều có `aria-multiselectable`. Select là `role="combobox"` + `listbox`, bàn phím ↑↓ Enter Esc.

## @Demo UI Demo
Form thông tin nhận hàng: họ tên, số điện thoại (validate khi blur → rung + báo lỗi), tỉnh/thành (Select), ghi chú (Text Area có đếm ký tự).

## @States Biến thể · State
Default · Focused (click vào) · Inputted · Read-Only · Disabled · Error · Success.

## @Sizes Biến thể · Size
sm 32 · md 40 · lg 48 · xl 56 (Compact). Đổi Density → +8px mỗi size.

## @SelectMulti Biến thể · Select nhiều + nhóm
`multiple` → danh sách giữ mở, trigger hiện "A, B" / "n mục đã chọn" · `group` trên option → tiêu đề nhóm. Gõ để lọc danh sách dài → `Combobox`.

## @TextAreaRows Biến thể · Text Area tự giãn
`autoResize` + `minRows` / `maxRows` (quá thì cuộn) · `resize="none"` khoá kéo góc · lỗi · disabled.

## @Types Biến thể · Loại field
Leading icon (tìm kiếm), prefix/suffix (+84, đ), mật khẩu (hiện/ẩn), Select có icon + mô tả, Text Area.
