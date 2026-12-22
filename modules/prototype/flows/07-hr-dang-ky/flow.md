---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS). Màn dựng 2026-12-21 theo docs/brainstorm/2026-12-20 + docs/prd L1–L8
title: HR đăng ký công ty
group: HR nhà máy
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: so-phap-nhan
    title: "Bước 1 · Số pháp nhân"
    path: "/hr/signup?demo=hr-new"
    breakpoints: [1440]
    desc: "Nhập 法人番号 13 chữ số, có giải thích tìm ở đâu. Miễn phí đăng ký, chỉ trả khi tuyển được người."
    branch: "Tra số pháp nhân"
  - id: so-loi
    title: "Bước 1 · Sai định dạng"
    path: "/hr/signup?demo=hr-new&case=error"
    breakpoints: [1440]
    desc: "Số không đủ 13 chữ số → báo lỗi ngay dưới ô."
  - id: tra-thay
    title: "Bước 1 · Tra ra công ty"
    path: "/hr/signup?demo=hr-new&corp=1180001012345"
    breakpoints: [1440]
    desc: "Tên, địa chỉ điền sẵn (mô phỏng), HR sửa được."
  - id: tra-khong-thay
    title: "Bước 1 · Tra không thấy"
    path: "/hr/signup?demo=hr-new&case=notfound"
    breakpoints: [1440]
    desc: "Không có trong bảng tra → nhập tay tên và địa chỉ."
  - id: nha-may
    title: "Bước 2 · Nhà máy"
    path: "/hr/signup?demo=hr-new&step=2&plants=2"
    breakpoints: [1440]
    desc: "Tên, thành phố Aichi, ngành (quyết định visa nhận được), ký túc xá. Thêm / xoá, ít nhất 1."
  - id: lien-he-thieu
    title: "Bước 3 · Thiếu người liên hệ"
    path: "/hr/signup?demo=hr-new&step=3&check=1"
    breakpoints: [1440]
    desc: "Thiếu / sai trường hoặc chưa đồng ý điều khoản → nút Gửi khoá, báo đúng chỗ."
  - id: lien-he-du
    title: "Bước 3 · Người liên hệ + bảng phí"
    path: "/hr/signup?demo=hr-new&step=3&fill=1"
    breakpoints: [1440]
    desc: "Phí theo người được nhận (minh hoạ). Gói Tuyển nhanh là tuỳ chọn, chọn sau."
  - id: cho-xac-minh
    title: "Đã gửi · đang xác minh"
    path: "/hr/signup?step=wait"
    breakpoints: [1440]
    desc: "KINTRA kiểm gì, bao lâu (mô phỏng). Trong lúc chờ được soạn tin nháp."
    branch: "HR làm gì trong lúc chờ"
  - id: trang-thai-cho
    title: "Trạng thái công ty · đang xác minh"
    path: "/hr/signup?view=status&demo=hr-pending"
    breakpoints: [1440]
    desc: "Mục Công ty trên menu HR."
    branch: "KINTRA trả kết quả gì"
  - id: can-bo-sung
    title: "Trạng thái công ty · cần bổ sung"
    path: "/hr/signup?view=status&demo=hr-needs-info"
    breakpoints: [1440]
    desc: "Lý do cần bổ sung + lối sửa đúng bước."
  - id: da-xac-minh
    title: "Trạng thái công ty · đã xác minh"
    path: "/hr/signup?view=status"
    breakpoints: [1440]
    desc: "Nhãn KINTRA đã xác minh, lối đăng tin đầu tiên."
---

## Luồng này là gì

HR nhà máy tự tạo tài khoản doanh nghiệp: số pháp nhân → nhà máy → người liên hệ → chờ KINTRA xác minh.

## Mục tiêu

- Nhà máy tự vào được, không cần sales mở tài khoản
- Chỉ công ty đã xác minh mới đăng tin công khai (người lao động thấy nhãn "đã xác minh")

## Bối cảnh · yêu cầu

PRD L5 (H01). Bảng tra số pháp nhân, thời gian xác minh và phí là dữ liệu minh hoạ.

## Đi tiếp

- so-phap-nhan → so-loi · Nhập sai
- so-phap-nhan → tra-thay · Tra cứu
- so-phap-nhan → tra-khong-thay · Không tìm thấy
- tra-thay → nha-may · Tiếp tục
- tra-khong-thay → nha-may · Nhập tay rồi tiếp tục
- nha-may → lien-he-thieu · Tiếp tục
- lien-he-thieu → lien-he-du · Điền đủ
- lien-he-du → cho-xac-minh · Gửi đăng ký
- cho-xac-minh → 08-hr-dang-tin/nguon · Soạn tin nháp
- cho-xac-minh → trang-thai-cho · Xem trạng thái
- trang-thai-cho → can-bo-sung · KINTRA yêu cầu bổ sung
- trang-thai-cho → da-xac-minh · Xác minh xong
- can-bo-sung → so-phap-nhan · Sửa thông tin
- da-xac-minh → 08-hr-dang-tin/nguon · Đăng tin đầu tiên
