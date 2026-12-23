---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS). Màn dựng 2026-12-21 theo docs/brainstorm/2026-12-20 + docs/prd L1–L8
title: Nâng hồ sơ · Học & Plus
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: ban-do-co-hoi
    title: "Bản đồ cơ hội"
    path: "/worker/profile?demo=profile"
    breakpoints: [375, 1440]
    desc: "Trong tab Tôi: số việc theo 3 mức, việc chưa hợp visa xếp cuối, tối đa 3 gợi ý bổ sung để mở thêm việc."
    branch: "Bổ sung hay xem việc"
  - id: bo-sung
    title: "Bổ sung thông tin · lối sang Học"
    path: "/worker/improve?job=kariya-mill&demo=profile"
    breakpoints: [375, 1440]
    desc: "Thiếu chứng chỉ → link Xem cách học & ôn thi. Không mời mua Plus ở màn này."
  - id: hoc-danh-muc
    title: "Học & ôn thi · chọn chứng chỉ"
    path: "/worker/learn?demo=profile"
    breakpoints: [375, 1440]
    desc: "Danh sách chứng chỉ, số việc mở thêm."
  - id: hoc-chua-plus
    title: "Học & ôn thi · chưa có Plus"
    path: "/worker/learn?cert=forklift&demo=profile"
    breakpoints: [375, 1440]
    desc: "Mục tiêu, lộ trình 3 chặng, câu luyện miễn phí. Chặng sâu khoá nhẹ."
    branch: "Có Plus chưa"
  - id: hoc-cau-luyen
    title: "Học & ôn thi · đã trả lời câu luyện"
    path: "/worker/learn?cert=forklift&demo=profile&q=answered"
    breakpoints: [375, 1440]
    desc: "Đáp án + giải thích."
  - id: hoc-co-plus
    title: "Học & ôn thi · đang dùng Plus"
    path: "/worker/learn?cert=forklift&demo=plus-trial"
    breakpoints: [375, 1440]
    desc: "Các chặng mở hết."
  - id: plus-sheet
    title: "Gợi ý Plus (bảng trượt)"
    path: "/worker/plus?demo=profile&sheet=open"
    breakpoints: [375, 1440]
    focus: [sheet]
    desc: "Giá minh hoạ, thanh toán mô phỏng. Tìm việc và ứng tuyển vẫn miễn phí."
  - id: plus-chua-dung
    title: "Gói Plus · chưa dùng"
    path: "/worker/plus?demo=profile"
    breakpoints: [375, 1440]
    desc: "5 quyền lợi, so sánh Miễn phí / Plus. Plus không làm hồ sơ được ưu tiên."
  - id: plus-dung-thu
    title: "Gói Plus · đang dùng thử"
    path: "/worker/plus?demo=plus-trial"
    breakpoints: [375, 1440]
    desc: "Hạn dùng thử."
  - id: plus-duoc-tang
    title: "Gói Plus · được nhà máy tặng"
    path: "/worker/plus?demo=plus-gifted"
    breakpoints: [375, 1440]
    desc: "Ghi rõ nhà máy tặng và hạn."
  - id: plus-het-han
    title: "Gói Plus · đã hết hạn"
    path: "/worker/plus?state=expired&demo=profile"
    breakpoints: [375, 1440]
    desc: "Lối gia hạn."
  - id: ho-so-plus
    title: "Hồ sơ · thẻ Plus + hạn thẻ cư trú"
    path: "/worker/profile?demo=profile"
    breakpoints: [375, 1440]
    desc: "Trạng thái Plus, Tạo CV tiếng Nhật, nhắc hạn thẻ cư trú, lối vào ví."
---

## Luồng này là gì

Người lao động thấy mình đang mở được bao nhiêu việc, cần bổ sung gì để mở thêm, học ở đâu, và gói Plus (học, CV, giấy tờ).

## Mục tiêu

- Biến "chưa phù hợp" thành lộ trình cụ thể thay vì bỏ cuộc
- Doanh thu từ Plus mà không bán việc giới thiệu việc làm: tìm việc và ứng tuyển luôn miễn phí

## Bối cảnh · yêu cầu

PRD L1 (N04) + L4 (N15–N18). Lộ trình học, giá Plus là dữ liệu minh hoạ.

## Đi tiếp

- ban-do-co-hoi → bo-sung · Tôi đã có
- ban-do-co-hoi → hoc-danh-muc · Xem mọi chứng chỉ
- plus-duoc-tang → ho-so-plus · Về hồ sơ
- ban-do-co-hoi → hoc-chua-plus · Học & ôn thi
- ban-do-co-hoi → 02-tim-ung-tuyen/danh-sach · Xem tất cả việc
- bo-sung → hoc-chua-plus · Xem cách học & ôn thi
- hoc-danh-muc → hoc-chua-plus · Chọn chứng chỉ
- hoc-chua-plus → hoc-cau-luyen · Trả lời câu luyện
- hoc-chua-plus → plus-sheet · Mở chặng có Plus
- hoc-chua-plus → hoc-co-plus · Đã có Plus
- plus-sheet → plus-dung-thu · Dùng thử 1 tháng
- plus-chua-dung → plus-sheet · Dùng thử
- plus-dung-thu → plus-het-han · Hết hạn
- ho-so-plus → plus-chua-dung · Gói Plus
