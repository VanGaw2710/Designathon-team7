---
title: Thẻ việc KINTRA — bước 8 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Thẻ việc KINTRA — bước 8

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/JobSummaryCard.tsx`. Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Một dáng thẻ, mọi nơi dùng chung

Đổi 2026-12-24: bỏ 3 hình thức row, compact, featured. Từ trên xuống: ảnh 72, tên việc và tên Nhật, nút lưu · về tay mỗi tháng và lương giờ · công ty · nơi làm, ga, phút đi bộ · ca, tăng ca, ngày nghỉ · ký túc xá, hợp đồng · tiêu chí đạt và thiếu · ngày đăng, hạn nộp.

## 2. Prop chính

| Prop | Ý nghĩa | Ghi chú |
|---|---|---|
| `job` | Tin tuyển dụng | Lấy từ nguồn nào cũng được |
| `dorm` | Có ở ký túc xá không | Quyết định số thực nhận |
| `selected`, `onSelect` | Đang mở ở khung xem trước | Từ 1024px |
| `nested` | Nằm trong thẻ khác | Không đổ bóng |
| `readOnly` | Bản xem trước của HR | Không link, không nút lưu |

## 3. Luật

- Nhãn Tài trợ, Tuyển gấp do thẻ tự đọc, chỉ hiện khi tin đang mở
- Tặng Plus không hiện trên thẻ (LC-09, luật không dùng quà để lôi kéo ứng tuyển)
- Khách không thấy tiêu chí và khoảng cách
- Không dùng nhãn chung như "Tương thích cao", không hiện %
- Link phủ cả thẻ. Nút lưu bấm riêng được
- Tin nháp chưa nhập lương hiện "—", không hiện số 0
- Ga, giờ ca, ngày đăng của tin demo là số minh hoạ (`lib/job-facts.ts`). Tin HR tự tạo thì không bịa

## 4. Xem trước của HR

- Phần "Trong danh sách việc" là đúng thẻ này, đúng cỡ chữ và ngôn ngữ của người lao động
- Phần "Trong chi tiết việc" vẫn là bản tóm tắt riêng của HR, chưa phải màn chi tiết thật

## 5. Đã thu hồi

- `JobCard`, `Bento`, `JobRow`, `JobPass` và 2 thẻ viết tay ở màn AI chấm và Hồ sơ đã gửi
- `PeersTile` giữ theo đề xuất audit, hiện chưa màn nào gọi

## 6. Tin HR sang app người lao động

| Trạng thái tin | Danh sách việc | Mở bằng link |
|---|---|---|
| Nháp, chờ duyệt | Không hiện | Báo không tìm thấy |
| Đang tuyển | Hiện, so tiêu chí như mọi tin | Gửi hồ sơ được |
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
