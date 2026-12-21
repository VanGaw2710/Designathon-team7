---
name: flow-shots
description: Chụp lại ảnh Tổng quan của Flow viewer cho các màn có prototype đổi sau lúc chụp («Ảnh cũ») hoặc chưa có ảnh — chạy modules/prototype/scripts/flow-shots.ts (tự bỏ qua ảnh còn mới), soát ảnh trắng / lỗi, ws_check hết cảnh báo ảnh cũ, commit (không push). Dùng khi user nói "chụp lại ảnh", "ảnh cũ", "cập nhật Tổng quan", "chụp lại flow", khi user trả lời "có" cho câu hỏi chụp lại sau khi sửa UI, hoặc khi tác vụ hẹn giờ gọi.
---

# /flow-shots — chụp lại ảnh Tổng quan

> Back-port từ DMX-AI-UI (2026-12-01). Cổng dev = `scripts.dev` trong `package.json` (template: 4190).
> Thói quen nên có: sửa giao diện màn có trong flow → cuối output HỎI có chụp lại không. Commit, KHÔNG push — push là việc của `/ship-main`.

## 1. Dev phải chạy từ ĐÚNG thư mục
- `lsof -i :<cổng> -sTCP:LISTEN` → lấy PID → `lsof -p <PID> | grep cwd` phải là thư mục đang commit (checkout main hoặc worktree đang làm)
- Dev chạy ở worktree khác = chụp NHẦM code (bẫy đã gặp: dev chạy từ worktree cũ, thiếu package → trang 500)
- Không có dev / dev ở chỗ khác → hỏi user trước khi tắt hay bật (tiến trình có thể của phiên khác). Chạy theo lịch: KHÔNG tắt / bật, ghi lý do vào báo cáo rồi dừng

## 2. Tìm ảnh cần chụp
- `node scripts/ws.ts ws_check` → lọc dòng `warn` có `ảnh Tổng quan cũ` / `chưa chụp` (file `modules/design-system/ds-dmx/assets/shots/<flow>`) — mỗi dòng ghi sẵn lệnh chạy
- Băm chỉ tính cây file prototype (dc-import / script / CSS). **Data nạp lúc chạy (fetch JSON…) đổi → ảnh KHÔNG tự thành cũ** — biết đã sửa data của màn nào thì chụp lại màn đó với `--force`

## 3. Chụp
- `node modules/prototype/scripts/flow-shots.ts <flow…>` — chỉ chụp cặp state × breakpoint có băm đổi hoặc chưa có. Không ghi flow = mọi flow (lâu, nặng ảnh)
- Một vài màn: `--state a,b` · ép chụp: `--force` · 1 khổ: `--bp 1440`
- Giữ `--jobs` mặc định 3, máy lag / thiếu RAM thì `--jobs 1`
- Script báo "Không gọi được" giữa chừng = dev vừa tắt → quay lại bước 1

## 4. Soát
- Mở `modules/design-system/ds-dmx/assets/shots/<flow>/manifest.json`: cặp có `warn` → xem lý do
- Ảnh trắng do mạng chập (CDN lỗi): file WebP chỉ vài KB → chụp lại cặp đó `--state … --force`
- Mở bằng Read 1–2 thumb của màn vừa sửa để nhìn bằng mắt (đúng màn, không trống nội dung, không dính lớp nổi)
- `ws_check` lần nữa: không còn warn ảnh cũ của flow vừa chụp

## 5. Commit
- `git add modules/design-system/ds-dmx/assets/shots` — chỉ ảnh + manifest, không gom file khác
- Message: `Ảnh Tổng quan yyyy-mm-dd: flow NN (n ảnh) · …` + dòng Co-Authored-By theo hệ thống
- KHÔNG push. Báo user: flow nào, bao nhiêu ảnh, ảnh nào phải `--force` / còn `warn`

## Chạy theo lịch (tuỳ chọn — tác vụ hẹn giờ của từng repo)
- Chạy ở checkout main của repo. Có file đang sửa dở (`git status` không sạch ngoài `modules/design-system/ds-dmx/assets/shots`) → KHÔNG commit, chỉ chụp và báo
- Không ảnh cũ → báo 1 dòng "Ảnh Tổng quan đều mới" rồi dừng
