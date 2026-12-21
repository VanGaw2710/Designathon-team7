---
name: image-gen
description: Tạo ảnh minh hoạ / banner AI cho prototype bằng Codex (gpt-image) → đẩy lên kho ảnh Design System (ds-dmx/assets/store) 1 lần → nhúng link /assets/<hash>-<cỡ>.webp vào mọi chỗ cần. Dùng khi user / ghi chú QC nói "cho Codex làm ảnh", "tạo ảnh", "làm banner", "thay ảnh cho đẹp / hấp dẫn", "ảnh AI", hoặc khối đang là khung xám (placeholder) cần ảnh minh hoạ DỰNG.
---

# image-gen — ảnh AI → kho → link (2026-11-25, back-port từ DMX-AI-UI)

> Lập từ QC 2026-11-25 (PO: "push lên đâu đó 1 lần rồi nhúng vào các nơi cần nó để hạn chế việc nặng · nên làm 1 skill khi dùng ảnh").
> Ảnh AI luôn là **DỰNG** — comment tại chỗ dùng phải ghi "ảnh AI DỰNG (Codex) + QC yyyy-mm-dd". KHÔNG thay ảnh THẬT (ảnh sản phẩm / CDN của thương hiệu) bằng ảnh AI khi chưa được bảo.

## 1. Đo chỗ đặt ảnh trước khi viết brief
- Đọc markup: `aspect-ratio` của khung, `object-fit` (`cover` cắt mép · `contain` giữ nguyên), khung có đổi tỉ lệ theo breakpoint không
- Cỡ hiển thị thật ở khổ mobile + desktop của màn (`breakpoints` trong `flow.md`, vd 375 + 1440 — `node scripts/qc-verify.ts --bp …` hoặc Browser pane)
  → quyết định chữ trong ảnh to cỡ nào. Ô < 200px thì chữ ≤ 2 dòng
- Xem ảnh cùng khối đang có (kho `modules/design-system/ds-dmx/assets/store/`, `modules/design-system/ds-dmx/assets/store/manifest.json` › `from`) để giữ đồng bộ phong cách
- Màu thương hiệu đọc từ `CLAUDE.md` / theme của dự án (biến `--*` của prototype, vd `modules/prototype/demos/_shared/proto.css`) — KHÔNG đoán mã màu.
  KHÔNG logo hãng / logo cửa hàng trong ảnh
- Tiền trong ảnh theo luật repo: `1.000.000đ`, không `₫`

## 2. Sinh ảnh bằng Codex (skill `codex-delegate`; máy chưa có skill đó thì gọi thẳng `codex exec` như dưới)
- 1 thư mục / lô: `RUN=~/codex-runs/$(date +%Y%m%d-%H%M%S)-<slug>` · brief ở `$RUN/brief.md`
- Brief phải có: tỉ lệ + **cỡ file cuối chính xác** (gpt-image chỉ ra 1024², 1536×1024, 1024×1536 → tỉ lệ khác thì bảo Codex dựng ở cỡ gần nhất,
  dồn nội dung vào vùng an toàn rồi **cắt bằng Pillow** về đúng tỉ lệ), cỡ hiển thị, bố cục (chữ bên nào), chữ tiếng Việt chính xác từng dấu,
  khối "phong cách chung" dán y hệt cho mọi ảnh trong lô, danh sách tên file đích
- Lô lớn tách 2–3 lệnh chạy song song nền (`run_in_background`), mỗi lệnh 4–5 ảnh:
  ```bash
  codex exec --skip-git-repo-check -C "$RUN" -s workspace-write -o "$RUN/result.md" \
    "Dùng công cụ tạo ảnh (gpt-image) để tạo ảnh theo brief sau và LƯU file vào thư mục hiện tại. Cuối cùng in ra đường dẫn file. Brief: $(cat "$RUN/brief.md")" > "$RUN/log.txt" 2>&1
  ```
- Mất ~3–8 phút / ảnh. Xong → `ls` + `sips -g pixelWidth -g pixelHeight` xác nhận file + cỡ

## 3. Review — bắt buộc, từng ảnh
- `Read` từng file: chính tả tiếng Việt có dấu (lỗi hay gặp: mất dấu, lặp chữ, chữ lạ), tay / mặt méo, logo lạ lọt vào, chữ bị cắt mép
- Lỗi → gọi lại Codex **1 lần** cho đúng ảnh đó với phản hồi cụ thể ("chữ 'Trả chậm' viết sai thành …, giữ nguyên bố cục"). Vẫn lỗi → báo user, không cố lần 3

## 4. Đẩy kho 1 lần
- Đặt ảnh đã duyệt vào thư mục theo tên chiến dịch (ngoài repo), rồi:
  ```bash
  node modules/design-system/scripts/assets-add.mjs <thư-mục>/<chiến-dịch-yyyy-mm-dd> --base <thư-mục>
  ```
  → in `link<TAB>from` — `from` = `<chiến-dịch>/<tên>.png` ghi vào manifest (tra lại sau này). Ảnh trùng nội dung không thêm lần 2
- Kho tự sinh WebP 480 / 960 / 1440 + bản gốc. Link mặc định = bản lớn nhất; ô nhỏ (< 400px hiển thị) dùng bản `-960` cho nhẹ
- Lưu prompt vào `modules/design-system/ds-dmx/assets/prompts/<chiến-dịch>.md` (mỗi ảnh 1 mục: tên + prompt) — lần sau sinh lại / đổi mùa dùng lại
- KHÔNG chép ảnh vào `modules/prototype/demos/` hay `public/` (`modules/design-system/CLAUDE.md` › luật ảnh)

## 5. Nhúng link
- Dán thẳng `/assets/<hash>-<cỡ>.webp` vào code (không domain). Cùng 1 ảnh dùng nhiều chỗ → khai 1 hằng / map trong script của file, các chỗ tham chiếu
- Giữ đủ `data-id` cũ (grep trước / sau) · khung xám đang thay thế (placeholder) bỏ đi khi đã có ảnh
- Comment tại chỗ: `QC yyyy-mm-dd: ảnh AI DỰNG (Codex) — prompt modules/design-system/ds-dmx/assets/prompts/<file>.md`

## 6. Verify + commit
- Dev (port trong `package.json`) phải chạy từ **chính checkout đang sửa** (`lsof -p $(lsof -tiTCP:<port> -sTCP:LISTEN) | grep cwd`)
- `node scripts/qc-verify.ts '<url>' --id <data-id>… --bp <khổ của màn>` → mở ảnh chụp xem ảnh đã hiện, không vỡ khung.
  Bẫy: khối nằm dưới màn đầu dùng `loading="lazy"` → qc-verify chụp ra khung trống (màu nền) dù link đúng. Khi đó soi bằng Browser pane:
  cuộn tới khối rồi đọc `img.naturalWidth` (> 0 = đã nạp) + chụp lại ở các khổ của màn
- Commit cả `modules/design-system/ds-dmx/assets/store/*` + `manifest.json` + prompt + code. Không push (việc của `/ship-main`)
