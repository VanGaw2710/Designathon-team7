---
# Việc Nhanh (HitoGo) — app ở viecnhanh-prototype/src/app, chạy cùng origin qua route group src/app/(viecnhanh). ?demo=<kịch bản> dựng sẵn dữ liệu (viecnhanh-prototype/src/lib/store.ts › SCENARIOS)
title: Kênh Zalo OA
group: Kênh thông báo
source: viecnhanh-prototype/src/app
docs: []
states:
  - id: lan-dau
    title: "Chat 3 câu lần đầu"
    path: "/zalo-oa?scenario=first"
    breakpoints: [1440, 375]
    desc: "Trả lời 3 câu ngay trong Zalo, không cần mở web."
  - id: trang-thai-moi
    title: "Báo trạng thái · mời phỏng vấn"
    path: "/zalo-oa?scenario=status&to=interview"
    breakpoints: [1440, 375]
    desc: "Tin báo được duyệt + lịch phỏng vấn."
  - id: trang-thai-tu-choi
    title: "Báo trạng thái · bị từ chối"
    path: "/zalo-oa?scenario=status&to=rejected"
    breakpoints: [1440, 375]
    desc: "Tin báo từ chối kèm gợi ý bổ sung."
  - id: trang-thai-het-han
    title: "Báo trạng thái · hết hạn 24h"
    path: "/zalo-oa?scenario=status&to=expired"
    breakpoints: [1440, 375]
    desc: "Tin báo hết hạn kèm 3 việc thay thế."
  - id: goi-y-dat
    title: "Gợi ý việc đạt phần lớn yêu cầu"
    path: "/zalo-oa?scenario=recommend&rec=pass"
    breakpoints: [1440, 375]
    desc: "Chỉ đẩy việc đủ ngưỡng, bấm là mở JD."
  - id: goi-y-chua-dat
    title: "Gợi ý khi chưa có việc đủ ngưỡng"
    path: "/zalo-oa?scenario=recommend&rec=below"
    breakpoints: [1440, 375]
    desc: "Nói thật chưa có việc đủ ngưỡng, chỉ cách tăng điểm."
  - id: su-kien
    title: "Sự kiện / nhóm cộng đồng"
    path: "/zalo-oa?scenario=event"
    breakpoints: [1440, 375]
    desc: "Tin sự kiện và nhóm người lao động."
---

## Luồng này là gì

Các tin Zalo OA gửi người lao động: hồ sơ 3 câu, báo trạng thái, gợi ý việc.

## Mục tiêu

- Người lao động nhận kết quả ở kênh họ đang dùng (Zalo)
- Chỉ gợi ý việc đủ ngưỡng, không spam

## Bối cảnh · yêu cầu

Key feature M2: thông báo việc qua Zalo. M1 Key Finding 3: đăng ký Zalo rời rạc, thiếu cấu trúc.
