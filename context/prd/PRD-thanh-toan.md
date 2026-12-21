---
# DỰNG (2026-11-22) — tài liệu mẫu của template. Repo dự án thay bằng PRD THẬT.
title: PRD — Luồng thanh toán
type: PRD
ban_goc: viết tay (DỰNG)
dong_bo: 2026-11-18
---

# PRD — Luồng thanh toán

> **DỰNG** — nội dung minh hoạ cấu trúc PRD. Số liệu là giả định, không phải dữ liệu thật.

## 1. Bối cảnh

- Người dùng vào bước thanh toán nhưng bỏ dở ở màn chọn phương thức: tỉ lệ thoát giả định **38%**
- Nguyên nhân chính (theo research): không thấy rõ phí, không biết trả góp có được không, nút tiếp tục bị che trên màn nhỏ

## 2. Mục tiêu

| Chỉ số | Hiện tại | Mục tiêu |
|---|---|---|
| Thoát ở màn chọn phương thức | 38% | ≤ 28% |
| Thời gian hoàn tất thanh toán | 95 giây | ≤ 60 giây |
| Đơn lỗi do sai phương thức | 4,2% | ≤ 2% |

## 3. Phạm vi

**Trong phạm vi:** chọn phương thức · xác nhận đơn · kết quả thành công / thất bại
**Ngoài phạm vi:** nhập mã giảm giá (giai đoạn 2), lưu thẻ cho lần sau

## 4. User story

1. Là người mua, tôi muốn thấy tổng tiền cuối cùng ngay ở màn chọn phương thức để không bất ngờ ở bước sau
2. Là người mua, tôi muốn biết phương thức nào có ưu đãi để chọn nhanh
3. Là người mua bị lỗi thanh toán, tôi muốn biết lý do và thử lại bằng cách khác mà không mất giỏ hàng

## 5. Yêu cầu chức năng

| ID | Yêu cầu | Ưu tiên |
|---|---|---|
| F1 | Mặc định chọn sẵn "Thanh toán khi nhận hàng" | P0 |
| F2 | Hiện ưu đãi theo phương thức (vd giảm 200.000đ đơn từ 5.000.000đ) | P0 |
| F3 | Nút "Tiếp tục" dính đáy, luôn thấy trên màn 375px | P0 |
| F4 | Màn thất bại giữ nguyên giỏ, gợi ý phương thức khác | P1 |

## 6. Tiêu chí nghiệm thu

- [ ] Đổi phương thức → tổng tiền cập nhật dưới 300ms
- [ ] Màn 375×812 thấy đủ 4 phương thức + nút Tiếp tục không cần cuộn
- [ ] Thất bại → bấm "Thử lại" quay về màn chọn phương thức, giỏ không đổi

## 7. Tài liệu liên quan

- SAS — Đặc tả luồng thanh toán
- Research — Hành vi thanh toán trên mobile
