<!-- 2026-12-17 — Tạo -->

# modules/handoff/ — luật cho AI

- Định dạng `gates.md` + vai trò từng file: `README.md`. Luật cổng: `rules.md` — áp đúng mã luật, không tự thêm luật trong lúc chạy (luật mới → đề xuất cho PO, ghi vào `rules.md` khi được duyệt)
- `replay/` là ảnh chụp **chỉ đọc** — không sửa. Đã che tên người + ID GTM / GA4 / Ads; KHÔNG chép tên thật hay ID thật vào đây hay `gates.md`
- Mỗi phát hiện phải có `bang_chung` trỏ được tới file + mục. Không tìm ra bằng chứng → không ghi phát hiện
- Không đoán đã xử lý: chỉ đóng (`xong`) khi mốc sau có bằng chứng
- Ghi `gates.md` xong → `node scripts/ws.ts ws_check` + mở `/overview` xem khối Cổng bàn giao
