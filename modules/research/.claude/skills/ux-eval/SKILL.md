---
name: ux-eval
description: Mở 1 "case" (bài toán thiết kế cho TGDĐ / ĐMX / TopZone, vd ô sản phẩm listing) và đánh giá UX từng reference theo bộ rule NN/g (10 heuristics H1–H10 + rule e-commerce E1–E16 trong rules.md) — mỗi ảnh có ưu / nhược gắn mã rule + mức nghiêm trọng 0–4, bảng so thành phần, đề xuất cho designer. Gom hiện trạng MWG + đối thủ VN + ref Mobbin vào 1 mục `case` riêng trong tab Research (modules/research/items/). Dùng khi user nói "đánh giá UX theo NN/g", "case <bài toán>", "so sánh ref cho designer", "cái nào ưu / nhược gì".
template: workspace@0.7
---

# Case đánh giá UX theo NN/g → tab Research

**Đầu ra cho designer:** nhìn từng reference biết ngay nó **ưu / nhược gì, theo rule NN/g nào, nặng cỡ nào**, và nên lấy gì về cho TGDĐ / ĐMX / TopZone. Không đo số sau khi ship (đã chốt từ kho gốc 2026-11-24).

Bộ rule: `rules.md` cùng thư mục — **đọc hết trước khi đánh giá**, chỉ dùng mã có trong đó. Quy ước chung: `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md`.

## Trước khi chạy

Bước 2 nguồn "Ref ngoài" dùng Mobbin: kiểm session đã có tool Mobbin chưa (`search_flows` / `search_screens` — tên dạng `mcp__mobbin__*` hoặc `mcp__<id connector>__*`). Chưa có, hoặc Mobbin báo cần authenticate → **dừng**, báo user: "Mobbin chưa authorize — chạy `/mcp` để đăng nhập". **Không** search web thay thế. (Nếu user chỉ muốn case từ hiện trạng MWG + đối thủ VN, không cần Mobbin — nói rõ phần ref ngoài bị bỏ.) Lỗi giữa chừng → đưa nguyên văn lỗi, nói đã xong tới bước nào, đề xuất cách xử lý. Phần suy luận không có ảnh làm dẫn chứng → ghi "ngoài data" / "không kiểm được từ ảnh tĩnh".

## Bước 1 — Brief (hỏi user nếu thiếu)

Bài toán là gì, áp cho platform nào, ngành hàng nào. Chú đã nói đủ thì không hỏi. Ghi vào `brief`:
`problem`, `platforms` (vd `["TGDĐ", "ĐMX"]`), `users` (1 dòng), `constraints` (CTBH, trả góp, KM chồng, giao nhanh… nếu liên quan), `baseline` (slug các mục hiện trạng dùng).

## Bước 2 — Gom ảnh (3 nguồn, mỗi nguồn 1+ section riêng)

| Nguồn | Lấy từ | Số ảnh gợi ý |
|---|---|---|
| Hiện trạng MWG | mục `baseline` có sẵn; chưa có → skill `mwg-baseline` | 2–3 ô / platform |
| Đối thủ VN (CellphoneS `cps`, FPT Shop `fpt`) | `node modules/research/scripts/mwg-cards.mjs` với `cps:` / `fpt:` — skill `mwg-baseline` | 2 ô / đối thủ |
| Ref ngoài | Mobbin `search_screens` (tool Mobbin connector, tên dạng `mcp__…__search_screens`) — ios + web song song | 6–10 ảnh |

- Ảnh đã có trong kho → **dùng lại `image`** (`/assets/<hash>-<cỡ>.webp`) của mục đó, không tải lại.
- Ảnh Mobbin mới → tải về `modules/design-system/ds-dmx/assets/store/inbox/research/<slug case>/`, `assets-add` lấy link, rồi xoá thư mục chờ (quy ước Ảnh trong `RESEARCH-CONVENTIONS.md`).
- Mọi ảnh trong case có `id`: `R1`, `R2`… theo thứ tự xuất hiện — đánh giá, bảng, đề xuất đều trỏ bằng id này.

## Bước 3 — Đánh giá từng ảnh (`evaluation.refs`)

