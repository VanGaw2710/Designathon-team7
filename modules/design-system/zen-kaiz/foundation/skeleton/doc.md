---
ten: Skeleton
tang: foundation
vai_tro: Khối giữ chỗ khi tải dữ liệu — hình (Rectangle/Pill/Round/Square), dòng chữ, tiêu đề; có shimmer.
muc: chot
slug: skeleton
level: Atom
group: Components
order: 33
figma: Skeleton › Skeleton/Shapes · Skeleton/Body-Text · Skeleton/Heading-Text
keywords: khung giữ chỗ, đang tải, tải dữ liệu, hiệu ứng shimmer, skeleton, placeholder, loading placeholder
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Skeleton · content/components/skeleton.md
aid_type: main
aid_summary: Skeleton: khối giữ chỗ mô phỏng hình và chữ, dùng để giữ bố cục của vùng nội dung đang tải.
aid_usage: Đặt các khối đúng chỗ nội dung thật sẽ xuất hiện và đặt aria-busy trên vùng đang tải. Với khối có kích thước riêng, bật block và đặt kích thước qua className. Thay toàn bộ khối giữ chỗ bằng nội dung khi dữ liệu về.
aid_use_when:
  - "Giữ chỗ cho ảnh đại diện trong thẻ đánh giá đang tải"
  - "Giữ bố cục tiêu đề và đoạn mô tả trong lúc chờ nội dung"
  - "Giữ chỗ cho khung ảnh trong thẻ sản phẩm đang tải"
aid_dont:
  - text: "Theo dõi mức hoàn thành của một lượt tải lên"
    use: "progress"
  - text: "Báo danh sách đã tải xong và không có mục nào"
    use: "empty-state"
aid_keywords:
  - "đang tải"
  - "khối giữ chỗ"
  - "khung xám"
  - "dòng giả"
  - "skeleton"
  - "placeholder"
  - "shimmer"
  - "loading"
aid_anatomy:
  - part: "Skeleton"
    desc: "Giữ chỗ cho ảnh hoặc khối nội dung, lấy hình từ shape."
  - part: "Skeleton Heading"
    desc: "Giữ chỗ cho tiêu đề, lấy kích thước từ size."
  - part: "Skeleton Text"
    desc: "Giữ chỗ cho đoạn văn, lấy số dòng từ lines."
  - part: "Shimmer"
    desc: "Vệt sáng chạy ngang trên các khối, dùng class animate-zen-shimmer."
---
## Import
```tsx
import { Skeleton, SkeletonText, SkeletonHeading } from '@zen/foundation/skeleton/Skeleton';
```

## Token naming
| Phần | Token Figma | Class |
|---|---|---|
| Nền | `Color/Background/Neutral/Subtle/Default` | `zen-bg-neutral_subtle` |
| Vệt shimmer | `Color/Background/Neutral/Pale` (DỰNG — Figma tĩnh) | gradient trong `SHIMMER` |
| Bo Rectangle/Square | `Corner-Radius/Base` 12 | `rounded-zen-md` |
| Bo Pill/Round, Text, Heading | `Corner-Radius/Rounded` | `rounded-zen-pill` |

## Kích thước
Shapes: `lg` 48 · `md` 40 · `sm` 32 · `xs` 24 · `2xs` 16 (cao; Round/Square vuông). Body-Text: dòng cao 8, cách 8, dòng cuối ngắn hơn 40px. Heading: L 32 · M 24 · S 16 cao.

- **Khối tuỳ kích thước:** `<Skeleton block className="h-36" />` — `block` bỏ cao/rộng mặc định để skeleton khớp đúng bố cục màn thật (`cn` không gộp class, truyền `h-*` mà thiếu `block` sẽ xung đột với cao mặc định).

## Animation
- `animate-zen-shimmer`: dải sáng chạy ngang 1,4s lặp.
- Khi dữ liệu về: thay skeleton bằng nội dung bọc `animate-zen-fade-in`.

## Do / Don't
- **Do:** skeleton giống bố cục thật (avatar tròn, tiêu đề, 2–3 dòng).
- **Do:** đặt `aria-busy` trên vùng đang tải.
- **Don't:** dùng skeleton cho thao tác < 300ms — chỉ gây nháy.

## A11y
Skeleton `aria-hidden`; vùng chứa có `aria-busy={loading}`.

## @Demo UI Demo
Card đánh giá: bật/tắt loading để thấy chuyển từ skeleton sang nội dung fade-in.

## @Shapes Biến thể · Shapes
4 hình × 5 size.

## @Text Biến thể · Heading & Body text
Heading L/M/S · Body 1/2/5 dòng.
