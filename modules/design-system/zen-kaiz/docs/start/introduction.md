---
name: Giới thiệu
order: 1
description: ZEN Kaiz — design system của khung Workspace, xếp 7 tầng. Token giải mã từ file .fig, gần 90 component có animation, light/dark, chart SVG và template trang. Sẵn sàng vibecode.
keywords: intro bắt đầu getting started license ban quyen
noticeTitle: ZEN Kaiz Design System
noticeBadge: Free · Dizai Studio
notice: Bản code hoá từ file Free do Dizai Studio phát hành. Xem điều kiện sử dụng trước khi đưa vào sản phẩm thật.
noticeHref: https://zen.dizai.studio/#faq
noticeLabel: Điều kiện sử dụng
---
## @Overview Tổng quan
**ZEN Kaiz Design System** là bản code hoá file `ZEN Kaiz - Design System (FREE).fig`. Mọi giá trị (màu, size, radius, chữ, shadow, icon) được **giải mã thẳng từ file .fig** bằng script — không gõ tay, không đoán.

| Hạng mục | Số lượng | Nguồn |
|---|---|---|
| Semantic color (Light + Dark) | 399 | Collection `Mode Colors (Semantic)` |
| Component color (Neutral + Brand) | 114 | `Component Colors (Theme)` |
| Component size (Compact + Comfortable) | 182 | `Component Size` |
| Radius (Rounded + Standard) | 25 | `Corner Radius` |
| Text style (Base 14 + Base 16) | 26 | `Typography Configuration` + Text styles |
| Effect / Shadow | 15 + 6 blur | Effect styles |
| Icon | 1.585 | Component `icon-*` |

### 5 mode chuyển được ngay (nút trên header)
- **Light / Dark** — `data-theme`
- **Emphasis** Neutral / Brand — `data-emphasis` (Primary đen ↔ hồng)
- **Radius** Rounded / Standard — `data-radius`
- **Density** Compact / Comfortable — `data-density`
- **Type scale** Base 14 / Base 16 — `data-type`

## @Workflow Cách dùng với AI (vibecode)
1. Mở dự án: `npm run dev` → http://localhost:4190 → tab **Design System** › ZEN Kaiz.
2. AI đọc **`/design-system/zen-kaiz/llms.txt`** trước — chỉ mục mọi trang: tên · công dụng · dòng import · đường tới `doc.md`.
3. Prompt cho AI: *"Đọc `modules/design-system/zen-kaiz/CLAUDE.md` (luật tầng) và `doc.md` của component cần dùng, dựng màn X chỉ bằng component ZEN"*.
4. Người tìm component ở trang **Tổng quan component** (ô tìm + lọc tầng, mỗi thẻ có demo thật) hoặc mục lục trái.
5. Mỗi trang component có 3 tab: **Tổng quan** (demo · Usage · Anatomy · Best practices · Ví dụ kèm Mô tả / Code) · **Properties** (bảng prop sinh từ TypeScript · token) · **Accessibility** (bàn phím · ARIA · tiêu chí WCAG cần soát).

### Cấu trúc 7 tầng
```
modules/design-system/zen-kaiz/
  tokens/            T1 Token — tokens.css (sinh từ .fig) · utility.css (22 họ × 11 mức + chart)
  foundation/<tên>/  T2 Foundation — nút, ô nhập, nhãn, lớp phủ
  recipes/ui/        T3a Recipe UI — tìm kiếm, chỉ số, biểu đồ, command palette
  recipes/structure/ T3b Recipe Structure — thẻ, thanh điều hướng, canvas
  snowflake/workspace/ T4 Snowflake — khối riêng của khung app Workspace
  templates/         T5 Template — bố cục cả trang (workspace, docs, dashboard…)
  docs/              trang Bắt đầu · Foundation + dữ liệu docs sinh tự động
```
Mỗi thư mục component: `index.ts` · `<Tên>.tsx` · `doc.md` (luật + hướng dẫn AI) · `examples.tsx` (demo chạy được = phần Ví dụ của trang). T6 Screen · T7 Flow = các màn / luồng của dự án.
