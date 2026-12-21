---
ten: Layout Grid
tang: recipe-structure
vai_tro: Grid co giãn theo khung chứa (cột cố định hoặc tự lấp theo bề rộng thẻ) và Section — khung khối có tiêu đề, mô tả, nút thao tác, thân.
muc: nhap
slug: layout-grid
level: Organism
group: Components
order: 112
figma: Layout grid của Figma — dựng theo token (plan-zen Z6)
status: DỰNG
keywords: lưới, lưới thẻ, chia cột, khối nội dung, tiêu đề khối, layout grid, section, responsive grid, columns
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Layout Grid: lưới co giãn theo khung chứa và khung khối nội dung có tiêu đề, nút, thân."
aid_usage: Lưới thẻ dùng Grid với minItemWidth để tự lấp số cột, bố cục cố định dùng columns kèm GridItem span cho ô rộng. Bọc mỗi khối nội dung trong Section với title, description, actions, truyền headingLevel đúng thứ tự trang và id khi cần mục lục dẫn tới. Section chỉ là khung, cần nền và viền thì đặt Card bên trong.
aid_use_when:
  - "Lưới thẻ luồng hoặc thẻ tài liệu trong trang Tổng quan"
  - "Dashboard 4 cột có thẻ lớn chiếm 2 cột"
  - "Khối nội dung có tiêu đề kèm nút Xem tất cả"
aid_dont:
  - text: "Xếp theo 1 trục ngang hoặc dọc"
    use: "stack"
  - text: "Khung có nền, viền, bóng"
    use: "card"
  - text: "Nhóm ô nhập trong form"
    use: "form"
aid_keywords:
  - "lưới thẻ"
  - "chia cột"
  - "khối nội dung"
  - "layout grid"
  - "section"
  - "responsive grid"
aid_anatomy:
  - part: "Grid"
    desc: "Lưới đặt trong container query, số cột theo bề rộng khung chứa."
  - part: "Grid Item"
    desc: "Ô chiếm 2, 3, 4, 6 cột hoặc cả hàng, tự co khi khung hẹp."
  - part: "Section Header"
    desc: "Tiêu đề, mô tả bên trái và actions bên phải, khung hẹp thì actions xuống dưới."
  - part: "Section Body"
    desc: "Nội dung khối, cách header theo gap."
khong_data_ds: Thư mục gồm 2 component Grid và Section, mỗi cái gắn data-ds tên riêng (data-ds="Grid" · data-ds="Section")
---
## Import
```tsx
import { Grid, GridItem, Section } from '@zen/recipes/structure/layout-grid/LayoutGrid';
```

## Anatomy
`Grid` (container query) › ô / `GridItem`. `Section` › `Section Header` (tiêu đề · mô tả · actions) · `Section Body`.

## Cột theo bề rộng khung (không theo màn hình)
| columns | < 24rem | ≥ 24rem (@sm) | ≥ 36rem (@xl) |
|---|---|---|---|
| 2 | 1 | 2 | 2 |
| 3 | 1 | 2 | 3 |
| 4 | 1 | 2 | 4 |
| 6 | 2 | 3 | 6 |
| 12 | 4 | 6 | 12 |

`minItemWidth="16rem"` → `repeat(auto-fill, minmax(min(16rem, 100%), 1fr))`.

## Token naming
| Phần | Class |
|---|---|
| Gap | thang Stack: `gap-0` … `gap-8` |
| Section title h2 · h3 · h4 | `text-zen-heading_4` · `text-zen-body_lg` · `text-zen-body_md` + `font-zen-semibold` |
| Section description | `text-zen-body_sm zen-object-tertiary` |
| Section divided | `border-t zen-border-neutral_pale pt-6` |

## Do / Don't
- **Do:** lưới trong panel kéo giãn dùng Grid (container query) — không dùng `md:grid-cols-*` theo viewport.
- **Don't:** Section lồng Section cùng cấp tiêu đề.

## @Demo UI Demo
Section + lưới thẻ tự lấp.

## @Columns Biến thể · 2 · 3 · 4 cột

## @Spans Biến thể · GridItem span

## @Sections Biến thể · Section liền nhau có kẻ
