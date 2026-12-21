---
name: flow-research
description: Research 1 flow nhiều bước (onboarding, checkout, AI planner…) qua Mobbin search_flows, HOẶC 1 màn / 1 trạng thái cụ thể (home, đang loading, empty, lỗi…) qua search_screens — rồi lưu vào tab Research của workspace (modules/research/items/<slug>.json). Dùng khi user yêu cầu tìm/research 1 flow/luồng, 1 màn hình hay 1 trạng thái trên Mobbin.
template: workspace@0.7
---

# Research Flow / Màn hình → tab Research

Trước khi làm từ Bước 2 trở đi, đọc `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md` — có schema/quy ước chung (viết `modules/research/items/<slug>.json`, ảnh qua kho ảnh, `ws_check` & báo cáo). Các bước dưới đây chỉ nêu phần **khác biệt riêng cho Flow**.

## Trước khi chạy

Kiểm session đã có tool Mobbin chưa (`search_flows` / `search_screens` — tên dạng `mcp__mobbin__*` hoặc `mcp__<id connector>__*`). Chưa có, hoặc Mobbin báo cần authenticate → **dừng**, báo user: "Mobbin chưa authorize — chạy `/mcp` để đăng nhập". **Không** search web thay thế, không trả lời từ trí nhớ. Lỗi giữa chừng (Mobbin lỗi, tải ảnh hỏng, `ws_check` báo lỗi) → đưa nguyên văn lỗi, nói đã xong tới bước nào, đề xuất cách xử lý. Phần tự bổ sung ngoài Mobbin (suy luận, kiến thức sẵn) → ghi rõ "ngoài data".

## Bước 0 — Chọn chế độ

| User muốn | Chế độ | Tool | `category` | Layout |
|---|---|---|---|---|
| Cả hành trình nhiều bước (đi từ A tới B) | **flow** | `search_flows` | `flow` | mỗi flow 1 section `layout: "flow"` |
| 1 màn hoặc 1 trạng thái (đang nghĩ, empty, lỗi, home…) | **màn** | `search_screens` | `screen` | gom theo kiểu màn, `layout: "grid"` |

Lý do tách: `search_flows` gần như chỉ trả flow đã chạy xong, nên trạng thái trung gian (loading, lỗi) hiếm khi có trong đó. Không chắc thì chọn **màn** nếu câu hỏi có chữ "màn", "trạng thái", "lúc đang…"; còn lại chọn **flow**. Nói 1 câu mình chọn chế độ nào rồi chạy.

## Bước 1 — Search trên Mobbin (chế độ flow)

- `search_flows` → `category: "flow"`.
- **Tốc độ — `limit` mỗi platform tối đa 4–5**: output trả kèm ảnh preview inline cho từng flow, limit ~8 là vượt ngưỡng ~25k token → bị truncate, mất nguyên metadata (tên flow, `mobbin_url`, `image_url`) và phải search lại từ đầu (tiền lệ 2026-09-24: search 2 platform limit 8 đều truncate → tốn thêm cả 1 vòng search limit 4). Bị truncate thì giảm limit search lại, không retry y nguyên params cũ.
- **Tốc độ — dùng luôn ảnh preview, đừng re-read ảnh đã download**: preview trong kết quả search chính là các screen của flow — đủ để **chọn flow**. ⚠️ Nhưng **thứ tự preview KHÔNG đáng tin khi viết `alt`**: kết quả nhiều flow có thể trộn preview chéo giữa các flow, kể cả khi không truncate (tiền lệ 2026-09-25: alt viết theo preview sai 7/36 màn ở Chick-fil-A + Airbnb, lộ ra nhờ screenshot render). Viết `alt` theo **file đã download** (Read full-res) hoặc screenshot render — spot-read các màn không chắc chắn, đừng đoán theo vị trí preview.
- Search cả `ios` lẫn `web` nếu user không chỉ định platform — 2 call đặt song song trong cùng 1 lượt. Nếu user nêu tên app cụ thể, đưa vào query; nếu kết quả trả về app khác, search lại riêng cho từng app.
- Xem ảnh trả về để đánh giá đúng nội dung — không mô tả chỉ dựa trên metadata.
- **Tải ngay mọi ảnh chọn dùng về `modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/`** trước khi viết data — link ảnh Mobbin hết ~4 tuần là 410 (cơ chế + lệnh xem mục «Ảnh» trong `_shared/RESEARCH-CONVENTIONS.md`). Gom vào **1 call Bash** duy nhất: `mkdir` + `curl` tất cả ảnh + `file` kiểm tra + `node modules/design-system/scripts/assets-add.mjs modules/design-system/ds-dmx/assets/store/inbox/research/<slug> --base modules/design-system/ds-dmx/assets/store/inbox` (in `<link>\t<from>` — ghi `<link>` vào `image` theo tên file).

## Bước 1' — Search trên Mobbin (chế độ màn)

- `search_screens`, query mô tả đúng trạng thái (vd "AI chat thinking loading state"), cả `ios` lẫn `web` song song, `limit` 8–10 mỗi platform (screen không kèm nhiều preview như flow).
- Loại màn không đúng trạng thái (vd tìm "đang nghĩ" mà ra màn đã trả lời xong).
- Tải ảnh như chế độ flow.

## Bước 2 — Viết `modules/research/items/<slug>.json`

Dùng schema chung (`_shared/RESEARCH-CONVENTIONS.md`), thêm `tags`.

**Chế độ màn** (`category: "screen"`, title `Screen Refs: …`): mỗi section là 1 kiểu màn / 1 cách giải (vd "Chat đang nghĩ — iOS", "Mascot ở giữa"), tên section kèm số màn `(N)`, `layout: "grid"`, `url` = `mobbin_url` từng screen, không có `step`.

**Chế độ flow** (`category: "flow"`):

- Mỗi flow là 1 section, `layout: "flow"`, mỗi màn hình 1 item có `step` tăng dần theo `position`.
- API không trả `mobbin_url` per-screen cho flow → `url` của mọi step = `mobbin_url` của flow đó.
- Không có field `taxonomy`, không dùng component.gallery.

## Bước 3–4 — Kiểm tra & báo cáo

Theo `_shared/RESEARCH-CONVENTIONS.md`. Trang tự render từ JSON — không sinh HTML, không có `index.html` để đăng ký. Báo cáo cuối: tóm tắt từng flow (tên, số bước, điểm đáng chú ý về UX) + đường xem `http://localhost:<port>/research/<slug>` (port ở script `dev` trong `package.json`).

**Tốc độ — gom call** (ít call write hơn = nhanh hơn, ít dính classifier outage hơn):
- Ghi `modules/research/items/<slug>.json` trong **1 lượt** (1 file là đủ).
- Cuối cùng **1 call Bash** gom: `node scripts/ws.ts ws_check` (còn lỗi `error` của file research thì sửa JSON rồi chạy lại) + xoá thư mục inbox của slug; nếu dev server đang chạy thì chụp trang `/research/<slug>` kiểm tra, Read screenshot song song trong 1 lượt.

## Không làm ở skill này

Đánh giá UX (đáng học / nên tránh) → skill `flow-review`, chỉ chạy khi user hỏi "đánh giá". User chỉ bảo tìm thì chỉ kéo UI về.
