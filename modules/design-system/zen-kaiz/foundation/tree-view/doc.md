---
ten: Tree View
tang: foundation
vai_tro: Cây mở / gấp nhiều cấp — mục lục docs, cây file, cây layer; mục active, phím mũi tên theo chuẩn WAI-ARIA tree, gõ chữ để nhảy.
muc: nhap
slug: tree-view
level: Molecule
group: Components
order: 89
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: cây, cây thư mục, mục lục, cây file, cây layer, mở gấp, tree view, tree, nested list, outline
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Tree View: danh sách phân cấp mở gấp được, để đi tới một mục trong cấu trúc nhiều tầng."
aid_usage: Truyền cây qua nodes, mục đang chọn qua value và onValueChange; nhánh cha của mục active tự mở sẵn. Mặc định bấm nhánh chỉ mở gấp, bật selectBranches khi nhánh cũng là một mục chọn được như frame trong cây layer. Dùng size sm cho panel hẹp dày thông tin.
aid_use_when:
  - "Mục lục trang tài liệu nhiều tầng"
  - "Cây file của một dự án"
  - "Cây layer của một màn đang soi trong inspector"
aid_dont:
  - text: "Danh sách phẳng một cấp"
    use: "list"
  - text: "Điều hướng chính giữa các khu vực của ứng dụng"
    use: "sidebar-nav"
  - text: "Nhóm nội dung mở gấp trên một trang đọc"
    use: "accordion"
aid_keywords:
  - "cây thư mục"
  - "mục lục"
  - "mở gấp"
  - "tree view"
  - "nested list"
  - "file tree"
aid_anatomy:
  - part: "Row"
    desc: "Một mục, thụt lề theo cấp; mục active nền Accent Subtle."
  - part: "Chevron"
    desc: "Mũi tên mở gấp, xoay 90 độ khi mở; ẩn ở mục lá nhưng vẫn giữ chỗ để thẳng hàng."
  - part: "Icon"
    desc: "Icon tuỳ chọn trước nhãn, lấy từ node.icon."
  - part: "Label"
    desc: "Tên mục, cắt khi thiếu chỗ."
  - part: "Trailing"
    desc: "Số đếm hoặc Badge cuối hàng, lấy từ node.trailing."
---
## Import
```tsx
import { TreeView, type TreeNode } from '@zen/foundation/tree-view/TreeView';
```

## Anatomy
`Row` (thụt lề theo cấp) [`Chevron` · `Icon` · `Label` · `Trailing`].

## Token naming
| Phần | Class |
|---|---|
| Hàng | `rounded-zen-md` · md `min-h-9 text-zen-body_md` · sm `min-h-8 text-zen-body_sm` |
| Hover | `hover:zen-bg-neutral_flat_hover` |
| Active | `zen-bg-selected font-zen-medium` · icon `zen-object-brand-primary` |
| Thụt lề / cấp | md `--zen-dm-20` · sm `--zen-dm-16` |
| Chevron · Trailing | `zen-object-tertiary` |

## Animation
Chevron xoay `--transition-duration-zen-fast` `ease-zen-standard` · hàng con `animate-zen-fade-in` khi nhánh mở · nền hàng đổi `--transition-duration-zen-base`.

## Do / Don't
- **Do:** đặt `text` cho node khi `label` không phải chữ thuần — để gõ tìm nhanh vẫn chạy.
- **Do:** mục lục docs giữ `selectBranches` tắt — nhánh chỉ là nhóm.
- **Don't:** sâu quá 4 cấp — gom lại hoặc tách trang.
- **Don't:** đặt nút thao tác trong label — dùng `ContextMenu` bọc cây.

## A11y
`role="tree"` + `aria-label`; mỗi hàng `role="treeitem"` + `aria-level` · `aria-expanded` (nhánh) · `aria-selected`. Roving tabindex: chỉ 1 hàng trong thứ tự Tab. Phím: ↑ ↓ · → mở / vào con · ← gấp / về cha · Home / End · Enter / Space chọn · gõ chữ nhảy tới mục bắt đầu bằng chữ đó.

## @Demo UI Demo
Mục lục docs 3 cấp — mục active "Drawer" mở sẵn nhánh cha, có mục disabled.

## @WithIcons Biến thể · Icon + chọn nhánh
Cây file (md) và cây layer (sm, `selectBranches`).
