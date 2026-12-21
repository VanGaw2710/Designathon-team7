---
name: ui-edit
description: Sửa nhỏ giao diện (micro-edit UI) ở bất kỳ đâu trong dự án — màn prototype trong Flow viewer hoặc trang khung workspace — xác định đúng file, sửa giữ data-id + dùng token, verify đúng khổ bằng scripts/qc-verify.ts, chụp trước / sau. Dùng khi user nói "sửa UI", "chỉnh UI", "fix UI màn …", "đổi giao diện …", "chỉnh khoảng cách / màu / chữ của …". Lô ghi chú từ UI Annotate thì dùng skill qc (qc gọi sang đây cho bước sửa).
---

# ui-edit — sửa nhỏ giao diện (2026-12-13, plan-modules P3 · 2026-12-14 P13 thêm màn TSX)

> Không có luật riêng: gom từ `qc` (§3 sửa · §4 verify) + `modules/prototype/CLAUDE.md` + `.claude/rules/ui.md`. Luật đổi thì sửa ở nguồn, không chép vào đây.
> Chạy trong phiên chính. Không tự commit khi user chưa bảo (trừ khi đang chạy trong lô `/qc` — commit theo `qc` §5).

## 1. Xác định chỗ sửa

| User nói về | File nằm ở | Khổ verify |
|---|---|---|
| 1 màn HTML cũ trong luồng (`path` là `modules/prototype/demos/…`) | `modules/prototype/flows/<luồng>/flow.md` › `states[].path` → file trong `modules/prototype/demos/…` | `breakpoints` của màn đó |
| 1 màn TSX trong luồng (`path` là `/s/<tên>?state=…` — P13) | `modules/prototype/screens/<tên>/index.tsx` (+ kịch bản `screen.md`). Phần tử nằm trong Template / Snowflake → sửa ở `modules/design-system/ds-dmx/…` (xem §1b) | `breakpoints` của màn đó |
| Trang khung workspace (Tổng quan · Flow viewer · Design System · Research) | `src/app/…` · `modules/design-system/zen-kaiz/snowflake/workspace/…` | 1440 + 1280 |
| Component ZEN (`modules/design-system/zen-kaiz/<tầng>/<tên>/`) | Sửa theo luật tầng `zen-kaiz/CLAUDE.md` — đổi ZEN = đổi mọi chỗ khung app dùng nó, nói rõ với user trước | 1440 + 1280 |

### 1b. Màn TSX — sửa ở tầng nào

- Màn TSX chỉ ghép Template + data chuẩn + chọn vùng mở (`active`) + nối màn kế (`next()`). Giao diện nằm ở tầng DS bên dưới
- Tìm phần tử: `grep -rn 'data-id="<id>"' modules/design-system/ds-dmx modules/prototype/screens/<tên>` → file chứa nó quyết định tầng
- Đổi chỉ cho màn này (đổi trạng thái, vùng mở, data truyền vào, thay 1 vùng qua `slots`) → sửa `index.tsx` của màn
- Đổi giao diện khối dùng chung (Snowflake / Template / Recipe) → sửa ở ds-dmx = **đổi mọi màn dùng nó** → nói rõ với user trước khi sửa
- Màn KHÔNG import Recipe Structure, Screen khác, ZEN; không tự định nghĩa component dùng lại (→ Snowflake). Kiểm: `node modules/design-system/scripts/ds-tiers-check.mjs`
- Đổi `trang_thai` / tương tác → cập nhật `screen.md` cùng lúc; đổi `ten` → `node modules/prototype/scripts/gen-screens.mjs`

- Chưa rõ màn / phần tử nào → hỏi 1 câu kèm tên màn + `data-id` đoán được, không sửa đoán
- Tìm phần tử: `grep -n 'data-id="<id>"'` trong file; user chỉ đưa chữ hiển thị → grep chữ đó

## 2. Đọc luật trước khi sửa

- Màn prototype → `modules/prototype/CLAUDE.md` (data-id, data-ds, ảnh, mở prototype)
- Trang khung → `.claude/rules/ui.md` (tự nạp khi đụng `src/`)
- Luật cứng ở `CLAUDE.md` gốc: token thay hex / px trong `.tsx` · icon SVG, không emoji · tiền `2.600.000đ` · không ký tự `₫`

## 3. Sửa

- Giữ 100% `data-id`: đếm trước / sau (`grep -o 'data-id="[^"]*"' <file> | sort | uniq -c`) — lệch là sai
- Đọc comment `QC yyyy-mm-dd` quanh chỗ sửa — KHÔNG làm ngược quyết định cũ; trái nhau thì hỏi user
- Thêm comment `QC yyyy-mm-dd` tại chỗ sửa (1 dòng: đổi gì)
- Ảnh mới → `node modules/design-system/scripts/assets-add.mjs <file>`, nhúng link `/assets/…` (không chép ảnh vào `demos/` hay `public/`)
- Sửa đúng phạm vi user nói; thấy chỗ khác lệch → nhắc, không tự sửa lan

## 4. Verify — đúng khổ

- `node scripts/qc-verify.ts "<url>" --id <data-id> … [--sel <css>] [--click <css mở popup>] [--bp <khổ>]`
  → in khổ thật, hộp + style chính, lỗi console, đường dẫn ảnh → mở ảnh bằng Read, đối chiếu số đo user nói
- Chụp **trước** khi sửa và **sau** khi sửa cùng 1 lệnh, cùng khổ → đưa user cặp ảnh
- Thao tác dài (kéo sheet, cuộn nhiều bước) hoặc soi mobile thật → Browser pane (preview `dev`, `resize_window`)
- Dev 4190 phải chạy chính checkout đang sửa (`lsof -iTCP:4190 -sTCP:LISTEN` → cwd). Không phải → báo user, KHÔNG đổi port

## 5. Sau khi sửa

- Màn có trong luồng → `node modules/prototype/scripts/flow-shots.ts <luồng>` (ảnh Tổng quan). Đổi data nạp lúc chạy → thêm `--force`.
  Màn TSX: băm chỉ tính thư mục màn — sửa ở ds-dmx (Template / Snowflake / data) thì luôn `--force`
- Sửa màn TSX / ds-dmx → `node modules/design-system/scripts/ds-tiers-check.mjs`
- Sửa `flow.md` / `notes/` → `node scripts/ws.ts ws_check`
- Sửa `.tsx` → `npx tsc --noEmit`
- Báo ngắn: sửa gì · ở file nào · cặp ảnh trước / sau · số `data-id` giữ nguyên
