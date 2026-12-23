---
title: Sitemap — Việc Nhanh (KINTRA)
type: Note
ban_goc: viết tay
dong_bo: 2026-12-21
---

# Sitemap — Việc Nhanh (KINTRA)

> Vẽ từ route thật trong `viecnhanh-prototype/src/app`, ngày 2026-12-21. 24 trang · 2 khu (Người lao động · HR nhà máy) + 2 trang chung.
> Đi kèm: `context/other/user-flow.md` (luồng theo tính năng). Sơ đồ viết bằng Mermaid.

**Quy ước**

- `:id` = tham số trên đường dẫn (mã việc, mã hồ sơ…)
- Trang ghi *(trong menu)* là trang nằm trên thanh điều hướng; còn lại mở từ nút trong trang khác
- Bảng trượt (sheet) không phải trang riêng — ghi ở mục con, mở bằng `?sheet=`

---

## 1. Toàn bộ trang

```mermaid
flowchart TD
  ROOT["KINTRA<br/>Việc Nhanh"] --> HUB["/hub<br/>Trang giới thiệu · chọn vai"]
  ROOT --> ZALO["/zalo-oa<br/>Mô phỏng kênh Zalo OA"]
  HUB --> WK["Khu Người lao động<br/>/worker/*"]
  HUB --> HR["Khu HR nhà máy<br/>/hr/*"]

  WK --> W0["/worker<br/>Đăng nhập Zalo · LINE · SĐT"]
  WK --> WOB["/worker/onboarding<br/>Hồ sơ 3 câu"]
  WK --> WAN["/worker/analyzing<br/>AI chấm"]
  WK --> WJ["/worker/jobs<br/>Trang chủ và danh sách việc (menu)"]
  WJ --> WJD["/worker/jobs/:id<br/>Chi tiết việc"]
  WJD --> WIM["/worker/improve<br/>Bổ sung · AI chấm lại"]
  WK --> WAP["/worker/applications<br/>Hồ sơ đã gửi (menu)"]
  WAP --> WST["/worker/start<br/>Chuẩn bị ngày 1"]
  WST --> WSA["/worker/safety<br/>Học an toàn"]
  WST --> WWA["/worker/wallet<br/>Ví ứng lương"]
  WK --> WPR["/worker/profile<br/>Tôi (menu)"]
  WPR --> WPL["/worker/plus<br/>Gói KINTRA Plus"]
  WJ --> WAS["/worker/ask<br/>Hỏi trợ lý AI"]
  WAN --> WLE["/worker/learn<br/>Học & ôn thi"]

  HR --> HSU["/hr/signup<br/>Đăng ký công ty"]
  HR --> H0["/hr<br/>Tổng quan ứng viên (menu)"]
  H0 --> HCA["/hr/candidates/:id<br/>Chi tiết ứng viên"]
  HR --> HJ["/hr/jobs<br/>Tin tuyển dụng (menu)"]
  HJ --> HJN["/hr/jobs/new<br/>Đăng tin bằng AI"]
  HJ --> HJI["/hr/jobs/:id<br/>Hồ sơ theo tin"]
  HJ --> HJE["/hr/jobs/:id/edit<br/>Sửa tin"]
  HJI --> HCA
  HR --> HAT["/hr/attendance<br/>Xác nhận ca (menu)"]
  HR --> HPL["/hr/plan<br/>Gói & thanh toán (menu)"]
```

---

## 2. Khu Người lao động — `/worker/*` (điện thoại)

**Menu dưới cùng (3 mục):** Việc làm · Hồ sơ đã gửi · Tôi. Ví ứng lương đang **ẩn khỏi menu**, vào từ Chuẩn bị ngày 1 hoặc Tôi.

| Trang | Route | Cần đăng nhập |
|---|---|---|
| Đăng nhập | `/worker/login` · sheet `zalo` · `line` · `phone` | Không |
| Hồ sơ 3 câu | `/worker/onboarding` · `?step=0..2` · `?edit=1` | Có |
| AI chấm | `/worker/analyzing` | Có |
| **Trang chủ** | `/worker/jobs` (`/worker` tự chuyển về đây) | Không (khách xem được) |
| **Danh sách việc** | `/worker/jobs?list=1` · `q` · `f` · `skill` · `pref` · `jlpt` · `pay` · `ot` · `sort` · `view=map` | Không (khách xem được) |
| Chi tiết việc | `/worker/jobs/:id` · sheet `path` · `apply` · `done` · `anyway` | Xem: không · Ứng tuyển: có |
| Bổ sung · chấm lại | `/worker/improve?job=:id` | Có |
| **Hồ sơ đã gửi** | `/worker/applications` · `?app=:id` | Có |
| Chuẩn bị ngày 1 | `/worker/start?app=:id` | Có · đã được duyệt |
| Học an toàn | `/worker/safety` · `?from=start` | Có · đã nhận việc |
| Ví ứng lương | `/worker/wallet` | Có · mở khi có ca đã xác nhận |
| Hỏi trợ lý AI | `/worker/ask` | Có |
| **Tôi** | `/worker/profile` | Có |
| Gói Plus | `/worker/plus` · sheet `open` | Có |
| Học & ôn thi | `/worker/learn` · `?cert=:id` · `?job=:id` | Có |

