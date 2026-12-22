---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS). Màn dựng 2026-12-21 theo docs/brainstorm/2026-12-20 + docs/prd L1–L8
title: HR đăng tin & quản lý tin
group: HR nhà máy
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: danh-sach-tin
    title: "Tin tuyển dụng"
    path: "/hr/jobs"
    breakpoints: [1440]
    desc: "Tin của công ty ở 5 trạng thái, đã tuyển / cần tuyển, hồ sơ mới 24h, nhãn đẩy tin, thao tác theo trạng thái."
    branch: "HR làm gì với tin"
  - id: chua-co-tin
    title: "Tin tuyển dụng · chưa có tin"
    path: "/hr/jobs?demo=hr-empty"
    breakpoints: [1440]
    desc: "Lối đăng tin đầu tiên."
  - id: cty-chua-xac-minh
    title: "Tin tuyển dụng · công ty đang xác minh"
    path: "/hr/jobs?demo=hr-pending"
    breakpoints: [1440]
    desc: "Báo trước: soạn nháp được, chưa gửi duyệt được."
  - id: dong-tin
    title: "Đóng tin còn hồ sơ chờ"
    path: "/hr/jobs?close=mikawa-cnc"
    breakpoints: [1440]
    desc: "Nhắc trả lời hồ sơ đang chờ trước khi đóng, gợi ý lý do Vị trí đã đủ người."
  - id: nguon
    title: "Đăng tin AI · chọn nguồn"
    path: "/hr/jobs/new"
    breakpoints: [1440]
    desc: "Dán JD, tải 求人票 PDF, nhân bản tin cũ hoặc nhập tay."
  - id: ai-doc
    title: "Đăng tin AI · AI đang đọc"
    path: "/hr/jobs/new?step=reading"
    breakpoints: [1440]
    desc: "Các bước AI đọc (mô phỏng)."
    branch: "JD đủ hay thiếu"
  - id: form-loi
    title: "Đăng tin AI · trường trống, cờ 要確認, câu lôi kéo"
    path: "/hr/jobs/new?step=form&sample=flawed"
    breakpoints: [1440]
    desc: "Trường AI không thấy, cờ cần kiểm có lý do, câu tặng quà bị chặn (luật 1/4/2025). Gửi duyệt khoá kèm lý do."
  - id: form-du
    title: "Đăng tin AI · form đủ"
    path: "/hr/jobs/new?step=form&sample=clean"
    breakpoints: [1440]
    desc: "Đủ trường, visa theo ngành, dự báo số ứng viên ước tính + gợi ý nới."
  - id: xem-truoc
    title: "Đăng tin AI · xem trước như người lao động"
    path: "/hr/jobs/new?step=preview&sample=clean"
    breakpoints: [1440]
    desc: "Bản VI / EN / JA, lương thực nhận ước tính."
  - id: cho-duyet
    title: "Đăng tin AI · chờ duyệt"
    path: "/hr/jobs/new?step=review"
    breakpoints: [1440]
    desc: "KINTRA kiểm gì, bao lâu (mô phỏng)."
  - id: sua-tin
    title: "Sửa tin đang tuyển"
    path: "/hr/jobs/mikawa-cnc/edit"
    breakpoints: [1440]
    desc: "Form nạp sẵn dữ liệu tin, lưu là áp dụng ngay."
  - id: ho-so-theo-tin
    title: "Hồ sơ theo tin"
    path: "/hr/jobs/mikawa-cnc?demo=sent"
    breakpoints: [1440]
    desc: "Tab theo trạng thái có số đếm, số người bị loại vì visa, nhãn ứng khi chưa đủ tiêu chí."
    branch: "Xem tiếp gì"
  - id: tin-tam-dung
    title: "Hồ sơ theo tin · tin tạm dừng"
    path: "/hr/jobs/mikawa-assy"
    breakpoints: [1440]
    desc: "Báo tin tạm dừng, hồ sơ chờ vẫn phải trả lời."
---

## Luồng này là gì

HR đăng tin bằng AI từ JD có sẵn, quản lý các tin và xem hồ sơ theo từng tin.

## Mục tiêu

- Đăng 1 tin trong vài phút, đủ 3 ngôn ngữ, đúng luật (không câu lôi kéo bằng quà)
- HR thấy ngay tin nào đang thiếu người, hồ sơ nào sắp quá 24h

## Bối cảnh · yêu cầu

PRD L6 (H02, H03) + L7 (H05). AI đọc JD và dự báo số ứng viên là mô phỏng.

## Đi tiếp

- danh-sach-tin → chua-co-tin · Công ty chưa có tin
- danh-sach-tin → cty-chua-xac-minh · Công ty chưa xác minh
- danh-sach-tin → nguon · Đăng tin bằng AI
- danh-sach-tin → ho-so-theo-tin · Xem hồ sơ
- danh-sach-tin → sua-tin · Sửa
- danh-sach-tin → dong-tin · Đóng tin
- danh-sach-tin → 09-hr-goi-day-tin/day-tin · Đẩy tin
- chua-co-tin → nguon · Đăng tin đầu tiên
- cty-chua-xac-minh → nguon · Soạn nháp
- nguon → ai-doc · Dán JD
- ai-doc → form-loi · JD thiếu
- ai-doc → form-du · JD đủ
- form-loi → form-du · Sửa trường, gỡ câu lôi kéo
- form-du → xem-truoc · Xem như người lao động
- xem-truoc → cho-duyet · Gửi duyệt
- cho-duyet → danh-sach-tin · Về Tin tuyển dụng
- ho-so-theo-tin → 05-hr-duyet/chi-tiet · Mở 1 ứng viên
- ho-so-theo-tin → tin-tam-dung · Tin khác
