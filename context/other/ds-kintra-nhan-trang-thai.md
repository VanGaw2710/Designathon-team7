---
title: Khung nền, nhãn, ảnh đại diện và trạng thái KINTRA — bước 6 Design System
type: Note
ban_goc: viết tay
dong_bo: 2026-12-24
---

# Khung nền, nhãn, ảnh đại diện và trạng thái KINTRA — bước 6

> **2026-12-24: giao diện theo HitoGo Design System v1.0.** Chỗ nào khác với `ds-hitogo-v1.md` thì theo file đó.

> Code: `viecnhanh-prototype/src/components/{Surface,Badge,Avatar}.tsx` · bảng trạng thái: `lib/status.ts` · CSS: `app/globals.css` › Surfaces, Badge, Avatar.
> Lộ trình: `ds-kintra-tong-hop.md`.

## 1. Trạng thái hồ sơ: 1 bảng cho 2 vai

Mỗi trạng thái có 1 kiểu nhãn, hai vai nhìn giống nhau. Chữ khác nhau vì mỗi bên cần biết một điều khác.

| Trạng thái | Người lao động / HR thấy | Kiểu nhãn |
|---|---|---|
| `sent` | Đã gửi / New | Nền xanh đậm |
| `viewed` | HR đang xem / Viewed | Nền xám |
| `approved` | Mời phỏng vấn / Interview invited | Viền liền, dấu check |
| `hired` | Đã nhận việc / Hired | Nền xanh đậm, dấu xác nhận |
| `rejected` | Chưa phù hợp / Declined | Viền đứt |
| `expired` | Hết hạn 24h / Expired · auto-declined | Viền đứt, đồng hồ cát |

- `hired` không lưu riêng: HR đã mời và người lao động đã nhận việc thì `appState()` trả về `hired`
- Tin tuyển dụng (`POST`) và xác minh (`VERIFY`) nằm cùng file
- Đổi chữ hoặc màu của trạng thái thì sửa `lib/status.ts`, không sửa ở màn

## 2. Badge

Chỉ để đọc. Bấm được thì dùng `Chip`.

| Prop | Giá trị | Ghi chú |
|---|---|---|
| `tone` | neutral, brand, solid, outline, dashed, positive, warning, negative | Mặc định neutral |
| `size` | sm (20px), md (24px) | Mặc định sm |
| `icon`, `as` | Tên icon; span, li, p | Nhãn trong danh sách dùng `as="li"` |

- Nằm trên nền xanh (`.ink`, `.pass`) thì nhãn tự đổi màu
- Chữ dài quá khung thì rút gọn bằng dấu ba chấm
- Có sẵn: `ApplicationBadge`, `PostStatusBadge`, `VerifyBadge`

## 3. Tiêu chí (`components/Criteria.tsx`)

Thay cho `FitIndicator` và `MatchLabel`, đã bỏ 2026-12-24.

- `CriteriaTags`: nhãn nhỏ trên thẻ việc. Trong danh sách HR dùng `missingOnly` để chỉ nêu mục thiếu
- `CriteriaRows`: từng dòng ở chi tiết việc, khung xem trước, trang ứng viên
- `MetCount`: "Đạt 5/6 tiêu chí"
- Dữ liệu từ `matchChips()` trong `lib/scoring.ts`. Người lao động không thấy số điểm

## 4. Avatar

| Prop | Giá trị | Ghi chú |
|---|---|---|
| `shape` | circle, square | circle cho người, square cho công ty |
| `size` | xs 32, sm 40, md 48, lg 64 | Mặc định sm |
| `label` | Chữ cho trình đọc màn hình | Chỉ cần khi tên không hiện cạnh ảnh |

Thiếu ảnh hoặc ảnh hỏng thì hiện chữ cái đầu. `CompanyLogo` dùng chung Avatar.

## 5. Surface

| `variant` | Dùng khi | Class |
|---|---|---|
| raised | Khối chính, có bóng | `.card` |
| outline | Khối phụ, chỉ viền | `.card-flat` |
| inset | Ô chìm trong khối khác | `.well` |
| accent | Nền xanh, mỗi màn tối đa 1 | `.ink` |

`pad`: none, sm 16px, md 20px, lg 24px, xl 32px.

## 6. Còn lại

- Khối nền xanh viết tay và vài khối đổi nền theo điều kiện vẫn dùng class, chưa qua `Surface`
- Zalo OA có bộ chữ trạng thái riêng ("Đang chờ", "Hẹn phỏng vấn", "Từ chối"), chưa khớp với app. Chờ chốt