```mermaid
flowchart LR
  subgraph NAV["Menu dưới"]
    N1["Việc làm"]
    N2["Hồ sơ đã gửi"]
    N3["Tôi"]
  end
  N1 --> J["/worker/jobs"] --> JD["/worker/jobs/:id"]
  J --> AS["/worker/ask<br/>từ thẻ nổi bật"]
  JD --> IM["/worker/improve"] --> LE["/worker/learn"]
  N2 --> AP["/worker/applications"] --> ST["/worker/start"]
  ST --> SA["/worker/safety"]
  ST --> WA["/worker/wallet<br/>ẩn khỏi menu"]
  N3 --> PR["/worker/profile"]
  PR --> PL["/worker/plus"]
  PR --> WA
  PR --> OB["/worker/onboarding?edit=1"]
```

---

## 3. Khu HR nhà máy — `/hr/*` (máy tính)

**Menu trái (5 mục):** Tổng quan · Tin tuyển dụng · Xác nhận ca · Gói & thanh toán · Công ty. Đăng ký chạy toàn màn, không có menu.

| Trang | Route | Điều kiện |
|---|---|---|
| Đăng ký công ty | `/hr/signup` · `?step=1..3` · `?step=wait` | Chưa có công ty |
| **Công ty** — trạng thái | `/hr/signup?view=status` | Đã gửi đăng ký |
| **Tổng quan** ứng viên | `/hr` | — |
| Chi tiết ứng viên | `/hr/candidates/:id` · `?mode=approve` · `decline` | — |
| **Tin tuyển dụng** | `/hr/jobs` · `?filter=` · `?close=:id` | — |
| Đăng tin bằng AI | `/hr/jobs/new` · `?step=reading/form/preview/review` | Gửi duyệt: công ty đã xác minh |
| Hồ sơ theo tin | `/hr/jobs/:id` · `?tab=` | — |
| Sửa tin | `/hr/jobs/:id/edit` | — |
| **Xác nhận ca** | `/hr/attendance` · `?date=` | Có người đã vào làm |
| **Gói & thanh toán** | `/hr/plan` · `?change=` · bảng Đẩy tin `?boost=:id` | Đẩy tin: gói Tuyển nhanh + tin đang tuyển |

```mermaid
flowchart LR
  subgraph NAV["Menu trái"]
    M1["Tổng quan"]
    M2["Tin tuyển dụng"]
    M3["Xác nhận ca"]
    M4["Gói & thanh toán"]
    M5["Công ty"]
  end
  M1 --> O["/hr"] --> C["/hr/candidates/:id"]
  M2 --> J["/hr/jobs"]
  J --> JN["/hr/jobs/new"]
  J --> JI["/hr/jobs/:id"] --> C
  J --> JE["/hr/jobs/:id/edit"]
  J --> BS["Bảng Đẩy tin"]
  M3 --> AT["/hr/attendance"]
  M4 --> PL["/hr/plan"] --> BS
  M5 --> SU["/hr/signup?view=status"]
```

---

## 4. Trang chung

| Trang | Route | Ghi chú |
|---|---|---|
| Giới thiệu · chọn vai | `/hub` | Lối vào 2 khu |
| Zalo OA | `/zalo-oa` · `?scenario=first/status/recommend/event` | Mô phỏng kênh thông báo, không phải trang thật trong app |
| Trang gốc app | `/` | Chuyển thẳng sang `/worker/jobs`. Trong workspace `/` là trang Tổng quan dự án, nên lối vào app là `/hub` |

---

## 5. Điểm cần soát

- **Ví ứng lương ẩn khỏi menu** — chỉ vào được từ Chuẩn bị ngày 1 và Tôi. Cần chốt có đưa lại vào menu sau khi có ca xác nhận hay không
- **Công ty** trong menu HR trỏ vào trang đăng ký (`?view=status`), chưa có trang hồ sơ công ty riêng để sửa thông tin sau khi đã xác minh
- **HR chưa có** trang Báo cáo và Cài đặt (trước đây là mục menu bị khoá, đã bỏ)
- Khách xem được Việc làm và Chi tiết việc; mọi trang khác của người lao động cần đăng nhập
