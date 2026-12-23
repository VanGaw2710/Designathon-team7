---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Tìm việc & ứng tuyển
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: trang-chu
    title: "Trang chủ"
    path: "/worker/jobs?demo=profile"
    breakpoints: [375, 1440]
    desc: "Tìm nhanh theo điều kiện, nghề, tỉnh. Bên dưới là các nhóm: đủ điều kiện, lương cao, ký túc xá rẻ, mới đăng."
  - id: danh-sach
    title: "Danh sách việc"
    path: "/worker/jobs?demo=profile&list=1"
    breakpoints: [375, 1440]
    desc: "Lọc, sắp xếp, đổi sang bản đồ. Mỗi thẻ nêu tiêu chí nào đạt, tiêu chí nào thiếu. Việc chưa hợp visa xếp cuối."
    branch: "Xem 1 việc hay nộp nhiều việc"
  - id: ban-do
    title: "Bản đồ việc"
    path: "/worker/jobs?demo=profile&view=map"
    breakpoints: [375, 1440]
    desc: "Ghim hiện lương về tay. Bấm ghim hoặc \"Việc kế tiếp\" thì thẻ việc bên dưới đổi theo."
  - id: xem-lai
    title: "Xem lại trước khi nộp nhiều việc"
    path: "/worker/jobs/review?demo=profile"
    breakpoints: [375, 1440]
    desc: "Các việc đạt phần lớn yêu cầu, bỏ chọn được từng việc rồi nộp 1 lần. Hoàn tác trong 6 giây."
  - id: jd-phu-hop
    title: "Chi tiết việc · đủ tiêu chí"
    path: "/worker/jobs/mikawa-cnc?demo=profile"
    breakpoints: [375, 1440]
    desc: "Bảng lương từng dòng cộng ra đúng số về tay, từng tiêu chí đạt hoặc thiếu, bảng thông tin tuyển dụng, nút Nộp hồ sơ luôn ở đáy."
    branch: "Khách làm gì tiếp"
  - id: lo-trinh
    title: "Chi tiết việc · các bước tới ngày đi làm"
    path: "/worker/jobs/mikawa-cnc?demo=profile&sheet=path"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Các mốc pháp lý từ hôm nay tới ngày đầu, ngày nào là dự kiến."
  - id: gui-ho-so
    title: "Chi tiết việc · trả lời câu hỏi rồi nộp"
    path: "/worker/jobs/mikawa-cnc?demo=profile&sheet=apply"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Trả lời câu hỏi của nhà máy rồi nộp. Nói rõ HR trả lời trong 24 giờ."
  - id: nop-thanh-cong
    title: "Bảng báo nộp thành công"
    path: "/worker/jobs/mikawa-cnc?demo=sent&sheet=done"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Báo đã nộp, hạn nhà máy trả lời. Sang tiến độ, tìm việc khác, hoặc rút lại nếu nộp nhầm."
  - id: da-gui
    title: "Đã nộp hồ sơ"
    path: "/worker/jobs/mikawa-cnc?demo=sent"
    breakpoints: [375, 1440]
    desc: "Nút ở đáy đổi thành Xem tiến độ hồ sơ."
  - id: jd-chua-du
    title: "Chi tiết việc · còn thiếu tiêu chí"
    path: "/worker/jobs/kariya-mill?demo=profile"
    breakpoints: [375, 1440]
    desc: "Nói còn thiếu gì và thêm mục nào thì đạt phần lớn yêu cầu."
    branch: "Khách bổ sung hay vẫn nộp"
  - id: bo-sung
    title: "Bổ sung hồ sơ · AI chấm lại"
    path: "/worker/improve?job=kariya-mill&demo=profile"
    breakpoints: [375, 1440]
    desc: "Cập nhật kinh nghiệm, chứng chỉ, thấy số tiêu chí đạt đổi ngay rồi quay lại việc."
  - id: van-ung-tuyen
    title: "Còn thiếu tiêu chí · vẫn nộp"
    path: "/worker/jobs/kariya-mill?demo=profile&sheet=apply"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Vẫn nộp được, báo trước điều còn thiếu."
  - id: sai-visa
    title: "Chi tiết việc · chưa hợp visa"
    path: "/worker/jobs/nagoya-food?demo=profile"
    breakpoints: [375, 1440]
    desc: "Cảnh báo visa nằm ngay trên nút nộp. Vẫn nộp được."
  - id: loi-mang
    title: "Danh sách · mất mạng"
    path: "/worker/jobs?demo=profile&state=offline"
    breakpoints: [375]
    desc: "Đổi ?state= thành loading, empty, error để xem 3 trạng thái còn lại."
---

## Luồng này là gì

Người lao động đã có hồ sơ: xem việc theo tiêu chí đạt được, mở chi tiết, rồi nộp. Nộp 1 việc hoặc nhiều việc cùng lúc.

## Mục tiêu

- Thấy lương về tay, visa, tiêu chí đạt hoặc thiếu và nơi làm trước khi nộp
- Đạt phần lớn yêu cầu: nộp trong 1 bảng, HR trả lời trong 24 giờ
- Còn thiếu: biết bổ sung gì, hoặc vẫn nộp nhưng được báo trước

## Bối cảnh · yêu cầu

Bước 4–5 của userflow M2, giao diện theo HitoGo Design System v1.0. Đạt phần lớn yêu cầu là từ 80 điểm, còn thiếu vài mục là từ 60. Sai visa luôn xếp cuối. Người lao động không thấy điểm số.

## Đi tiếp

- trang-chu → danh-sach · Tìm hoặc bấm Xem tất cả
- trang-chu → jd-phu-hop · Mở việc đủ điều kiện
- trang-chu → xem-lai · Nộp nhiều việc
- danh-sach → jd-phu-hop · Ứng tuyển, việc đủ tiêu chí
- danh-sach → jd-chua-du · Ứng tuyển, việc còn thiếu tiêu chí
- danh-sach → sai-visa · Mở việc chưa hợp visa
- danh-sach → ban-do · Bản đồ
- danh-sach → loi-mang · Mất mạng
- ban-do → jd-phu-hop · Ứng tuyển
- xem-lai → 03-theo-doi-ket-qua/cho-hr · Nộp hồ sơ
- jd-phu-hop → lo-trinh · Xem các bước
- jd-phu-hop → gui-ho-so · Nộp hồ sơ
- lo-trinh → jd-phu-hop · Đóng
- gui-ho-so → nop-thanh-cong · Nộp
- nop-thanh-cong → da-gui · Đóng bảng
- da-gui → 03-theo-doi-ket-qua/cho-hr · Xem tiến độ hồ sơ
- jd-chua-du → bo-sung · Cập nhật hồ sơ
- jd-chua-du → van-ung-tuyen · Nộp hồ sơ
- bo-sung → jd-phu-hop · Đạt phần lớn yêu cầu
- van-ung-tuyen → 03-theo-doi-ket-qua/cho-hr · Nộp
