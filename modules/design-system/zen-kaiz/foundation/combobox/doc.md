---
ten: Combobox
tang: foundation
vai_tro: Ô gõ để lọc rồi chọn từ danh sách dài — chọn 1 hoặc nhiều (tag), lọc không dấu, đang tải, không có kết quả, bàn phím.
muc: nhap
slug: combobox
level: Molecule
group: Components
order: 85
figma: Không có trong file FREE — dựng theo token Input (plan-zen Z4)
status: DỰNG
keywords: ô gõ chọn, tìm và chọn, chọn nhiều, gắn thẻ, tự hoàn thành, combobox, autocomplete, typeahead, multi select
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Combobox: ô cho người dùng gõ vài chữ để lọc rồi chọn một hoặc nhiều giá trị từ danh sách dài."
aid_usage: Truyền options và value; bật multiple để chọn nhiều, mỗi giá trị thành một tag trong ô. Combobox tự lọc không dấu; muốn gọi API theo từ khoá thì truyền onQueryChange và loading. Danh sách dưới 8 mục không cần gõ thì dùng SelectField trong Input.
aid_use_when:
  - "Chọn tỉnh thành trong danh sách 63 mục"
  - "Gắn nhiều người phụ trách cho một việc"
  - "Tìm và chọn tài liệu theo tên khi danh sách lấy từ máy chủ"
aid_dont:
  - text: "Chọn trong vài giá trị cố định không cần gõ"
    use: "input"
  - text: "Tìm kiếm tự do có lịch sử và gợi ý"
    use: "search-bar"
aid_keywords:
  - "gõ để chọn"
  - "chọn nhiều"
  - "tự hoàn thành"
  - "combobox"
  - "autocomplete"
  - "multi select"
aid_not_props:
  - "Open"
  - "Filtering"
aid_anatomy:
  - part: "Label"
    desc: "Tên trường dùng Label, có dấu bắt buộc khi required."
  - part: "Field"
    desc: "Khung như TextField; chế độ multiple chứa các Tag đã chọn rồi tới ô gõ."
  - part: "Clear"
    desc: "Nút xoá lựa chọn ở chế độ chọn một."
  - part: "Listbox"
    desc: "Danh sách lọc theo từ khoá, có tiêu đề nhóm, trạng thái đang tải và không có kết quả."
---
## Import
```tsx
import { Combobox, foldVi } from '@zen/foundation/combobox/Combobox';
```

## Anatomy
`Label` → `Field` [Leading icon · Tag… (multiple) · Ô gõ · Clear · Chevron] → `Listbox` [Tiêu đề nhóm · Option (icon · nhãn · mô tả · check)] → `Help-Text`.

## Token naming
Dùng chung token của `Input` (vỏ `fieldShell`, `FIELD_SIZE`, `--size-zen-select-item_md`) và `Tag` size `sm`. Danh sách: `glass zen-bg-layer-4 zen-border-layer-4 shadow-zen-popover rounded-zen-2xl`.

## Lọc
- Mặc định tự lọc theo `label` + `description` (khớp tên xếp trước), **không dấu** (`foldVi`: "ha noi" khớp "Hà Nội", "d" khớp "đ")
- Có `onQueryChange` → không tự lọc; tự lọc / gọi API rồi truyền `options` mới + `loading`

## Bàn phím
Gõ / `↓` mở · `↑ ↓` di chuyển (bỏ qua mục disabled) · `Enter` chọn · `Esc` đóng, lần 2 xoá từ khoá · `Backspace` ở ô trống xoá tag cuối (multiple) · `Tab` rời.

## Do / Don't
- **Do:** danh sách ≥ 8 mục hoặc lấy từ máy chủ → Combobox; ít hơn → `SelectField`.
- **Do:** `emptyText` gợi ý bước tiếp: "Không thấy? Kiểm tra lại chính tả".
- **Don't:** bắt người dùng gõ đúng dấu — lọc đã bỏ dấu.

## A11y
Ô gõ `role="combobox"` + `aria-autocomplete="list"` + `aria-activedescendant` trỏ option đang sáng · listbox `aria-multiselectable` khi chọn nhiều · `aria-busy` khi đang tải.

## @Demo UI Demo
Chọn tỉnh / thành (gõ không dấu để lọc).

## @Multiple Biến thể · Chọn nhiều
Gắn người phụ trách — tag trong ô, Backspace xoá tag cuối.

## @States Biến thể · Trạng thái
Đang tải (gọi API giả) · không có kết quả · lỗi · disabled.
