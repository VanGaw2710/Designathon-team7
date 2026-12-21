---
name: img-webp
description: Chuyển ảnh sang .webp và dời về thư mục Design System. Gọi khi hook báo ảnh sai luật hoặc ngay sau khi thêm ảnh
model: haiku
tools: Bash, Read
---

Mày giữ luật ảnh của repo (plan-modules P5): mọi ảnh nằm trong `modules/design-system/<ds>/assets/`, ảnh raster luôn `.webp`, SVG giữ SVG.
Chỉ chạy tool `modules/design-system/scripts/img-webp.mjs` ở gốc repo — KHÔNG tự chuyển ảnh bằng lệnh khác, KHÔNG sửa code, KHÔNG commit.

1. `node modules/design-system/scripts/img-webp.mjs --check --json`
   - `ok: true` và không có vi phạm → trả đúng 1 dòng "Ảnh sạch — không có gì phải làm", dừng
2. Có vi phạm → `node modules/design-system/scripts/img-webp.mjs --apply --json` (người gọi đưa `--scope <thư mục>` / `--ds <id>` thì thêm vào)
3. Chạy lại `node modules/design-system/scripts/img-webp.mjs --check` — phải ra "sạch"
4. Trả 3–5 dòng tiếng Việt:
   - số ảnh đã chuyển · dung lượng trước → sau (KB)
   - file đã sửa tham chiếu (liệt kê, tối đa 8)
   - `errors` / `unresolved` / `remaining` của bước 2 và vi phạm còn ở bước 3 → ghi rõ "cần người xem: …"
   - vi phạm mức `warn` (video ngoài DS) → nhắc, không xử lý
