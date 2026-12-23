---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS). Màn dựng 2026-12-21 theo docs/brainstorm/2026-12-20 + docs/prd L1–L8
title: HR gói & đẩy tin
group: HR nhà máy
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: goi-co-ban
    title: "Gói & thanh toán · Cơ bản"
    path: "/hr/plan?demo=accepted"
    breakpoints: [1440]
    desc: "Gói đang dùng, so sánh 2 gói, phí giới thiệu từng người được nhận, hoá đơn tách 2 loại phí, tiết kiệm so với agency (ước tính)."
    branch: "HR muốn gì"
  - id: doi-goi
    title: "Đổi sang Tuyển nhanh"
    path: "/hr/plan?change=fast"
    breakpoints: [1440]
    desc: "Giá, chu kỳ, tự gia hạn, cách huỷ. Thanh toán mô phỏng, không ô số thẻ."
  - id: day-tin-khoa
    title: "Đẩy tin · gói Cơ bản"
    path: "/hr/plan?boost=mikawa-cnc"
    breakpoints: [1440]
    focus: [sheet]
    desc: "Công tắc khoá, lối sang so sánh gói."
  - id: day-tin
    title: "Đẩy tin · Tuyển nhanh"
    path: "/hr/plan?boost=mikawa-cnc&demo=hr-fast"
    breakpoints: [1440]
    focus: [sheet]
    branch: "Tin đang ở trạng thái nào"
    desc: "Tài trợ (3 luật), Mời qua Zalo (số người ước tính, lượt còn lại), Tuyển gấp, Tặng Plus cho người được nhận."
  - id: day-tin-tam-dung
    title: "Đẩy tin · tin không đang tuyển"
    path: "/hr/plan?boost=mikawa-assy&demo=hr-fast"
    breakpoints: [1440]
    focus: [sheet]
    desc: "Tin tạm dừng không đẩy được, có lý do."
  - id: nhan-tai-tro
    title: "Phía người lao động · nhãn Tài trợ / Tuyển gấp"
    path: "/worker/jobs?demo=hr-fast"
    breakpoints: [375, 1440]
    desc: "Tài trợ chỉ lên đầu trong cùng mức phù hợp, luôn có nhãn. Không nhắc gì tới tặng Plus."
  - id: nhan-chi-tiet
    title: "Phía người lao động · chi tiết việc được đẩy"
    path: "/worker/jobs/mikawa-cnc?demo=hr-fast"
    breakpoints: [375, 1440]
    desc: "Nhãn ở đầu chi tiết việc."
---

## Luồng này là gì

HR chọn gói (Cơ bản / Tuyển nhanh) và đẩy 1 tin đang tuyển; người lao động thấy nhãn Tài trợ / Tuyển gấp.

## Mục tiêu

- Doanh thu thêm ngoài phí giới thiệu, nhưng không phá công bằng xếp hạng
- Người sai visa không bao giờ thấy tin tài trợ

## Bối cảnh · yêu cầu

PRD L8 (H07, H08). Giá là minh hoạ (00-chung Q1 chưa chốt).

## Đi tiếp

- goi-co-ban → doi-goi · Đổi gói
- goi-co-ban → day-tin-khoa · Đẩy tin
- day-tin-khoa → doi-goi · So sánh gói
- doi-goi → day-tin · Nâng gói xong
- day-tin → day-tin-tam-dung · Chọn tin đang tạm dừng
- day-tin → nhan-tai-tro · Người lao động thấy
- day-tin-tam-dung → 08-hr-dang-tin/danh-sach-tin · Về Tin tuyển dụng
- nhan-tai-tro → nhan-chi-tiet · Mở việc
