---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: HR duyệt ứng viên
group: HR nhà máy
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: danh-sach
    title: "Danh sách ứng viên xếp theo %"
    path: "/hr?demo=sent"
    breakpoints: [1440]
    desc: "Ứng viên xếp theo mức phù hợp, ứng viên sai visa đã lọc. Có nhắc hồ sơ sắp hết hạn."
  - id: chi-tiet
    title: "Chi tiết ứng viên · bảng điểm"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent"
    breakpoints: [1440]
    desc: "Bảng điểm 4 tiêu chí, hạn quyết định còn lại."
    branch: "HR quyết thế nào"
  - id: sap-het-han
    title: "Chi tiết ứng viên · sắp hết hạn"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=due"
    breakpoints: [1440]
    desc: "Còn dưới 4h: nhấn mạnh hạn, đây là lúc gửi nhắc HR."
  - id: moi-phong-van
    title: "Duyệt · chọn lịch phỏng vấn"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent&mode=approve"
    breakpoints: [1440]
    desc: "Chọn khung giờ và hình thức (tại nhà máy / Zalo)."
  - id: tu-choi
    title: "Từ chối · chọn lý do"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent&mode=decline"
    breakpoints: [1440]
    desc: "Bắt buộc chọn lý do, lý do này hiện cho người lao động."
  - id: da-duyet
    title: "Đã quyết định · đã mời phỏng vấn"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=approved"
    breakpoints: [1440]
    desc: "Khoá quyết định, hiện lịch đã hẹn."
  - id: het-han
    title: "Quá 24h · hồ sơ tự đóng"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=expired"
    breakpoints: [1440]
    desc: "HR không quyết được nữa, người lao động đã được gợi ý việc khác."
---

## Luồng này là gì

HR nhà máy trên desktop: xem ứng viên xếp theo %, mở bảng điểm, duyệt hoặc từ chối trong 24h.

## Mục tiêu

- Quyết trong 24h, có nhắc khi còn 4h
- Không phải lọc tay ứng viên sai visa
- Mỗi quyết định có lịch hẹn hoặc lý do rõ

## Bối cảnh · yêu cầu

Bước 6–7 của userflow M2. Giao diện HR tiếng Anh / tiếng Nhật.

## Đi tiếp

- danh-sach → chi-tiet · Mở ứng viên
- danh-sach → sap-het-han · Mở hồ sơ sắp hết hạn
- chi-tiet → moi-phong-van · Duyệt
- chi-tiet → tu-choi · Từ chối
- chi-tiet → het-han · Quá 24h
- sap-het-han → moi-phong-van · Duyệt
- sap-het-han → tu-choi · Từ chối
- moi-phong-van → da-duyet · Gửi lời mời
- da-duyet → 03-theo-doi-ket-qua/duoc-duyet · Người lao động nhận kết quả
- tu-choi → 03-theo-doi-ket-qua/bi-tu-choi · Người lao động nhận kết quả
- het-han → 03-theo-doi-ket-qua/het-han · Người lao động nhận kết quả
