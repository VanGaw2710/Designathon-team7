---
ten: Stack
tang: recipe-structure
vai_tro: Xếp con theo 1 trục ngang hoặc dọc với khoảng cách chuẩn (none tới xl), căn, tràn xuống dòng, kẻ giữa các con.
muc: nhap
slug: stack
level: Molecule
group: Components
order: 111
figma: Auto layout của Figma — dựng theo thang khoảng cách 4px (plan-zen Z6)
status: DỰNG
keywords: xếp dọc, xếp ngang, khoảng cách, căn hàng, stack, auto layout, flex, spacing
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Stack: xếp các phần tử theo một trục ngang hoặc dọc với khoảng cách chuẩn."
aid_usage: Chọn direction và gap theo thang none, xs, sm, md, lg, xl thay vì tự viết class flex và gap. Bật wrap cho nhóm tag hoặc nút có thể tràn, divider khi cần đường kẻ giữa các con. Bố cục 2 chiều nhiều cột thì dùng Grid.
aid_use_when:
  - "Xếp tiêu đề, mô tả và hàng nút trong một thẻ"
  - "Nhóm tag tràn xuống dòng"
  - "Danh sách mục dọc có đường kẻ giữa"
aid_dont:
  - text: "Lưới nhiều cột co giãn"
    use: "layout-grid"
  - text: "Nhóm nút dính liền nhau"
    use: "button-group"
aid_keywords:
  - "xếp dọc"
  - "xếp ngang"
  - "khoảng cách"
  - "stack"
  - "auto layout"
  - "spacing"
aid_anatomy:
  - part: "Container"
    desc: "Khung flex theo direction, gap theo thang 4px."
  - part: "Divider"
    desc: "Đường kẻ mảnh tự chèn giữa các con khi bật divider."
---
## Import
```tsx
import { Stack } from '@zen/recipes/structure/stack/Stack';
```

## Anatomy
`Container` (flex) › con · `Divider` (khi `divider`).

## Thang gap
| gap | none | xs | sm | md | lg | xl |
|---|---|---|---|---|---|---|
| Class | `gap-0` | `gap-1` | `gap-2` | `gap-4` | `gap-6` | `gap-8` |
| Dùng | dính | icon + chữ | nhóm nút | trong thẻ | giữa khối | giữa phần lớn |

`align` mặc định: dọc = `stretch`, ngang = `center`.

## Token naming
| Phần | Class |
|---|---|
| Divider | `bg-(color:--zen-border-color-neutral_pale)` (h-px / w-px) |

## Do / Don't
- **Do:** lồng Stack (dọc ngoài, ngang trong) thay vì margin lẻ.
- **Don't:** dùng Stack cho lưới nhiều cột — Grid.

## @Demo UI Demo
Thẻ luồng: dọc md, hàng tag xs, nút sm đẩy phải.

## @Gaps Biến thể · Thang gap

## @Options Biến thể · Wrap · Divider
