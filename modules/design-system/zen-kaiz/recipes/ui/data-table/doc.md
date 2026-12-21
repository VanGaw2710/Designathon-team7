---
ten: Data Table
tang: recipe-ui
vai_tro: Bảng có thao tác trên Table Foundation — tìm lọc không dấu, sắp xếp cột, chọn hàng + thao tác hàng loạt, phân trang, đang tải, lỗi, rỗng, không có kết quả.
muc: nhap
slug: data-table
level: Organism
group: Components
order: 98
figma: Không có trong file FREE — dựng theo token, ghép Table · Checkbox · TextField · Pagination · EmptyState (plan-zen Z4)
status: DỰNG
keywords: bảng dữ liệu, sắp xếp cột, lọc bảng, chọn nhiều hàng, phân trang bảng, thao tác hàng loạt, data table, sortable table, bulk actions
nguon: plan-zen Z4 lô 3 (2026-12-14) — research-zen-gap P0 (Table U)
aid_type: main
aid_summary: "Data Table: bảng có tìm kiếm, sắp xếp, chọn hàng, phân trang và đủ trạng thái tải, lỗi, rỗng."
aid_usage: Truyền rows, columns và getRowId, mỗi cột khai cell để vẽ ô và sortable khi cần sắp xếp. Bật search cho ô tìm, selectable kèm bulkActions cho thao tác hàng loạt, pageSize khi danh sách dài. Truyền loading, error kèm onRetry và empty theo trạng thái tải dữ liệu.
aid_use_when:
  - "Quản lý danh sách tài liệu dự án có tìm và xoá nhiều"
  - "Danh sách ghi chú QC sắp xếp theo ngày, phân trang"
  - "Bảng bên trái, bấm hàng mở chi tiết bên phải"
aid_dont:
  - text: "Bảng tĩnh vài dòng trong tài liệu"
    use: "table"
  - text: "Danh sách chọn người có ảnh đại diện"
    use: "list"
aid_keywords:
  - "bảng dữ liệu"
  - "sắp xếp cột"
  - "lọc bảng"
  - "chọn nhiều hàng"
  - "phân trang"
  - "data table"
  - "sortable table"
  - "bulk actions"
aid_anatomy:
  - part: "Toolbar"
    desc: "Ô tìm bên trái và slot toolbar bên phải cho bộ lọc thêm."
  - part: "Bulk Bar"
    desc: "Thay toolbar khi có hàng được chọn, hiện số hàng, bulkActions và nút Bỏ chọn."
  - part: "Table"
    desc: "Table Foundation với cột ô chọn đầu hàng và tiêu đề cột sắp xếp được."
  - part: "State Row"
    desc: "Một hàng phủ cả bảng cho lỗi, chưa có dữ liệu hoặc lọc không ra kết quả."
  - part: "Pagination"
    desc: "Phân trang dạng inline dưới bảng khi có pageSize."
---
## Import
```tsx
import { DataTable, type DataTableColumn } from '@zen/recipes/ui/data-table/DataTable';
```

## Props API
| Prop | Kiểu | Ghi chú |
|---|---|---|
| `rows` · `columns` · `getRowId` · `caption` | | `caption` cho trình đọc màn hình (`showCaption` để hiện) |
| `columns[].cell` · `.value` | `(row) => ReactNode` · `(row) => string \| number \| Date` | `value` dùng sắp xếp + lọc, mặc định `row[key]` |
| `columns[].sortable` · `.searchable` · `.numeric` · `.nowrap` · `.className` | | `searchable` mặc định true |
| `search` | `boolean \| string` | Chuỗi = placeholder. Lọc bỏ dấu |
| `toolbar` | `ReactNode` | Bộ lọc thêm — cha tự lọc `rows` |
| `selectable` · `selected` · `onSelectedChange` · `bulkActions` | | Không truyền `selected` = tự giữ state |
| `defaultSort` | `{ key, direction }` | Bấm cột: tăng → giảm → bỏ |
| `pageSize` · `pageSizeOptions` | | Không có = hiện hết |
| `onRowClick` · `activeRowId` | | List–detail |
| `loading` · `error` · `onRetry` · `empty` | | |
| `density` · `striped` · `stickyHeader` · `tableClassName` | | Từ Table |
| `dataId` | `'data-table'` | `-search` `-col-{key}` `-row-{id}` `-check-{id}` `-check-all` `-bulk` `-pagination` `-retry` |

## Hành vi
- Đổi từ khoá / sắp xếp / số dòng → về trang 1. Giá trị rỗng luôn xếp cuối, chữ so theo `vi` (số trong chữ so như số).
- Chọn tất cả = mọi hàng đang khớp bộ lọc (mọi trang); ô đầu bảng ở trạng thái gạch ngang khi chọn 1 phần.
- Lọc không ra → hàng "Không có kết quả" + nút Xoá từ khoá (khác `empty` = chưa có dữ liệu).

## Token naming
| Phần | Class |
|---|---|
| Thanh chọn | `zen-bg-brand-primary_subtle rounded-zen-md` · chữ `zen-object-brand-primary_strong` |
| Bảng | xem Table |
| Skeleton | `Skeleton` sm, cột số căn phải |

## Do / Don't
- **Do:** thao tác xoá hàng loạt dùng `level="danger"` và báo số hàng trong nút.
- **Do:** hàng bấm được (`onRowClick`) vẫn cần 1 link / nút trong hàng cho người dùng phím.
- **Don't:** phân trang khi dưới ~20 hàng — để hiện hết.

## @Demo UI Demo
Gõ "bien ban" (không dấu) · bấm "Người sửa" để sắp xếp · chọn hàng → Xoá · chip lọc loại · 5 dòng / trang.

## @States Biến thể · Đang tải · Lỗi · Rỗng
## @RowClick Biến thể · Bấm hàng mở chi tiết
