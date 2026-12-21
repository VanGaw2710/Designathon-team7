---
ten: Form
tang: recipe-structure
vai_tro: Khung biểu mẫu — tiêu đề, tóm tắt lỗi bấm nhảy tới ô, nhóm ô (FormSection 1 hoặc 2 cột theo bề rộng khung), hàng nút cuối.
muc: nhap
slug: form
level: Organism
group: Components
order: 99
figma: Không có trong file FREE — dựng theo token, ô nhập dùng Input (plan-zen Z4)
status: DỰNG
keywords: biểu mẫu, form, nhóm ô nhập, tóm tắt lỗi, nút lưu, cài đặt, form layout, fieldset, form actions
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Form: khung bố cục biểu mẫu gồm tiêu đề, tóm tắt lỗi, nhóm ô nhập và hàng nút."
aid_usage: Bọc các FormSection trong Form, ô nhập dùng TextField, SelectField hoặc TextArea có id. Khi gửi lỗi, truyền errors với fieldId trùng id ô để người dùng bấm nhảy tới. Đặt FormActions vào prop actions, bật sticky khi form dài trong Drawer.
aid_use_when:
  - "Trang cài đặt dự án nhiều nhóm thông tin"
  - "Form thêm ghi chú trong Drawer hẹp"
  - "Báo lỗi sau khi bấm Lưu với nhiều ô sai"
aid_dont:
  - text: "Một ô nhập đơn lẻ kèm nhãn và lỗi"
    use: "input"
  - text: "Hỏi xác nhận trước khi xoá"
    use: "modal"
aid_keywords:
  - "biểu mẫu"
  - "nhóm ô nhập"
  - "tóm tắt lỗi"
  - "nút lưu"
  - "form"
  - "fieldset"
  - "form layout"
aid_anatomy:
  - part: "Header"
    desc: "Tiêu đề và mô tả của form."
  - part: "Error Summary"
    desc: "Khối lỗi đầu form, tự nhận focus khi xuất hiện, mỗi dòng nhảy tới ô có id trùng fieldId."
  - part: "Section"
    desc: "FormSection là fieldset có legend, xếp ô 1 cột hoặc 2 cột khi khung form đủ rộng."
  - part: "Full Row"
    desc: "FormFull cho ô chiếm cả hàng trong section 2 cột."
  - part: "Actions"
    desc: "FormActions là hàng nút cuối có kẻ trên, khung hẹp thì xếp dọc full-width."
---
## Import
```tsx
import { Form, FormSection, FormFull, FormActions, type FormErrorItem } from '@zen/recipes/structure/form/Form';
```

## Anatomy
`form.@container` › Header · Error Summary · `FormSection` (fieldset) × n · `actions`.
Ô nhập là Foundation `Input` (Label + help + lỗi + rung) — Form không vẽ lại.

## Bố cục theo bề rộng khung (container query, không theo màn hình)
| Khung form | FormSection `columns={2}` | FormActions |
|---|---|---|
| < 24rem | 1 cột | nút xếp dọc full-width, nút chính (đặt cuối trong code) lên trên |
| 24–36rem | 1 cột | 1 hàng, căn theo `align` |
| ≥ 36rem | 2 cột | 1 hàng |

## Token naming
| Phần | Class |
|---|---|
| Tiêu đề | `text-zen-heading_4 font-zen-semibold zen-object-primary` |
| Tóm tắt lỗi | `zen-bg-error_flat zen-border-error_subtle` · chữ `text-content-negative-*` |
| Legend section | `text-zen-body_lg font-zen-semibold` · section sau kẻ `border-t zen-border-neutral_pale` |
| Hàng nút | `border-t zen-border-neutral_pale pt-4` · sticky nền `zen-bg-layer-2` |

## Do / Don't
- **Do:** lỗi hiện tại ô (prop `error`) **và** ở tóm tắt khi gửi — form dài không phải cuộn tìm.
- **Do:** nút chính đặt cuối trong `FormActions` (phải trên desktop, trên cùng khi xếp dọc).
- **Don't:** dùng `columns={2}` cho ô liên quan theo thứ tự đọc (địa chỉ → phường → quận) — để 1 cột.

## A11y
`FormSection` là `fieldset` + `legend`. Tóm tắt lỗi `role="alert"`, nhận focus khi chuyển từ không lỗi sang có lỗi. `noValidate` mặc định — dùng lỗi của Field thay popup trình duyệt.

## @Demo UI Demo
Bấm Lưu khi trống → tóm tắt 2 lỗi, bấm dòng lỗi nhảy tới ô. Thu khung < 36rem → section về 1 cột.

## @Narrow Biến thể · Khung hẹp (Drawer)
## @Actions Biến thể · Vị trí nút
end · between · start.
