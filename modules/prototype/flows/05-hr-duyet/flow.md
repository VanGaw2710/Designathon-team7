---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: HR duyệt ứng viên
group: HR nhà máy
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: danh-sach
    title: "Danh sách ứng viên"
    path: "/hr?demo=sent"
    breakpoints: [1440]
    desc: "3 ô số bấm để lọc, thêm hàng lọc theo giai đoạn. Mỗi dòng nêu số tiêu chí đạt và mục thiếu, chi tiết mở ngay bên phải khi màn rộng từ 1200. Ứng viên chưa hợp visa xếp cuối."
  - id: chi-tiet
    title: "Chi tiết ứng viên · bảng điểm"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent"
    breakpoints: [1440]
    desc: "Điểm 3 mục: visa 50, tay nghề 30, tiếng Nhật 20. Có lời gốc tiếng Việt và bản dịch."
    branch: "HR quyết thế nào"
  - id: sap-het-han
    title: "Chi tiết ứng viên · sắp hết hạn"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=due"
    breakpoints: [1440]
    desc: "Còn dưới 4h: nhấn mạnh hạn, đây là lúc gửi nhắc HR."
  - id: moi-phong-van
    title: "Mời phỏng vấn · chọn lịch"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent"
    breakpoints: [1440]
    desc: "Chọn khung giờ và hình thức ở cuối bảng chi tiết, rồi bấm mời. Hoàn tác trong 6 giây."
  - id: tu-choi
    title: "Từ chối · chọn lý do"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=sent&mode=decline"
    breakpoints: [1440]
    desc: "Bắt buộc chọn lý do, lý do này hiện cho người lao động."
  - id: da-duyet
    title: "Đã quyết định · đã mời phỏng vấn"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=approved"
    breakpoints: [1440]
    desc: "Hiện lịch đã hẹn. Việc tiếp theo là gửi lời mời nhận việc."
    branch: "HR gửi lời mời nhận việc chưa"
  - id: het-han
    title: "Quá 24h · hồ sơ tự đóng"
    path: "/hr/candidates/a-me-mikawa-cnc-demo?demo=expired"
    breakpoints: [1440]
    desc: "HR không quyết được nữa, người lao động đã được gợi ý việc khác."
  - id: cho-nhan-viec
    title: "Đã gửi lời mời nhận việc"
    path: "/hr/candidates/a-me-okazaki-nc-demo?demo=offer"
    breakpoints: [1440]
    desc: "Đếm ngược 48 giờ chờ ứng viên trả lời."
---

## Luồng này là gì

HR nhà máy trên desktop: xem ứng viên theo số tiêu chí đạt, mở bảng điểm, mời hoặc từ chối trong 24h.

## Mục tiêu

- Quyết trong 24h, có nhắc khi còn 4h
- Thấy ngay ai chưa hợp visa, vì luôn mang nhãn thấp và xếp cuối
- Mỗi quyết định có lịch hẹn hoặc lý do rõ

## Bối cảnh · yêu cầu

Bước 6–7 của userflow M2. Giao diện HR tiếng Nhật trước, đổi sang tiếng Việt được. Kế hoạch tuyển và mời hàng loạt nằm ở trang hồ sơ của từng tin.

## Đi tiếp

- danh-sach → chi-tiet · Mở ứng viên
- danh-sach → sap-het-han · Mở hồ sơ sắp hết hạn
- chi-tiet → moi-phong-van · Duyệt
- chi-tiet → tu-choi · Từ chối
- chi-tiet → het-han · Quá 24h
- sap-het-han → moi-phong-van · Duyệt
- sap-het-han → tu-choi · Từ chối
- moi-phong-van → da-duyet · Gửi lời mời
- da-duyet → cho-nhan-viec · Gửi lời mời nhận việc
- cho-nhan-viec → 03-theo-doi-ket-qua/loi-moi-nhan-viec · Người lao động nhận lời mời
- da-duyet → 03-theo-doi-ket-qua/duoc-duyet · Người lao động nhận kết quả
- tu-choi → 03-theo-doi-ket-qua/bi-tu-choi · Người lao động nhận kết quả
- het-han → 03-theo-doi-ket-qua/het-han · Người lao động nhận kết quả
