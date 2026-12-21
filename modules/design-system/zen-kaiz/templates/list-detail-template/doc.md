---
ten: List–Detail Template
tang: template
vai_tro: Danh sách trái + chi tiết phải — khung rộng 2 cột, khung hẹp 1 cột (chưa chọn hiện danh sách, đã chọn hiện chi tiết kèm nút quay lại).
muc: nhap
slug: list-detail-template
level: Template
group: Components
order: 126
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: danh sách và chi tiết, master detail, list detail, hộp thư, split view
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "List–Detail Template: danh sách bên trái, chi tiết mục đang chọn bên phải."
aid_usage: Truyền List vào list, nội dung mục đang chọn vào detail và selected theo có mục chọn hay không. onBack bỏ chọn để khung hẹp quay về danh sách. empty hiện khi khung rộng chưa chọn mục.
aid_use_when:
  - "Tài liệu dự án, ghi chú QC, hộp thư"
  - "Danh sách dài cần xem nhanh từng mục"
aid_dont:
  - text: "Bảng nhiều cột cần sắp xếp, lọc"
    use: "data-table"
  - text: "Trang tài liệu dài có mục lục"
    use: "docs-template"
aid_keywords:
  - "danh sách và chi tiết"
  - "master detail"
  - "list detail"
  - "hộp thư"
aid_anatomy:
  - part: "List Head"
    desc: "Ô tìm, bộ lọc."
  - part: "List"
    desc: "Cột danh sách cuộn riêng."
  - part: "Back Bar"
    desc: "Nút quay lại, chỉ khung hẹp khi đã chọn."
  - part: "Detail"
    desc: "Chi tiết cuộn riêng, hoặc empty."
---
## Import
```tsx
import { ListDetailTemplate } from '@zen/templates/list-detail-template/ListDetailTemplate';
```

## Anatomy
[`List Head` · `List`] · [`Back Bar` · `Detail`].

## Token naming
| Phần | Class |
|---|---|
| Cột danh sách | `zen-bg-layer-3 border-r zen-border-neutral_pale w-(--zen-size-sidebar-default-width)` |
| Chi tiết | `zen-bg-layer-1` |

## Do / Don't
- **Do:** Ngưỡng theo khung (container `@3xl`), không theo viewport — đặt được trong panel.
- **Do:** Truyền `onBack` để khung hẹp có đường quay lại.
- **Don't:** Ẩn / hiện cột bằng JS đo viewport — template đã làm bằng container query.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Tài liệu dự án — đổi 56rem / 24rem: rộng 2 cột, hẹp 1 cột có nút quay lại.
