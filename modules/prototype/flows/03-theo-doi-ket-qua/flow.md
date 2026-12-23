---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Theo dõi kết quả
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: cho-hr
    title: "Chờ HR · Đã gửi"
    path: "/worker/applications?demo=sent&app=a-me-mikawa-cnc-demo"
    breakpoints: [375, 1440]
    desc: "Đếm ngược tới hạn HR trả lời."
    branch: "HR trả lời thế nào"
  - id: hr-dang-xem
    title: "Chờ HR · HR đang xem"
    path: "/worker/applications?demo=viewed&app=a-me-mikawa-cnc-demo"
    breakpoints: [375, 1440]
    desc: "Báo HR đã mở hồ sơ, vẫn giữ hạn 24h."
  - id: duoc-duyet
    title: "Kết quả · Được mời phỏng vấn"
    path: "/worker/applications?demo=approved&app=a-me-mikawa-cnc-demo"
    breakpoints: [375, 1440]
    desc: "Giờ hẹn, nơi gặp, thứ cần mang. Nút Xem lịch mở màn Lịch phỏng vấn."
  - id: bi-tu-choi
    title: "Kết quả · Bị từ chối"
    path: "/worker/applications?demo=rejected&app=a-me-kariya-mill-demo"
    breakpoints: [375, 1440]
    desc: "Nêu lý do + gợi ý bổ sung từ chính JD đó, có lối cập nhật hồ sơ."
  - id: het-han
    title: "Kết quả · Quá 24h chưa trả lời"
    path: "/worker/applications?demo=expired&app=a-me-mikawa-cnc-demo"
    breakpoints: [375, 1440]
    desc: "Không đổ lỗi cho người lao động, gợi ý ngay 3 việc thay thế."
  - id: lich-phong-van
    title: "Kết quả · Lịch phỏng vấn"
    path: "/worker/interviews?demo=approved"
    breakpoints: [375, 1440]
    desc: "Các buổi hẹn, buổi gần nhất ở trên. Thêm vào lịch, chỉ đường, xem lại việc."
  - id: loi-moi-nhan-viec
    title: "Kết quả · Nhà máy mời nhận việc"
    path: "/worker/applications?demo=offer&app=a-me-okazaki-nc-demo"
    breakpoints: [375, 1440]
    desc: "Lương về tay, ngày đi làm, giờ còn lại để trả lời. Bấm nhận thì hỏi lại 1 lần."
    branch: "Nhận hay từ chối"
---

## Luồng này là gì

Bảng trạng thái hồ sơ của người lao động: Đã gửi, Đang xem, Mời phỏng vấn, Mời nhận việc, Không chọn, Hết hạn.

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
- duoc-duyet → lich-phong-van · Xem lịch
- lich-phong-van → loi-moi-nhan-viec · Phỏng vấn xong, nhà máy mời
- loi-moi-nhan-viec → 04-sau-nhan-viec/an-toan · Nhận việc
- bi-tu-choi → 02-tim-ung-tuyen/bo-sung · Cập nhật hồ sơ
- het-han → 02-tim-ung-tuyen/danh-sach · Xem việc khác
