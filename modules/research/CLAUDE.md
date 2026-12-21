<!-- 2026-12-13 — Tạo (plan-modules P1) -->

# modules/research/ — research UI/UX (tab Research)

- 1 mục research = 1 file `items/<slug>.json`. Tab Research đọc thẳng thư mục, không có file HTML sinh ra, không đăng ký ở đâu
- Schema, 5 loại mục (`component` · `flow` · `screen` · `baseline` · `case`), cách đặt slug, cách ghi ảnh: theo `RESEARCH-CONVENTIONS.md` (`.claude/skills/_shared/` của module này — đọc trước khi ghi mục mới)
- Ghi mục bằng 1 trong 5 skill research — không tự chế cấu trúc JSON khác
- Ảnh Mobbin / ảnh chụp web → kho ảnh Design System qua `node modules/design-system/scripts/assets-add.mjs`, trong JSON chỉ ghi link `/assets/…`. KHÔNG để ảnh cạnh file JSON
- Mobbin chưa authorize → dừng, báo người dùng chạy `/mcp`. KHÔNG thay bằng search web hay trả lời từ trí nhớ
- Phần tự suy luận (không có ảnh làm dẫn chứng) ghi rõ "ngoài data"
- Sau khi ghi: `node scripts/ws.ts ws_check` — 0 lỗi