Read ảnh full-res (file thật ở `modules/design-system/ds-dmx/assets/store/`, link `image` dạng `/assets/<hash>-<cỡ>.webp` → lấy bản `<hash>-<cỡ lớn nhất>.webp`; song song nhiều ảnh / lượt). Mỗi ảnh:
- `verdict`: `Nên học` · `Học có chọn lọc` · `Tránh` · `Hiện trạng` (cho ảnh MWG)
- `summary`: 1 câu
- `pros` / `cons`: mỗi ý `{ text, rule, severity? }` — **1 mã rule / ý**, `severity` 0–4 bắt buộc với `cons`
- 2–4 ý mỗi bên. Ý không gắn được mã nào → bỏ, hoặc đưa vào `note` là "ngoài bộ rule"
- Chỉ nói điều **thấy trong ảnh**. Hover, loading, sau khi bấm → "không kiểm được từ ảnh tĩnh"

Ảnh MWG phải được chấm cùng thước với ref ngoài — không nương tay.

## Bước 4 — Bảng thành phần (`evaluation.matrix`)

Cột = thành phần ô (vd Ảnh, Nhãn KM trên ảnh, Tên, Biến thể, Giá, Giá gạch / %, KM kèm, Trả góp, Đánh giá, Đã bán, Giao hàng, So sánh / Yêu thích). Ô ghi ngắn (`✓`, `—`, hoặc 1–3 chữ như "chip", "đè ảnh"). Hàng = từng id.

## Bước 5 — Đề xuất cho designer (`evaluation.recommendations`)

Mỗi đề xuất: `{ text, group, platforms, rules, refs, tradeoff? }`
- `group`: `Làm ngay` · `Cân nhắc` · `Cần ngành hàng / CTBH duyệt` (đụng KM, giá, thứ tự nhãn bán hàng)
- `refs` bắt buộc — ảnh làm dẫn chứng (cả ảnh "nên học" lẫn ảnh hiện trạng đang lỗi)
- `tradeoff` khi đề xuất có cái giá (mất chỗ hiện KM, ô cao hơn…)

`tldr` viết cuối: 3–4 câu, nói thẳng vấn đề lớn nhất của hiện trạng.

## Bước 6 — Lưu + kiểm tra

1. `modules/research/items/case-<chủ đề>.json`: `category: "case"`, title `Case: …`, `tags` (giống chủ đề của baseline, vd `ô sản phẩm`). `brief.baseline` = slug các mục trong `modules/research/items/`.
2. **Tự điền `evaluation.rulesUsed`**: gom mọi mã rule đã dùng (trong `pros`, `cons`, `matrix`, `recommendations.rules`) → `{ "<mã>": { "name": "<tên>", "url": "<link>" } }`, lấy từ khối `### <mã> · <tên>` trong `.claude/skills/ux-eval/rules.md` (dòng **Nguồn** chứa URL; mã H* nào thiếu URL thì dùng `https://www.nngroup.com/articles/ten-usability-heuristics/`). Không bịa mã / link; `ws_check` sẽ báo nếu thiếu hoặc lệch.
3. `node scripts/ws.ts ws_check` — kiểm id ảnh, mã rule, severity, `rulesUsed`. Còn lỗi `error` của file research → sửa JSON, chạy lại tới khi sạch. (Không có `index.html` để đăng ký, không sinh HTML — trang tự render từ JSON.)
4. Mở `http://localhost:<port>/research/<slug>` (port ở script `dev` trong `package.json`; cần dev server), chụp kiểm tra: chip ảnh, tag rule, bảng.

Báo cáo user: số ref theo nguồn, 3 vấn đề nặng nhất của hiện trạng (mã rule + mức), 3 đề xuất `Làm ngay`.

## Cập nhật bộ rule

`rules.md` tóm từ 14 bài NN/g (đọc 2026-11-24). Thêm rule → thêm khối `### E<n> · <tên> — <tên Việt>` có dòng `**Nguồn:** <link>`; link lấy từ `modules/research/.claude/skills/_shared/source-index/nngroup-articles.json` và verify 200 trước. Không sửa nghĩa rule cũ đã dùng trong case — thêm mã mới.
