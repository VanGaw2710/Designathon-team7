<!-- 2026-12-13 — Tạo (plan-modules P1); P2 gộp luật prototype từ .claude/rules/content.md (đã gỡ). Định dạng file: README.md. -->

# modules/prototype/ — dựng prototype (tab Flow viewer)

## Dựng / sửa màn
- KHÔNG làm mất `data-id` khi thay markup — Comment, Dev selection, ghi chú QC và ảnh Tổng quan đều bám vào nó
- Phần tử là component Design System gắn `data-ds="<Tên component trong tab Design System>"` (vd `Button`, `Card`). Phần dựng riêng chỉ có `data-id`
  — Inspect đếm nó là "ngoài DS" (hardcode cần soát)
- Màn mới viết TSX ở `screens/<tên>/` (`index.tsx` + `screen.md` đủ 6 mục — khung: `README.md`), import từ `modules/design-system/ds-dmx/` —
  không chép tay giao diện. Màn HTML ở `demos/` là kiểu cũ: giữ nguyên, KHÔNG thêm màn HTML mới
- Màn TSX mới: CHỈ tạo bằng `ws_screen_add` (khuôn đúng Template, không chép tay). KHÔNG import Recipe Structure / màn khác / ZEN.
  Xoá · đổi `ten` màn → `node modules/prototype/scripts/gen-screens.mjs` (route `/s/<tên>` sinh, không sửa tay)
- Mẫu chuẩn: luồng `flows/mua-hang-mau-dmx/` + 4 màn `screens/dmx-*`
- KHÔNG dùng ZEN Kaiz cho màn sản phẩm — ZEN chỉ dựng khung workspace. Prototype mẫu trong template là **DỰNG**

## Mở prototype
- Prototype nằm trong chính repo, mở qua route `/proto/…` (cùng origin → Comment / Dev selection chạy được cả local lẫn live).
  KHÔNG trỏ thư mục repo khác trên máy — lên live sẽ trống
- `path` trong `flow.md` = đường dẫn trong repo (`modules/prototype/demos/…`), cho phép `?query` + `#hash` — chỉ phần file được kiểm tồn tại
- URL ngoài chỉ xem, không inspect được — UI phải báo rõ
- Repo có app riêng ngoài workspace: `path` = route của app (`/`, `/?filter=open`). Không có file để kiểm / băm → đổi app thì chụp lại `--force`;
  lớp nổi `position: fixed` (sheet, popover) phải khai `focus` kẻo bị ẩn khi chụp
- Mỗi trang màn chỉ 1 iframe, nạp khi mở. Tổng quan luồng là ảnh chụp, KHÔNG nhúng nhiều iframe

## Ảnh
- Ảnh trong prototype vào kho ảnh Design System: `node modules/design-system/scripts/assets-add.mjs <file>` → nhúng link `/assets/…` nó in ra. KHÔNG chép ảnh vào `demos/`
- Sửa màn trong 1 luồng → `node modules/prototype/scripts/flow-shots.ts <luồng>` (dev 4190 phải chạy; chỉ chụp màn có file nguồn đổi — màn TSX chỉ băm thư mục màn, sửa ds-dmx thì `--force`). Data nạp lúc chạy (fetch json)
  không nằm trong băm → đổi data thì `--force`. Chưa chụp lại thì Tổng quan gắn nhãn "Ảnh cũ" + `ws_check` cảnh báo. Ảnh chụp commit vào git

## Verify
- Đúng khổ của màn (`breakpoints` trong `flow.md`, thường 375 và 1440): `node scripts/qc-verify.ts <url> --id <data-id> --bp <khổ>`
- Sau khi sửa `flow.md` / `notes/`: `node scripts/ws.ts ws_check` — 0 lỗi
