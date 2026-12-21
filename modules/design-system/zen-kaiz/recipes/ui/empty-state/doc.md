---
ten: Empty State
tang: recipe-ui
vai_tro: Màn hình/khối trống có illustration, tiêu đề, mô tả và hành động gợi ý bước tiếp theo.
muc: chot
slug: empty-state
level: Organism
group: Components
order: 34
figma: Empty State › Empty-State · Empty-State/Illustration/Placeholder · .Empty-State/CTAs
keywords: trạng thái trống, không có dữ liệu, giỏ hàng trống, không có kết quả, chưa có đơn hàng, empty state, no data, no results
nguon: ZEN-KAIZ-DS@f2eced4 organisms/EmptyState · content/components/empty-state.md
aid_type: main
aid_summary: Empty State: khối có minh hoạ và lời nhắn, dùng để giải thích vì sao một vùng trống và gợi ý bước tiếp theo.
aid_usage: Đặt khối ở vùng lẽ ra chứa dữ liệu, chọn icon đúng ngữ cảnh và nêu lý do trong title hoặc description. Ưu tiên một bước tiếp theo rõ ràng. Nếu cần nút, truyền Button qua actions và giới hạn tối đa hai nút.
aid_use_when:
  - "Giỏ hàng chưa có sản phẩm"
  - "Tìm kiếm không trả về kết quả cho từ khoá đã nhập"
  - "Danh sách nghỉ phép chưa có đơn nào"
aid_dont:
  - text: "Dữ liệu đang tải và cần giữ chỗ theo bố cục sắp hiển thị"
    use: "skeleton"
  - text: "Nội dung vẫn có dữ liệu nhưng cần cảnh báo ngay cạnh phần gặp vấn đề"
    use: "inline-message"
aid_keywords:
  - "trạng thái trống"
  - "giỏ hàng trống"
  - "chưa có gì"
  - "màn trống"
  - "không tìm thấy"
  - "empty state"
  - "no data"
  - "zero results"
aid_anatomy:
  - part: "Illustration"
    desc: "Hình minh hoạ phía trên. Prop icon đổi biểu tượng ở giữa, prop size đổi kích thước khối."
  - part: "Content"
    desc: "Cụm chữ căn giữa, gồm tiêu đề và phần mô tả nếu có."
  - part: "Title"
    desc: "Dòng chính nêu điều đang trống, nhận nội dung từ title."
  - part: "Caption"
    desc: "Dòng giải thích hoặc gợi ý dưới tiêu đề, nhận nội dung từ description."
  - part: "CTAs"
    desc: "Nhóm hành động tuỳ chọn bên dưới, nhận nút qua actions."
---
## Import
```tsx
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
```

## Token naming
| Phần | Token Figma | Class |
|---|---|---|
| Lưới illustration | `Color/Border/Neutral/Pale/Default` 1px | `zen-border-neutral_pale` |
| Vòng tròn | `Color/Background/Surface/Default` + viền `Color/Border/Neutral/Subtle` 2px | `zen-bg-layer-2 border-2 zen-border-neutral_subtle` |
| Lõi icon | `Color/Background/Neutral/Pale/Default` | `zen-bg-neutral_pale` |
| Title | `Content/Neutral/Strongest` Semi Bold 20/28 | `text-zen-heading_4 font-zen-semibold` |
| Caption | `Content/Neutral/Light` | `text-zen-body_md zen-object-tertiary` |
| CTA | Button Medium Primary + Tertiary, rộng 240, gap 12 | `<Button block>` |

## Anatomy
`Illustration` 240×240 (lưới 4×4 mờ dần + 2 vòng 100px, vòng trái nét đứt + lõi 80px chứa icon 44) → `Content` (Title + Caption, gap 4) → `CTAs` (cách 32).

## Animation
- Vòng chứa icon `animate-zen-float` (lên xuống 6px, 3,2s).
- Nội dung `animate-zen-slide-up` khi xuất hiện.

## Do / Don't
- **Do:** nói rõ vì sao trống + 1 hành động chính (tối đa 2 nút).
- **Do:** icon đúng ngữ cảnh (giỏ hàng, lịch, tìm kiếm).
- **Don't:** chỉ ghi "Không có dữ liệu" mà không có hướng đi tiếp.

## @Demo UI Demo
Empty state "Chưa có đơn nghỉ phép" như template ZEN HR — bấm nút để chuyển sang có dữ liệu.

## @Cart Biến thể · 2 CTA
Giỏ hàng trống với Primary + Tertiary.

## @Small Biến thể · Small
Size `sm` (illustration 160) cho khối nhỏ như kết quả tìm kiếm trống.
