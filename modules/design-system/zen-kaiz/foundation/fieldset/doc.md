---
ten: Fieldset
tang: foundation
vai_tro: Nhóm các control cùng 1 câu hỏi dưới 1 legend — mô tả và lỗi ở cấp nhóm, khoá cả nhóm, xếp ngang hoặc dọc.
muc: nhap
slug: fieldset
level: Molecule
group: Components
order: 110
figma: Không có trong file FREE — dựng theo token (plan-zen Z6)
status: DỰNG
keywords: nhóm ô nhập, nhóm lựa chọn, lỗi cả nhóm, tiêu đề nhóm, fieldset, legend, field group, checkbox group
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Fieldset: nhóm các control cùng một câu hỏi dưới một legend, kèm mô tả và lỗi cấp nhóm."
aid_usage: Bọc nhóm Checkbox, Radio hoặc cặp ô liên quan, truyền legend là câu hỏi của nhóm. Lỗi thuộc cả nhóm như chưa chọn mục nào thì truyền error cho Fieldset, lỗi của 1 ô thì để ở ô đó. Bật disabled để khoá mọi control bên trong cùng lúc.
aid_use_when:
  - "Nhóm Checkbox chọn kênh nhận thông báo, bắt buộc chọn ít nhất 1"
  - "Cặp ô ngày bắt đầu và ngày kết thúc"
  - "Khoá cả nhóm quyền khi người dùng không đủ quyền sửa"
aid_dont:
  - text: "Chia form dài thành các phần có tiêu đề"
    use: "form"
  - text: "Một ô nhập đơn có nhãn"
    use: "label"
aid_keywords:
  - "nhóm ô nhập"
  - "lỗi cả nhóm"
  - "tiêu đề nhóm"
  - "fieldset"
  - "legend"
  - "field group"
aid_anatomy:
  - part: "Legend"
    desc: "Tên nhóm, có dấu sao khi bắt buộc, trình đọc màn hình đọc kèm mỗi ô."
  - part: "Description"
    desc: "Mô tả cấp nhóm, gắn aria-describedby."
  - part: "Controls"
    desc: "Các control xếp dọc hoặc ngang tràn xuống dòng."
  - part: "Group Error"
    desc: "Dòng lỗi đỏ có icon ở cuối nhóm, trượt xuống khi xuất hiện."
---
## Import
```tsx
import { Fieldset } from '@zen/foundation/fieldset/Fieldset';
```

## Anatomy
`fieldset` (native — `disabled` khoá mọi control con) › `Legend` · `Description` · `Controls` · `Group Error`.

## Fieldset hay FormSection
| | Fieldset | FormSection |
|---|---|---|
| Gom | các lựa chọn của **1 câu hỏi** | nhiều **ô khác nhau** cùng chủ đề |
| Lỗi | cấp nhóm | mỗi ô tự báo |
| Bố cục | dọc / ngang | 1 / 2 cột |

## Token naming
| Phần | Class |
|---|---|
| Legend | `text-zen-body_md font-zen-medium zen-object-primary` |
| Description | `text-zen-body_sm zen-object-tertiary` |
| Group Error | `text-zen-body_sm zen-object-error_subtle` |

## Do / Don't
- **Do:** legend là câu hỏi ngắn ("Kênh nhận thông báo").
- **Don't:** lồng Fieldset quá 1 cấp.

## @Demo UI Demo
Bấm Lưu khi chưa chọn kênh → lỗi cấp nhóm.

## @Variants Biến thể · Ngang · Disabled · Ẩn legend
