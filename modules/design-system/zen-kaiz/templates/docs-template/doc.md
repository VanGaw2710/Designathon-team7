---
ten: Docs Template
tang: template
vai_tro: Trang tài liệu — thanh trên, điều hướng trái, đầu bài, thân bài, chân bài, mục lục phải bám đoạn đang đọc; khung hẹp mục lục thành nút gập.
muc: nhap
slug: docs-template
level: Template
group: Components
order: 124
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: trang tài liệu, docs, mục lục, bài viết, documentation layout, toc, article
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Docs Template: trang tài liệu có điều hướng trái, bài viết và mục lục phải."
aid_usage: Truyền SidebarNav vào nav, tiêu đề và mô tả trang vào title, description. toc là danh sách id tiêu đề trong bài (Heading có id). Thân bài là children; chân bài đặt nút trang trước, sau.
aid_use_when:
  - "Trang Design System, hướng dẫn, tài liệu dự án"
  - "Bài dài cần mục lục bám theo đoạn đọc"
aid_dont:
  - text: "Danh sách tài liệu kèm xem nhanh"
    use: "list-detail-template"
  - text: "Khung tab workspace chung"
    use: "workspace-shell-template"
aid_keywords:
  - "trang tài liệu"
  - "docs"
  - "mục lục"
  - "bài viết"
aid_anatomy:
  - part: "Top Bar"
    desc: "Header: logo, tên bộ tài liệu, hành động."
  - part: "Nav"
    desc: "Cột điều hướng trái; khung hẹp thành Drawer."
  - part: "Article Head"
    desc: "Breadcrumb, tiêu đề h1, mô tả."
  - part: "Content"
    desc: "Thân bài."
  - part: "Toc"
    desc: "OutlineNav list bên phải, khung hẹp thành collapsible đầu bài."
---
## Import
```tsx
import { DocsTemplate } from '@zen/templates/docs-template/DocsTemplate';
```

## Anatomy
`Top Bar` → [`Nav` · `Article` (`Head` · `Content` · `Footer`) · `Toc`].

## Token naming
| Phần | Class |
|---|---|
| Tiêu đề | `text-zen-heading_2 zen-object-primary` |
| Mô tả | `text-zen-body_lg zen-object-tertiary` |
| Thân | `text-zen-body_md text-content-neutral-strong` |

## Do / Don't
- **Do:** Tiêu đề trong bài dùng `Heading` có `id` trùng `toc`.
- **Do:** Mục lục tối đa 2 cấp (level 2 · 3).
- **Don't:** Đặt h1 trong children — template đã có h1 từ `title`.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Trang Màu: điều hướng, đầu bài, 4 đoạn, mục lục phải sáng theo đoạn đang cuộn (khung docs hẹp thì mục lục thành nút gập).
