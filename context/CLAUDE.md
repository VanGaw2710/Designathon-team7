<!-- 2026-12-13 — Tạo (plan-modules P1). Hướng dẫn cho người: README.md cùng thư mục. -->

# context/ — thông tin dự án

Mọi module đọc từ đây; module không ghi tài liệu dự án vào thư mục của mình.

## Tài liệu mới đặt ở đâu
- PRD → `prd/`. Mọi tài liệu khác (BRD, SAS, note, research văn bản, biên bản, bảng `.csv`) → `other/`
- `project.md` (bối cảnh · mục tiêu · phạm vi) và `library.md` (danh mục tài liệu) nằm ở gốc `context/` — tab Tổng quan đọc 2 file này
- Thêm tài liệu → thêm 1 dòng vào `library.md`, nếu không thì tab Tổng quan › Library không thấy

## Khối nguồn — mỗi tài liệu đều có
- Đầu mỗi `.md` trong `prd/` · `other/`: `title` · `type` · `ban_goc` · `nguon` · `dong_bo` · `sha256_goc` (schema: `README.md` › Khối nguồn)
- `ban_goc` = đường trong repo tới bản gốc ở `source-of-truth/`, hoặc `viết tay` cho tài liệu soạn trong repo
- Thiếu khối nguồn / `ban_goc` trỏ file không có / `sources.json` lệch đĩa → `ws_check` báo lỗi
- Kéo / cập nhật tài liệu từ link hay file → skill `context-sync` (thư mục này), không tự ghép tay

## `source-of-truth/` — CHỈ ĐỌC
- Bản gốc kéo từ cloud (Google Docs / Sheets, Jira, Confluence, Slack, file người dùng đưa). KHÔNG sửa, KHÔNG định dạng lại
- Muốn đổi nội dung → người dùng sửa trên cloud rồi kéo lại (skill `context-sync`); sửa tay ở đây sẽ bị lần kéo sau ghi đè
- Edit / Write vào đây bị chặn (`.claude/settings.json`); chỉ tool (`gsync.py` · `register.mjs`) ghi bằng Bash
- `sources.json` = sổ nguồn, 1 mục / tài liệu kéo về — tool ghi, không sửa tay
- Bản làm việc (đã chuyển `.md`) đặt ở `prd/` hoặc `other/`, trỏ về bản gốc qua khối nguồn

## Viết PRD
- KHÔNG viết phần UI / UX, SEO, đo lường (metric, KPI, analytics, event tracking) — UI để Figma lo, đo lường thuộc `modules/measurement/`

## Ảnh
- Ảnh trong tài liệu vào kho ảnh của Design System — tool tách ảnh ra `<slug>_assets/` rồi agent `img-webp` dời vào kho, đổi link `/assets/…`
- `_assets/` chỉ còn `_mo-ta-anh.md` (mô tả ảnh, tool dùng khi kéo lại)
