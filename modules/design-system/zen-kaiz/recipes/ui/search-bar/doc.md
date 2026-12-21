---
ten: Search Bar
tang: recipe-ui
vai_tro: Ô tìm kiếm có gợi ý theo từ khoá, lịch sử tìm gần đây, nút xoá nhanh, đang tìm / không có kết quả, slot cuối và giữ từ khoá khi đổi pane — điều khiển bằng phím mũi tên.
muc: chot
slug: search-bar
level: Molecule
group: Components
order: 72
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: ô tìm kiếm, tìm sản phẩm, gợi ý tìm kiếm, lịch sử tìm kiếm, tìm gần đây, từ khoá, search bar, search box, autocomplete, combobox
nguon: ZEN-KAIZ-DS@f2eced4 molecules/SearchBar · content/components/search-bar.md
aid_type: main
aid_summary: Search Bar: ô nhập từ khoá kèm danh sách gợi ý, giúp tìm nội dung hoặc chọn lại lượt tìm gần đây.
aid_usage: Quản lý value và onChange ở component cha, lọc suggestions theo từ khoá và thêm category nếu gợi ý thuộc nhiều nhóm. Truyền recentSearches để hiện lượt tìm gần đây khi ô trống. Đặt Empty State trong vùng kết quả nếu không tìm thấy mục khớp.
aid_use_when:
  - "Tìm sản phẩm theo tên trong cửa hàng"
  - "Gợi ý vé và hoá đơn khi người dùng gõ từ khoá"
  - "Tìm lại từ khoá gần đây khi mở ô tìm kiếm"
aid_dont:
  - text: "Nhập tên hoặc địa chỉ trong biểu mẫu"
    use: "input"
  - text: "Mở danh sách lệnh từ nút ba chấm"
    use: "popover-menu"
aid_keywords:
  - "tìm kiếm"
  - "từ khoá"
  - "gợi ý tìm"
  - "tìm gần đây"
  - "ô tìm"
  - "thanh tìm kiếm"
  - "search bar"
  - "autocomplete"
  - "recent searches"
aid_anatomy:
  - part: "Search Icon"
    desc: "Báo đây là ô tìm kiếm."
  - part: "Input"
    desc: "Nhận từ khoá qua value và onChange, dùng placeholder để gợi ý nội dung cần nhập."
  - part: "Clear Button"
    desc: "Xoá từ khoá hiện tại. Khi loading bật, biểu tượng đang tải thay thế nút này."
  - part: "Listbox"
    desc: "Mở dưới ô nhập, lấy mục từ suggestions hoặc recentSearches tuỳ nội dung ô."
  - part: "Option"
    desc: "Hiện nhãn có phần khớp in đậm và tên nhóm nếu mục có category."
---
## Import
```tsx
import { SearchBar, type SearchSuggestion } from '@zen/recipes/ui/search-bar/SearchBar';
```

## Props API
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `value` · `onChange` | `string` · `(v) => void` | — | Controlled |
| `onSubmit` | `(v) => void` | — | Enter khi không chọn gợi ý |
| `suggestions` | `SearchSuggestion[]` | `[]` | **Cha tự lọc** theo `value` |
| `recentSearches` | `string[]` | `[]` | Hiện khi ô trống |
| `onSelectSuggestion` | `(item) => void` | — | Chọn bằng click hoặc Enter |
| `size` | `'lg' \| 'md' \| 'sm'` | `'md'` | Dùng chung token `--input-*` |
| `loading` | `boolean` | — | Spinner thay nút xoá; có `emptyText` thì danh sách hiện "Đang tìm…" khi chưa có gợi ý |
| `emptyText` | `ReactNode` | — | Đã gõ mà không có gợi ý → 1 dòng báo trong danh sách (Z4 lô 3) |
| `trailing` | `ReactNode` | — | Slot cuối ô: nút bộ lọc, `Kbd` phím tắt (Z4 lô 3) |
| `persistKey` | `string` | — | Giữ từ khoá trong `sessionStorage` (`zen-search:<key>`) — đổi pane / tab quay lại vẫn còn (Z4 lô 3) |
| `placeholder` · `disabled` · `autoFocus` · `label` | | | `label` = `aria-label` |
| `dataId` | `string` | `'search-bar'` | `-input` `-clear` `-list` `-option-{id}` `-empty` `-loading` `-trailing` |

`SearchSuggestion`: `id` · `label` · `category?` · `icon?: IconGlyph`.

## Token naming
| Phần | Class |
|---|---|
| Vỏ | `fieldShell()` + `FIELD_SIZE[size]` của Input (nền, viền, vòng focus giống Input) |
| Danh sách | `glass zen-bg-layer-4 zen-border-layer-4 shadow-zen-popover rounded-zen-md` |
| Phần khớp | `font-zen-bold zen-object-primary` (so khớp bỏ dấu) |

## Animation
- Nút xoá `animate-zen-pop` khi bắt đầu gõ · spinner `animate-zen-spin`.
- Danh sách `animate-zen-scale-in` từ mép trên · item đổi nền `ease-zen-standard`.
- Vỏ focus: viền + vòng 3px chuyển `--transition-duration-zen-fast` (từ Input).

## Bàn phím
`↑ ↓` chọn gợi ý · `Enter` chọn / gửi · `Esc` đóng danh sách, bấm lần 2 xoá từ khoá.

## Do / Don't
- **Do:** lọc gợi ý ở cha (bỏ dấu), tối đa ~8 mục, có `category` khi trộn nhiều loại.
- **Do:** từ khoá không có kết quả → `EmptyState` + nút "Xoá bộ lọc" ở danh sách kết quả bên dưới.
- **Don't:** dùng làm ô nhập form — dùng `Input`.

## @Demo UI Demo
Gõ "ve", "pin", "dien" (không dấu vẫn khớp). Ô trống + focus → lịch sử tìm gần đây.

## @Results Biến thể · Đang tìm · Không có kết quả · Slot cuối
Gõ "prd" → "Đang tìm…" rồi ra kết quả · gõ "xyz" → "Không có tài liệu khớp" · `persistKey` giữ từ khoá khi đổi trang docs rồi quay lại.

## @States Biến thể · Size & State
lg / md / sm · đang tải · disabled.
