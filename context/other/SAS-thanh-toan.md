---
# DỰNG (2026-11-22) — tài liệu mẫu của template. Repo dự án thay bằng SAS THẬT.
title: SAS — Đặc tả luồng thanh toán
type: SAS
ban_goc: viết tay (DỰNG)
dong_bo: 2026-11-19
---

# SAS — Đặc tả luồng thanh toán

> **DỰNG** — minh hoạ cấu trúc đặc tả (Screen · State · Rule). Không phải đặc tả thật.

## 1. Danh sách màn

| Màn | State | Prototype |
|---|---|---|
| Chọn phương thức | mặc định · đang tải · lỗi mạng | `chon-phuong-thuc.html` |
| Xác nhận đơn | mặc định · đang xử lý | `xac-nhan.html` |
| Kết quả | thành công · thất bại | `thanh-cong.html` · `that-bai.html` |

## 2. Màn Chọn phương thức

**Thành phần**

- Danh sách radio: COD · Thẻ ATM nội địa · Visa / Mastercard · Ví điện tử
- Dòng ưu đãi dưới mỗi phương thức (nếu có)
- Nút "Tiếp tục" dính đáy

**Rule**

| ID | Điều kiện | Hành vi |
|---|---|---|
| R1 | Vào màn lần đầu | Chọn sẵn COD |
| R2 | Đơn từ 5.000.000đ, chọn Visa | Hiện "Giảm 200.000đ", trừ vào tổng |
| R3 | Mất mạng khi bấm Tiếp tục | Giữ lựa chọn, hiện thông báo lỗi kèm nút Thử lại |

## 3. Màn Kết quả

- **Thành công:** mã đơn · thời gian giao dự kiến · nút "Xem đơn hàng"
- **Thất bại:** lý do (từ cổng thanh toán) · nút "Thử lại" · nút "Đổi phương thức"

## 4. Tracking

| Sự kiện | Khi | Thuộc tính |
|---|---|---|
| `payment_method_selected` | Đổi phương thức | `method`, `has_promo` |
| `payment_submitted` | Bấm Tiếp tục | `method`, `amount` |
| `payment_result` | Hiện màn kết quả | `status`, `reason` |
