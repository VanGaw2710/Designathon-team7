---
ten: Table
tang: foundation
vai_tro: Bảng dữ liệu tĩnh — caption, hàng tiêu đề, ô căn số, density, kẻ xen kẽ, dính header, cuộn ngang khi khung hẹp.
muc: nhap
slug: table
level: Molecule
group: Components
order: 97
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: bảng, bảng dữ liệu, hàng, cột, ô, tiêu đề cột, table, data grid, rows, columns
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0 (Table F)
aid_type: main
aid_summary: "Table: bảng tĩnh gồm caption, hàng tiêu đề và ô, cuộn ngang khi khung hẹp."
aid_usage: Ghép Table với TableHeader, TableBody, TableRow, TableHeaderCell và TableCell, luôn truyền caption. Cột số dùng numeric để căn phải và thẳng cột. Cần tìm, sắp xếp, chọn hàng hay phân trang thì dùng Data Table.
aid_use_when:
  - "Bảng so sánh vài dòng số liệu trong tài liệu"
  - "Danh sách file có cột dung lượng và ngày cập nhật"
  - "Bảng nhiều cột số theo tháng, cần cuộn ngang"
aid_dont:
  - text: "Bảng cần tìm kiếm, sắp xếp, chọn hàng hoặc phân trang"
    use: "data-table"
  - text: "Danh sách một cột có ảnh đại diện và mô tả"
    use: "list"
aid_keywords:
  - "bảng"
  - "bảng dữ liệu"
  - "cột"
  - "hàng"
  - "table"
  - "rows"
  - "columns"
aid_anatomy:
  - part: "Scroll Region"
    desc: "Khung cuộn có viền bo góc, Tab vào được để cuộn ngang bằng phím."
  - part: "Caption"
    desc: "Tên bảng, hiện trên bảng hoặc chỉ cho trình đọc màn hình."
  - part: "Header Cell"
    desc: "Ô tiêu đề cột nền Surface Alt, có nút và icon chiều khi truyền sortDirection."
  - part: "Row"
    desc: "Hàng dữ liệu, nền hover khi interactive, nền accent nhạt khi selected."
  - part: "Cell"
    desc: "Ô dữ liệu, căn theo align, numeric căn phải và số thẳng cột."
---
## Import
```tsx
import { Table, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '@zen/foundation/table/Table';
```

## Anatomy
`div[role=region]` (cuộn, viền) › `table.group/table[data-density]` › `caption` · `thead` · `tbody` › `tr` › `th` / `td`.
Padding ô đọc `data-density` của bảng (không context) — compact `py-1.5` (hàng ≈ 28) · default `py-2.5` (≈ 36) · relaxed `py-4` (≈ 48).

## Props
| Component | Prop | Ghi chú |
|---|---|---|
| `Table` | `caption` (bắt buộc) · `captionSide` `top` / `hidden` · `density` · `striped` · `bordered` (true) · `stickyHeader` | Chiều cao cuộn dọc đặt qua `className` (vd `max-h-72`) |
| `TableRow` | `selected` · `interactive` · `dataId` | |
| `TableHeaderCell` | `align` · `sortDirection` `asc`/`desc`/`none` · `onSort` | Có `sortDirection` → nút + `aria-sort` |
| `TableCell` | `align` · `numeric` · `nowrap` | `numeric` = phải + `tabular-nums` |

## Token naming
| Phần | Class |
|---|---|
| Khung | `zen-bg-layer-2 zen-border-neutral_pale rounded-zen-md` |
| Header | `zen-bg-layer-2_alt text-zen-body_sm font-zen-semibold zen-object-primary` |
| Kẻ hàng | `border-b zen-border-neutral_pale` |
| Xen kẽ · hover · chọn | `zen-bg-neutral_pale` · `zen-bg-neutral_flat_hover` · `zen-bg-brand-primary_subtle` |

## Do / Don't
- **Do:** luôn có `caption` — trình đọc màn hình đọc tên bảng.
- **Do:** `striped` chỉ cho bảng nhiều cột số; bảng ít dòng chỉ cần kẻ hàng.
- **Don't:** dựng sắp xếp / lọc / chọn hàng trên Table trong màn — dùng `DataTable`.

## @Demo UI Demo
Tài liệu dự án — caption hiện, cột số căn phải, tên file không xuống dòng.

## @Density Biến thể · Density
compact · default · relaxed.

## @Scroll Biến thể · Xen kẽ · dính header · cuộn ngang
12 cột số trong khung 32rem — cuộn ngang, header dính khi cuộn dọc.
