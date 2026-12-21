---
name: flow-review
description: Đánh giá UX/UI cho 1 mục flow hoặc màn đã có trong tab Research (modules/research/items/<slug>.json) — viết khối `review` (tóm tắt, goal & hành trình, trường phái, trạng thái, đáng học, nên tránh, đề xuất ngoài data), mỗi ý có chip trỏ về đúng ảnh làm dẫn chứng. Dùng khi user nói "đánh giá flow", "review UX", "cái gì đáng học / nên tránh" cho 1 mục đã kéo về. Chưa có mục thì chạy flow-research trước.
template: workspace@0.7
---

# Đánh giá UX cho 1 mục trong kho

Đầu ra là khối `review` trong `modules/research/items/<slug>.json` — schema ở mục «Khối `review`» trong `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md`.

## Trước khi chạy

Skill này đọc ảnh đã có trong kho, không gọi Mobbin. Mục chưa có → chạy `flow-research` trước (skill đó kiểm Mobbin). Lỗi giữa chừng (ảnh không đọc được, `ws_check` báo lỗi) → đưa nguyên văn lỗi, nói đã xong tới bước nào. Phần suy luận không có ảnh làm dẫn chứng → ghi rõ "ngoài data".

## Bước 1 — Brainstorm trước, chốt rồi mới viết

Đánh giá mà để tự chạy thẳng thường ra report lan man. Trước khi viết, gửi user 1 tin ngắn:
- Đọc lướt mục đó: bao nhiêu flow/màn, app nào.
- Đề xuất 2–3 trục để đánh giá (vd "map để khám phá vs search có mục tiêu"), và mục nào trong 6 mục sẽ mỏng vì data ít.
- Hỏi: đánh giá phục vụ bài toán nào (nếu user đã nói thì bỏ câu này).

Chú chốt → làm tiếp.

## Bước 2 — Xem ảnh thật, không đoán

- Read ảnh full-res (mỗi `image` dạng `/assets/<hash>-<cỡ>.webp` → file thật ở `modules/design-system/ds-dmx/assets/store/`, lấy bản lớn nhất; song song nhiều ảnh / lượt). Nhận xét nào cũng phải chỉ ra được ảnh.
- Mục `screen` chưa có `step` → đánh `step` 1..N trong từng section trước (trong JSON), để chip trỏ được.

## Bước 3 — Viết `review`

Thứ tự 6 mục cố định (designer đọc mọi report theo cùng 1 cách):

1. `goal` — mỗi flow bắt đầu ở đâu, kết thúc ở đâu, đặc điểm riêng
2. `camps` — gom thành 2–4 trường phái, mỗi phe có đánh đổi (`tradeoff`)
3. `states` — trạng thái thấy trong ảnh (query trống, loading, empty, lỗi…)
4. `good` — đáng học, **bắt buộc `refs`**
5. `avoid` — nên tránh / hạn chế, **bắt buộc `refs`**
6. `ideas` — ý không có dẫn chứng trong ảnh (suy luận, kiến thức sẵn) — ghi rõ là ngoài data

- Link tham khảo cho `good`/`avoid` (`linkLabel` + `linkUrl`): tra `modules/research/.claude/skills/_shared/source-index/` (Laws of UX, NN/g) — không bịa link. Mục `ideas` là phần **ngoài data**, ghi rõ như vậy.
- `tldr` viết cuối cùng, 3–4 câu.

## Bước 4 — Kiểm tra

1. Ghi khối `review` vào `modules/research/items/<slug>.json` (nguồn sự thật duy nhất — không có HTML hay `index.html` để đồng bộ).
2. `node scripts/ws.ts ws_check` → hết lỗi `error` của file research (bắt cả chip trỏ sai section/step). Còn lỗi thì sửa JSON, chạy lại.
3. Mở `http://localhost:<port>/research/<slug>` (port ở script `dev` trong `package.json`; cần dev server), chụp kiểm tra chip hiện ảnh.

Báo cáo: tóm tắt ngắn số ý từng mục + 2–3 ý đáng học nhất.
