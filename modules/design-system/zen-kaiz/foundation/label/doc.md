---
ten: Label
tang: foundation
vai_tro: Tên của 1 trường nhập, gắn với control qua htmlFor — bắt buộc (*), không bắt buộc, mô tả phụ, disabled.
muc: nhap
slug: label
level: Atom
group: Components
order: 80
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: nhãn, tên trường, nhãn ô nhập, bắt buộc, không bắt buộc, label, form label, required, optional
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: element
aid_summary: "Label: tên của một trường nhập, nói cho người dùng biết cần điền gì và trường đó có bắt buộc hay không."
aid_usage: Đặt Label phía trên control và truyền htmlFor trùng id của control. Bật required cho trường bắt buộc, hoặc optional khi phần lớn form đã bắt buộc. Thêm description khi cần giải thích ngắn về định dạng.
aid_use_when:
  - "Đặt tên cho một ô nhập tự dựng không có sẵn label"
  - "Ghi chú trường không bắt buộc trong biểu mẫu dài"
aid_dont:
  - text: "Nhập liệu thông thường đã có sẵn label trong ô"
    use: "input"
aid_keywords:
  - "nhãn"
  - "tên trường"
  - "bắt buộc"
  - "label"
  - "form label"
aid_anatomy:
  - part: "Text"
    desc: "Tên trường lấy từ children, chữ Medium."
  - part: "Indicator"
    desc: "Dấu * đỏ khi required, hoặc chữ mờ không bắt buộc khi optional."
  - part: "Description"
    desc: "Dòng mô tả phụ dưới tên, lấy từ description."
---
## Import
```tsx
import { Label } from '@zen/foundation/label/Label';
```

## Anatomy
`Text` (+ `*` đỏ hoặc "(không bắt buộc)") → `Description` (Body/Small, Content/Neutral/Light).

## Token naming
| Phần | Class |
|---|---|
| Chữ | `text-zen-body_sm` (sm) · `text-zen-body_md` (md) · `font-zen-medium` · `zen-object-primary` |
| Dấu bắt buộc | `zen-object-error_subtle` |
| Không bắt buộc · mô tả | `zen-object-tertiary` |
| Disabled | `zen-object-disabled` |

## Do / Don't
- **Do:** luôn truyền `htmlFor` — bấm vào nhãn sẽ focus ô, trình đọc màn hình đọc đúng tên.
- **Do:** form đa số bắt buộc → chỉ đánh `optional` cho trường phụ (ít nhiễu hơn rắc `*` khắp nơi).
- **Don't:** dùng placeholder thay Label — placeholder biến mất khi gõ.
- **Don't:** bật `required` và `optional` cùng lúc.

## A11y
Dấu `*` có `aria-hidden` + chữ ẩn "(bắt buộc)" cho trình đọc màn hình. `TextField` / `SelectField` / `Combobox` đã dùng Label bên trong.

## @Demo UI Demo
Nhãn tự gắn với ô nhập tự dựng — bấm vào nhãn để focus ô.

## @Variants Biến thể · Trạng thái
Mặc định · bắt buộc · không bắt buộc · có mô tả · disabled · 2 size.
