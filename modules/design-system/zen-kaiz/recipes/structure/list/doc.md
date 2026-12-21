---
ten: List
tang: recipe-structure
vai_tro: Khung gom các List Item — tiêu đề nhóm, chọn 1 hoặc nhiều hàng, kẻ dòng, đang tải, rỗng, phím mũi tên giữa các hàng.
muc: nhap
slug: list
level: Organism
group: Components
order: 90
figma: Không có trong file FREE — dựng theo token, hàng dùng List Item (plan-zen Z4)
status: DỰNG
keywords: danh sách, nhóm danh sách, chọn nhiều, danh sách chọn, danh sách rỗng, list, list group, selectable list, contained list
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "List: khung gom nhiều hàng List Item thành một danh sách có nhóm, chọn hàng, trạng thái đang tải và rỗng."
aid_usage: Truyền mảng items, mỗi hàng có id, title và các slot leading, trailing, group. Chọn selection single hoặc multiple khi danh sách là một lựa chọn, để none kèm onItemClick khi bấm hàng là mở chi tiết. Truyền loading khi chờ dữ liệu và empty với EmptyState khi cần hướng dẫn bước tiếp theo.
aid_use_when:
  - "Chọn nhiều người duyệt từ danh sách thành viên chia theo nhóm"
  - "Danh sách màn của một luồng kèm trạng thái dựng"
  - "Danh sách ghi chú QC có trạng thái rỗng"
aid_dont:
  - text: "Một hàng đơn lẻ trong bố cục khác"
    use: "list-item"
  - text: "Cấu trúc nhiều cấp mở gấp"
    use: "tree-view"
aid_keywords:
  - "danh sách"
  - "chọn nhiều"
  - "nhóm danh sách"
  - "list"
  - "selectable list"
  - "list group"
aid_anatomy:
  - part: "Group Label"
    desc: "Tiêu đề nhóm, lấy từ trường group của hàng đầu tiên trong nhóm."
  - part: "Row"
    desc: "Một List Item; selected tô nền Accent Subtle và thêm dấu check ở cuối."
  - part: "Divider"
    desc: "Đường mảnh giữa các hàng khi bật divided."
  - part: "Loading"
    desc: "Các hàng skeleton thay cho items khi loading."
  - part: "Empty"
    desc: "Nội dung khi không có hàng, mặc định một dòng chữ, thường thay bằng EmptyState."
---
## Import
```tsx
import { List, type ListRow } from '@zen/recipes/structure/list/List';
```

## Anatomy
`Group Label` → `Row` (List Item) · `Divider` — hoặc `Loading` (skeleton) — hoặc `Empty`.

## Chọn hàng
| `selection` | Bấm hàng | `value` |
|---|---|---|
| `none` (mặc định) | gọi `onItemClick(id)` nếu có, không thì hàng tĩnh | — |
| `single` | chọn 1 | `string` |
| `multiple` | bật / tắt từng hàng | `string[]` |

## Token naming
| Phần | Class |
|---|---|
| Hàng | theo List Item (`zen-bg-neutral_flat` · hover · `zen-bg-selected`) |
| Dấu check | `IconCheckCircleSolid` `zen-object-brand-primary` `animate-zen-pop` |
| Tiêu đề nhóm | `text-zen-body_sm font-zen-medium zen-object-tertiary` |
| Đường kẻ | `divide-y divide-(color:--zen-border-color-neutral_pale)` |

## Do / Don't
- **Do:** hàng tạm không chọn được → `disabled`, ghi lý do trong subtitle.
- **Do:** danh sách dài → bọc `ScrollArea` có `persistKey`.
- **Don't:** đặt nút trong `trailing` khi cả hàng đang bấm được — 2 vùng bấm lồng nhau.
- **Don't:** dùng List cho dữ liệu nhiều cột — chờ Table (Z4 lô 3).

## A11y
Gốc `role="group"` + `aria-label`, mỗi nhóm là `<ul>` có `aria-label` = tên nhóm. Hàng bấm được là `<button aria-pressed>` (List Item). ↑ ↓ / Home / End đi giữa các hàng bấm được. Đang tải: `aria-busy`.

## @Demo UI Demo
Chọn nhiều người duyệt, chia 2 nhóm, có hàng disabled.

## @Selection Biến thể · Chọn
`single` + `divided` cạnh danh sách tĩnh.

## @States Biến thể · Trạng thái
Đang tải (skeleton) · rỗng mặc định · rỗng có EmptyState.
