---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Tìm việc & ứng tuyển
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: danh-sach
    title: "Danh sách việc phù hợp"
    path: "/worker/jobs?demo=profile"
    breakpoints: [375, 1440]
    desc: "Mỗi việc hiện mức phù hợp, lương thực nhận, ca, nơi làm. Việc sai visa không hiện."
  - id: jd-phu-hop
    title: "Đủ ngưỡng · Chi tiết việc ≥ 85%"
    path: "/worker/jobs/mikawa-cnc?demo=profile"
    breakpoints: [375, 1440]
    desc: "Bảng điểm 4 tiêu chí + lý do hợp, lương & khấu trừ, thông tin công ty."
    branch: "Khách làm gì tiếp"
  - id: lo-trinh
    title: "Đủ ngưỡng · Lộ trình tới ngày đi làm"
    path: "/worker/jobs/mikawa-cnc?demo=profile&sheet=path"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Các mốc pháp lý từ hôm nay tới ngày đầu, ngày nào là dự kiến."
  - id: gui-ho-so
    title: "Đủ ngưỡng · Xác nhận gửi hồ sơ"
    path: "/worker/jobs/mikawa-cnc?demo=profile&sheet=apply"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Trả lời câu hỏi của nhà máy rồi gửi. Nói rõ HR trả lời trong 24h."
  - id: da-gui
    title: "Đủ ngưỡng · Đã gửi · cam kết 24h"
    path: "/worker/jobs/mikawa-cnc?demo=sent&sheet=sent"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Đếm ngược 24h. Hứa trước: quá hạn thì gợi ý 3 việc khác."
  - id: jd-chua-du
    title: "Chưa đủ ngưỡng · Chi tiết việc < 85%"
    path: "/worker/jobs/kariya-mill?demo=profile"
    breakpoints: [375, 1440]
    desc: "AI chỉ ra bổ sung gì để tăng điểm, chỉ cho việc này (vd thêm chứng chỉ 82% → 91%)."
    branch: "Khách bổ sung hay vẫn ứng tuyển"
  - id: bo-sung
    title: "Chưa đủ ngưỡng · Bổ sung hồ sơ · AI chấm lại"
    path: "/worker/improve?job=kariya-mill&demo=profile"
    breakpoints: [375, 1440]
    desc: "Cập nhật kinh nghiệm / chứng chỉ, thấy điểm mới ngay rồi quay lại việc."
  - id: van-ung-tuyen
    title: "Chưa đủ ngưỡng · Vẫn ứng tuyển (gắn cờ < 85%)"
    path: "/worker/jobs/kariya-mill?demo=profile&sheet=anyway"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Vẫn gửi được, báo trước HR sẽ thấy nhãn ứng tuyển khi chưa đủ tiêu chí."
---

## Luồng này là gì

Người lao động đã có hồ sơ: xem việc theo mức phù hợp, mở JD, rồi ứng tuyển. Rẽ 2 nhánh theo ngưỡng 85%.

## Mục tiêu

- Thấy mức phù hợp, lương thực nhận và lý do trước khi quyết
- Đủ ngưỡng: gửi trong 1 sheet, cam kết HR trả lời 24h
- Chưa đủ: biết bổ sung gì để đủ, hoặc vẫn gửi nhưng được báo trước

## Bối cảnh · yêu cầu

Bước 4–5 của userflow M2. Ngưỡng "Rất phù hợp" chỉnh ở bảng Demo (Shift + D).

## Đi tiếp

- danh-sach → jd-phu-hop · Việc ≥ 85%
- danh-sach → jd-chua-du · Việc < 85%
- jd-phu-hop → lo-trinh · Xem lộ trình
- jd-phu-hop → gui-ho-so · Ứng tuyển
- lo-trinh → jd-phu-hop · Đóng
- gui-ho-so → da-gui · Gửi hồ sơ
- da-gui → 03-theo-doi-ket-qua/cho-hr · Xem trạng thái hồ sơ
- jd-chua-du → bo-sung · Cập nhật kinh nghiệm
- jd-chua-du → van-ung-tuyen · Vẫn ứng tuyển ngay
- bo-sung → jd-phu-hop · Đủ ngưỡng sau khi chấm lại
- van-ung-tuyen → 03-theo-doi-ket-qua/cho-hr · Gửi hồ sơ
