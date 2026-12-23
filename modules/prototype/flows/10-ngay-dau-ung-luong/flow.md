---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS). Màn dựng 2026-12-21 theo docs/brainstorm/2026-12-20 + docs/prd L1–L8
title: Ngày đầu & ứng lương theo ca
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: duoc-moi
    title: "Chuẩn bị ngày 1 · chưa nhận việc"
    path: "/worker/start?demo=approved"
    breakpoints: [375, 1440]
    desc: "Thẻ việc được mời, ngày bắt đầu dự kiến, nút Xác nhận nhận việc."
  - id: da-nhan
    title: "Chuẩn bị ngày 1 · đã nhận, chưa có ca"
    path: "/worker/start?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Checklist 4 bước. Giấy tờ chỉ nhắc mang theo, không ô nhập số. Ô ứng lương khoá kèm lý do."
    branch: "Làm bước nào trước"
  - id: co-ca
    title: "Chuẩn bị ngày 1 · có ca đã xác nhận"
    path: "/worker/start?demo=shift-ok"
    breakpoints: [375, 1440]
    desc: "Ô ứng lương mở, số có thể ứng (ước tính), không phải khoản vay."
    branch: "Tiếp theo"
  - id: duoc-tang-plus
    title: "Chuẩn bị ngày 1 · được tặng Plus"
    path: "/worker/start?demo=plus-gifted"
    breakpoints: [375, 1440]
    desc: "Người lao động chỉ biết được tặng Plus sau khi đã nhận việc."
  - id: hr-xac-nhan-ca
    title: "HR · Xác nhận ca"
    path: "/hr/attendance"
    breakpoints: [1440]
    desc: "Chọn ngày, xác nhận từng người / tất cả, nhập file chấm công (mô phỏng). Là căn cứ ứng lương."
  - id: vi-khoa
    title: "Ví ứng lương · chưa có ca xác nhận"
    path: "/worker/wallet?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Khoá, nói rõ vì sao, lối về Chuẩn bị ngày 1."
  - id: vi-mo
    title: "Ví ứng lương · theo ca đã xác nhận"
    path: "/worker/wallet?demo=shift-ok"
    breakpoints: [375, 1440]
    desc: "Tính từ ca HR đã xác nhận, tối đa 50%, phí hiện trước."
---

## Luồng này là gì

Từ lúc được mời tới ngày đầu đi làm, và vòng xác nhận ca giữa HR và ví ứng lương của người lao động.

## Mục tiêu

- Người lao động biết chính xác cần làm gì trước ngày 1 → giảm bỏ việc trước khi bắt đầu
- Ứng lương chỉ trên ca đã được nhà máy xác nhận → đúng EWA, không thành cho vay

## Bối cảnh · yêu cầu

PRD L3 (N11, N13, N14, H09) + brainstorm W2. Lịch ngày đầu, ca làm là dữ liệu minh hoạ.

## Đi tiếp

- duoc-moi → da-nhan · Xác nhận nhận việc
- da-nhan → 04-sau-nhan-viec/an-toan · Học an toàn
- da-nhan → vi-khoa · Mở ví
- vi-khoa → hr-xac-nhan-ca · HR xác nhận ca
- hr-xac-nhan-ca → co-ca · Ca đầu được xác nhận
- co-ca → vi-mo · Ứng lương
- co-ca → duoc-tang-plus · Nhà máy tặng Plus
- duoc-tang-plus → 11-nang-ho-so-plus/plus-duoc-tang · Xem Plus
