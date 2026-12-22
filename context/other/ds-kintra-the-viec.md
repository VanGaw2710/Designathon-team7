---
title: Thẻ việc KINTRA — bước 8 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-22
---

# Thẻ việc KINTRA — bước 8

> Code: `viecnhanh-prototype/src/components/JobSummaryCard.tsx`. Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Ba hình thức, một nguồn dữ liệu

| `variant` | Dùng khi | Đang dùng ở |
|---|---|---|
| row (mặc định) | Duyệt danh sách | Danh sách việc, việc tương tự, HR xem trước |
| compact | So nhanh vài việc | Kết quả AI chấm, gợi ý việc thay thế |
| featured | Việc phù hợp nhất, mỗi màn 1 thẻ | Đầu danh sách việc |

- Tên việc, lương thực nhận, nhãn điều kiện và chú thích chỗ ở được tính ở `useJobSummary`. Sửa 1 chỗ là đổi ở mọi thẻ dùng thông tin đó
- `nested` cho compact nằm trong thẻ khác

## 2. Prop chính

| Prop | Ý nghĩa | Ghi chú |
|---|---|---|
| `job` | Tin tuyển dụng | Lấy từ nguồn nào cũng được |
| `dorm` | Có ở ký túc xá không | Quyết định số thực nhận |
| `fit` | Mức phù hợp | Bỏ trống khi khách chưa có hồ sơ |
| `readOnly` | Bản xem trước của HR | Không link, không nút lưu |

## 3. Luật

- Nhãn Tài trợ, Tuyển gấp do thẻ tự đọc, chỉ hiện khi tin đang mở. Màn gọi thẻ không phải tự truyền
- Tặng Plus không hiện trên thẻ (LC-09, luật không dùng quà để lôi kéo ứng tuyển)
- Khách không thấy mức phù hợp và khoảng cách
- Người lao động chỉ thấy chữ mức phù hợp, không thấy %
- Link phủ cả thẻ. Nút lưu và nút ngày bắt đầu bấm riêng được
- Tin nháp chưa nhập lương hiện "—", không hiện số 0

## 4. Xem trước của HR

- Phần "Trong danh sách việc" là đúng thẻ `row`, đúng cỡ chữ và ngôn ngữ của người lao động
- Phần "Trong chi tiết việc" vẫn là bản tóm tắt riêng của HR, chưa phải màn chi tiết thật

## 5. Đã thu hồi

- `JobCard`, `Bento`, `JobRow`, `JobPass` và 2 thẻ viết tay ở màn AI chấm và Hồ sơ đã gửi
- `PeersTile` giữ theo đề xuất audit, hiện chưa màn nào gọi

## 6. Tin HR sang app người lao động

| Trạng thái tin | Danh sách việc | Mở bằng link |
|---|---|---|
| Nháp, chờ duyệt | Không hiện | Báo không tìm thấy |
| Đang tuyển | Hiện, chấm mức phù hợp như mọi tin | Gửi hồ sơ được |
| Tạm dừng, đã đóng | Không hiện | Xem được, không gửi được |

- Người lao động đọc tin qua `useJobs()` (`lib/store.ts`), không đọc thẳng `JOBS`. Áp cho danh sách, việc tương tự, AI chấm, bản đồ cơ hội, chatbot, gợi ý thay thế, học và onboarding
- Tìm 1 tin theo mã dùng `findJob(id, customJobs)`: tin gốc đã được HR sửa thì lấy bản sửa
- Tin chờ duyệt tự lên "Đang tuyển" sau 10 giây giả lập, kể cả khi HR đã rời màn (`useAutoReview`)
- Tin dừng đúng lúc đang gửi thì hồ sơ không được gửi và có thông báo
- Hồ sơ đã gửi trước đó giữ nguyên hạn 24 giờ
- Tên công ty hiện cho người lao động bỏ đuôi "Co., Ltd."
- Luật gốc: PRD L6-R09, L6-R11, L6-R14. Sửa tin đang tuyển áp dụng ngay, câu hỏi có duyệt lại không (L6-Q1) vẫn mở

## 7. Còn lại

- Zalo OA dùng dữ liệu riêng: chưa đọc tin HR, thẻ việc chưa gom
- Dữ liệu nằm trong trình duyệt: HR và người lao động phải mở trên cùng trình duyệt mới thấy tin của nhau
- Thẻ hồ sơ đã gửi (`AppCard`) là thẻ khác, không thuộc bước này
