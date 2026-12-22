---
title: Bảng dữ liệu KINTRA — bước 9 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-22
---

# Bảng dữ liệu KINTRA — bước 9

> Code: `viecnhanh-prototype/src/components/DataTable.tsx` · `components/hr/CandidateTable.tsx` · CSS: `app/globals.css` › Table.
> Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Có gì

| Component | Vai trò | Đang dùng ở |
|---|---|---|
| `DataTable` | Khung bảng chung | Tin tuyển dụng, xác nhận ca, phí tuyển, hoá đơn |
| `CandidateTable` | Danh sách ứng viên | Tổng quan HR, hồ sơ theo tin |
| `ExcludedCandidates` | Người bị loại vì visa | Hai màn trên |

- `useCandidates(jobId)` lấy và xếp hạng hồ sơ của 1 tin, dùng chung cho hai màn

## 2. Khai báo cột

| Thuộc tính | Ý nghĩa | Ghi chú |
|---|---|---|
| `rowHeader` | Ô tên dòng | Mỗi bảng đúng 1 cột |
| `from` | Ẩn khi màn hẹp hơn lg hoặc xl | Kỹ năng, ngày bắt đầu |
| `hideHeader` | Tiêu đề chỉ để đọc | Cột nút bấm |

- `size`: md cho danh sách chính, sm cho bảng phụ trong thẻ. `flat` khi đã nằm trong thẻ khác. `top` khi dòng có nhiều hàng chữ
- `caption` bắt buộc: tên bảng cho trình đọc màn hình

## 3. Chọn nhiều dòng

- Chỉ dòng chọn được mới có ô chọn. Với ứng viên: qua cổng visa, Rất phù hợp, chưa trả lời
- Ô "chọn tất cả" ở đầu bảng chỉ tính dòng đang hiện, có 3 trạng thái: không, một phần, hết
- Màn hẹp: ô "chọn tất cả" có chữ, nằm trên danh sách thẻ

## 4. Mở 1 dòng

- `RowLink` phủ cả dòng: bấm đâu cũng mở, mở được tab mới, bàn phím chỉ dừng 1 lần
- Ô chọn nằm trên link nên bấm riêng được

## 5. Còn lại

- Bảng so sánh gói (HR và Plus) là bảng đối chiếu, giữ viết tay
- Bảng ứng viên vừa khít ở 1440px, ở 1280px phải cuộn ngang khoảng 107px
- Bảng Tin tuyển dụng ở màn hẹp vẫn cuộn ngang, chưa có dạng thẻ
- Chưa có sắp xếp theo cột và phân trang, vì chưa màn nào cần
