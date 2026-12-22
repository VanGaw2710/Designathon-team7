---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Theo dõi kết quả
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: cho-hr
    title: "Chờ HR · Đã gửi"
    path: "/worker/applications?demo=sent"
    breakpoints: [375, 1440]
    desc: "Đếm ngược tới hạn HR trả lời."
    branch: "HR trả lời thế nào"
  - id: hr-dang-xem
    title: "Chờ HR · HR đang xem"
    path: "/worker/applications?demo=viewed"
    breakpoints: [375, 1440]
    desc: "Báo HR đã mở hồ sơ, vẫn giữ hạn 24h."
  - id: duoc-duyet
    title: "Kết quả · Được mời phỏng vấn"
    path: "/worker/applications?demo=approved"
    breakpoints: [375, 1440]
    desc: "Lịch phỏng vấn, các bước tiếp, nút nhận việc."
  - id: bi-tu-choi
    title: "Kết quả · Bị từ chối"
    path: "/worker/applications?demo=rejected"
    breakpoints: [375, 1440]
    desc: "Nêu lý do + gợi ý bổ sung từ chính JD đó, có lối cập nhật hồ sơ."
  - id: het-han
    title: "Kết quả · Quá 24h chưa trả lời"
    path: "/worker/applications?demo=expired"
    breakpoints: [375, 1440]
    desc: "Không đổ lỗi cho người lao động, gợi ý ngay 3 việc thay thế."
---

## Luồng này là gì

Bảng trạng thái hồ sơ của người lao động: Đã gửi, Đang xem, Được duyệt, Bị từ chối, Hết hạn.

## Mục tiêu

- Luôn biết hồ sơ đang ở đâu và còn bao lâu
- Kết quả xấu vẫn có bước tiếp: bổ sung hồ sơ hoặc 3 việc thay thế

## Bối cảnh · yêu cầu

Bước 8 của userflow M2. Thời gian giả lập tua ở bảng Demo (+1h / +20h).

## Đi tiếp

- cho-hr → hr-dang-xem · HR mở hồ sơ
- cho-hr → het-han · Quá 24h
- hr-dang-xem → duoc-duyet · HR duyệt
- hr-dang-xem → bi-tu-choi · HR từ chối
- hr-dang-xem → het-han · Quá 24h
- duoc-duyet → 04-sau-nhan-viec/an-toan · Nhận việc
- bi-tu-choi → 02-tim-ung-tuyen/bo-sung · Cập nhật hồ sơ
- het-han → 02-tim-ung-tuyen/danh-sach · Xem việc khác
