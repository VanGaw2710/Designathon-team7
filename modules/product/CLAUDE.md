<!-- 2026-12-13 — Tạo (plan-modules P1). Định dạng lấy từ plan/PLAN-workspace.md §4. -->

# modules/product/ — dự án · sản phẩm · tính năng

## `timeline.md` — tiến độ theo màn (tab Tổng quan › Timeline đọc file này)
- Chỉ frontmatter, danh sách `items:`; mỗi mục là object phẳng:
  - `month` `YYYY-MM` · `screen` tên màn · `status` một trong `todo` · `doing` · `review` · `done`
  - `link` (khi có) `/flow/…` · `/proto/…` hoặc URL · `docs` danh sách id trong `library.md` của `context/`
- Thêm mục ở đâu cũng được — UI tự sắp mới nhất trước. `status: done` phải có `link`, thiếu thì `ws_check` cảnh báo
- Ghi bằng UI (nút "Thêm mục", chỉ `next dev`), CLI `node scripts/ws.ts` hoặc MCP `workspace` — cùng 1 lớp ghi (`src/lib/store/mutations.ts`), không sửa định dạng tay theo kiểu khác
- Frontmatter là tập con YAML: giá trị luôn là chuỗi, không lồng object. Sai cú pháp → `ws_check` báo file + dòng
- Data mẫu ghi rõ **DỰNG** (mock) hay **THẬT** + ngày ở dòng chú thích đầu frontmatter

## Kiểm sau khi sửa
- `node scripts/ws.ts ws_check` — 0 lỗi
