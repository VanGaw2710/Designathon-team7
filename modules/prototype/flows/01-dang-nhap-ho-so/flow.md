---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Đăng nhập & dựng hồ sơ
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: gioi-thieu
    title: "Lối vào · Trang giới thiệu HitoGo"
    path: "/hub?demo=guest"
    breakpoints: [1440, 375]
    desc: "Trang giới thiệu cho người lao động và nhà máy. Không bắt đăng nhập."
  - id: khach-xem-viec
    title: "Lối vào · Khách xem danh sách việc"
    path: "/worker/jobs?demo=guest"
    breakpoints: [375, 1440]
    desc: "Khách xem việc, lương về tay ước tính ngay. Chưa chấm mức phù hợp; lọc theo kỹ năng, tiếng Nhật, lương, làm thêm giờ."
  - id: khach-xem-jd
    title: "Lối vào · Khách mở chi tiết việc"
    path: "/worker/jobs/mikawa-cnc?demo=guest"
    breakpoints: [375, 1440]
    desc: "Thấy đủ JD và lương, nút ứng tuyển đổi thành Đăng nhập. Đăng nhập xong quay về đúng việc này."
  - id: dang-nhap
    title: "Đăng nhập · Chọn cách đăng nhập"
    path: "/worker/login?demo=guest"
    breakpoints: [375, 1440]
    desc: "3 cách: Zalo, LINE, số điện thoại. Không có mật khẩu."
    branch: "Khách chọn cách nào"
  - id: dang-nhap-zalo
    title: "Đăng nhập · Cho phép Zalo"
    path: "/worker/login?demo=guest&sheet=zalo"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Sheet xin quyền Zalo (tên, ảnh). Có lối sang số điện thoại."
  - id: dang-nhap-line
    title: "Đăng nhập · Cho phép LINE"
    path: "/worker/login?demo=guest&sheet=line"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Như Zalo, cho người đã quen LINE ở Nhật."
  - id: dang-nhap-sdt
    title: "Đăng nhập · Số điện thoại + OTP"
    path: "/worker/login?demo=guest&sheet=phone"
    focus: [sheet]
    breakpoints: [375, 1440]
    desc: "Nhập số Nhật hoặc Việt, nhận mã OTP."
  - id: onboarding-visa
    title: "Hồ sơ 3 câu · Câu 1 · Tư cách lưu trú"
    path: "/worker/onboarding?demo=new"
    breakpoints: [375, 1440]
    desc: "Quét thẻ cư trú để AI chỉ gợi ý việc đúng visa. Visa + ngành là cổng đạt / không đạt."
  - id: onboarding-ky-nang
    title: "Hồ sơ 3 câu · Câu 2 · Kỹ năng & chứng chỉ"
    path: "/worker/onboarding?demo=scanned&step=1"
    breakpoints: [375, 1440]
    desc: "Chọn kỹ năng, số năm, chứng chỉ. Thấy ngay chứng chỉ nào tăng điểm."
  - id: onboarding-ngay-noi
    title: "Hồ sơ 3 câu · Câu 3 · Ngày bắt đầu & khu vực"
    path: "/worker/onboarding?demo=scanned&step=2"
    breakpoints: [375, 1440]
    desc: "Ngày đi làm được và thành phố đang ở, để AI tính đường đi và nhà máy cần người đúng lúc."
  - id: ai-cham-diem
    title: "AI dựng hồ sơ & chấm điểm"
    path: "/worker/analyzing?demo=profile"
    breakpoints: [375, 1440]
    desc: "AI dựng hồ sơ, chấm với từng JD. Xong tự sang danh sách việc phù hợp."
---

## Luồng này là gì

Người lao động từ lúc chưa đăng nhập tới khi có hồ sơ được AI chấm điểm. Khách xem việc tự do, chỉ đăng nhập khi muốn ứng tuyển.

## Mục tiêu

- Đăng nhập bằng Zalo / LINE / số điện thoại, không mật khẩu
- Hồ sơ đủ để chấm chỉ sau 3 câu, có quét thẻ cư trú
- Đăng nhập từ 1 việc thì quay về đúng việc đó

## Bối cảnh · yêu cầu

Bước 1–3 của userflow M2 (Team 7 Milestone 2 › Userflow). Nhân vật mẫu: Tuấn Anh, 26 tuổi, thợ tiện ở Aichi (phỏng vấn M1).

## Đi tiếp

- gioi-thieu → khach-xem-viec · Xem việc
- khach-xem-viec → khach-xem-jd · Mở 1 việc
- khach-xem-jd → dang-nhap · Đăng nhập để ứng tuyển
- dang-nhap → dang-nhap-zalo · Zalo
- dang-nhap → dang-nhap-line · LINE
- dang-nhap → dang-nhap-sdt · Số điện thoại
- dang-nhap-zalo → onboarding-visa · Cho phép
- dang-nhap-line → onboarding-visa · Cho phép
- dang-nhap-sdt → onboarding-visa · Nhập đúng OTP
- onboarding-visa → onboarding-ky-nang · Tiếp
- onboarding-ky-nang → onboarding-ngay-noi · Tiếp
- onboarding-ngay-noi → ai-cham-diem · Xong 3 câu
- ai-cham-diem → 02-tim-ung-tuyen/trang-chu · Xem việc phù hợp
