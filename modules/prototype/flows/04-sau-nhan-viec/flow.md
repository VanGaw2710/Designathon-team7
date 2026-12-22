---
# Việc Nhanh (KINTRA) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Sau khi nhận việc
group: Người lao động
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: an-toan
    title: "Học an toàn trước ngày đầu"
    path: "/worker/safety?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Học an toàn (Anzen Kyoiku) bằng tiếng Việt, làm quiz, nhận chứng nhận."
  - id: ung-luong
    title: "Ứng lương đã làm (EWA)"
    path: "/worker/wallet?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Rút trước phần lương đã làm, phí hiện rõ trước khi xác nhận."
  - id: hoi-senpai
    title: "Hỏi người Việt đang làm (Senpai)"
    path: "/worker/ask?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Hỏi ẩn danh người Việt đang làm ở nhà máy."
  - id: ho-so
    title: "Hồ sơ của tôi"
    path: "/worker/profile?demo=accepted"
    breakpoints: [375, 1440]
    desc: "Thông tin cá nhân, chứng nhận an toàn, đổi ngôn ngữ / giao diện."
---

## Luồng này là gì

Những việc người lao động làm sau khi nhận việc: học an toàn, ứng lương, hỏi người đi trước, quản lý hồ sơ.

## Mục tiêu

- Giảm nghỉ việc sớm do chưa học an toàn / rào cản ngôn ngữ (M1 Key Finding 4)
- Ứng lương đúng dạng EWA, không thành cho vay (M1 Key Finding 5)

## Bối cảnh · yêu cầu

Màn mở rộng ngoài 8 bước M2, theo các phát hiện M1.

## Đi tiếp

- an-toan → ung-luong · Mở ví
- ung-luong → hoi-senpai · Hỏi người đi trước
- hoi-senpai → ho-so · Tôi
