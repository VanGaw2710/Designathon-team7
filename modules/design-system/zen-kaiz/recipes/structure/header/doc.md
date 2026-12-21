---
ten: Header
tang: recipe-structure
vai_tro: Thanh đầu trang desktop — logo / tiêu đề kèm breadcrumb, slot nav ngang, nút hành động, slot avatar; khung hẹp tự ẩn nav và gom nút phụ vào menu "…".
muc: nhap
slug: header
level: Organism
group: Components
order: 92
figma: Không có trong file FREE (PRO Top-Nav) — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: thanh đầu trang, đầu trang, tiêu đề trang, thanh công cụ trang, header, page header, top bar, app header
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0, rà TopAppBar (giữ TopAppBar cho mobile, user chốt 2026-12-14)
ly_do_tang: User chốt 2026-12-14 tạo Header mới cho desktop thay vì mở rộng TopAppBar (doc TopAppBar giới hạn mobile, đã chốt)
aid_type: main
aid_summary: "Header: thanh trên cùng của trang desktop, cho biết đang ở đâu và đặt các hành động của cả trang."
aid_usage: Đặt Breadcrumbs vào breadcrumb và tên trang vào title; nav chỉ dùng cho vài link hoặc Tabs ngang. Truyền actions thay vì tự đặt nút, đánh dấu tối đa một hành động primary để nó luôn hiện khi khung hẹp. Màn mobile một cột có nút Quay lại thì dùng Top App Bar.
aid_use_when:
  - "Đầu trang Flow viewer có breadcrumb, tên luồng và nút Chia sẻ"
  - "Đầu trang cài đặt có một nút Sửa"
  - "Thanh trên cùng của khung app có logo và nút thông báo"
aid_dont:
  - text: "Thanh đầu màn mobile có nút Quay lại"
    use: "top-app-bar"
  - text: "Điều hướng chính giữa các khu vực của ứng dụng"
    use: "sidebar-nav"
aid_keywords:
  - "đầu trang"
  - "tiêu đề trang"
  - "thanh công cụ trang"
  - "header"
  - "page header"
  - "top bar"
aid_anatomy:
  - part: "Leading"
    desc: "Slot trái cho logo hoặc nút mở menu."
  - part: "Breadcrumb"
    desc: "Slot nhỏ phía trên tiêu đề cho Breadcrumbs."
  - part: "Title"
    desc: "Tên trang, cắt khi thiếu chỗ, fade-in khi đổi."
  - part: "Nav"
    desc: "Slot link hoặc Tabs ngang, ẩn khi khung hẹp hơn 42rem."
  - part: "Actions"
    desc: "Nút hành động; khung hẹp hơn 48rem chỉ giữ nút primary, nút phụ vào menu ba chấm."
  - part: "Trailing"
    desc: "Slot phải cùng cho Avatar hoặc nút thông báo."
---
## Import
```tsx
import { Header, type HeaderAction } from '@zen/recipes/structure/header/Header';
```

## Anatomy
`Leading` → [`Breadcrumb` · `Title`] → `Nav` → `Actions` (phụ … · chính) → `Trailing`.

## Co giãn
Theo bề rộng **khung chứa** (container query `@container`), không theo viewport — đặt trong panel hẹp cũng tự gọn.

| Bề rộng khung | Nav | Actions |
|---|---|---|
| ≥ 48rem | hiện | đủ nút, nút chính cuối |
| 42–48rem | hiện | nút phụ vào `PopoverMenu` "…", nút chính giữ |
| < 42rem | ẩn | như trên |

## Header hay TopAppBar
| | `Header` | `TopAppBar` |
|---|---|---|
| Khổ | desktop, khung app có sidebar | mobile 1 cột |
| Trái | logo / nút menu | nút Back / logo |
| Breadcrumb · nav | có | không |
| Hành động | danh sách, tự gom khi hẹp | tối đa 2 IconButton |

## Token naming
| Phần | Class |
|---|---|
| Nền | solid `zen-bg-layer-2` · glass `glass zen-bg-layer-2_glass` |
| Viền dưới | `border-b zen-border-neutral_pale` |
| Tiêu đề | `text-zen-body_lg font-zen-bold zen-object-primary` |
| Cao tối thiểu | `min-h-14` |
| Nút | `Button size="sm"` — chính `primary`, phụ `tertiary` |

## Do / Don't
- **Do:** tối đa 1 action `primary`; còn lại để Header tự gom.
- **Do:** trong App Shell, nút mở menu mobile đặt ở `leading` (App Shell báo `compact`).
- **Don't:** nhét form / ô tìm kiếm dài vào `nav` — dùng hàng riêng dưới Header.
- **Don't:** dùng Header cho màn mobile có Back — dùng `TopAppBar`.

## A11y
`<header>` + tiêu đề `<h1>` (1 Header / trang). Menu "…" có `aria-label` "Thêm hành động", mở bằng phím, Esc trả focus.

## @Demo UI Demo
Đổi bề rộng khung 56rem · 45rem · 24rem để thấy nút phụ gom vào "…" rồi nav ẩn.

## @Variants Biến thể · Slot & nền
Logo + tiêu đề · chỉ tiêu đề + 1 nút · glass trên nền ảnh.
