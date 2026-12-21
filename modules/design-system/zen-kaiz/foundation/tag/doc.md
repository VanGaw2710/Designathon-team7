---
ten: Tag
tang: foundation
vai_tro: Nhãn gắn để phân loại hoặc thể hiện giá trị đã nhập (vd kỹ năng, từ khoá) — có thể xoá.
muc: chot
slug: tag
level: Atom
order: 25
figma: Tag
keywords: nhãn, nhãn có thể xoá, từ khoá đã nhập, kỹ năng, nhãn phân loại, tag, token, removable tag
nguon: ZEN-KAIZ-DS@f2eced4 atoms/Tag · content/components/tag.md
aid_type: main
aid_summary: Tag: nhãn gắn với một giá trị đã có, dùng để nhận diện thuộc tính hoặc cho phép gỡ giá trị đó.
aid_usage: Đặt cạnh thông tin được gắn nhãn hoặc ngay dưới ô nhập nhiều giá trị. Giữ chữ ngắn và truyền onRemove nếu cần gỡ, cập nhật danh sách khi hàm này được gọi.
aid_use_when:
  - "Hiện kỹ năng vừa thêm vào hồ sơ"
  - "Hiện bộ lọc đã áp dụng và cho gỡ từng mục"
  - "Hiện từ khoá hoặc phân loại đã chọn ngay dưới ô nhập nhiều giá trị"
aid_dont:
  - text: "Chọn hoặc bỏ chọn các tiêu chí lọc trong danh sách"
    use: "chip"
  - text: "Hiện số mục chưa đọc hoặc trạng thái chỉ để xem"
    use: "badge"
aid_keywords:
  - "nhãn gắn"
  - "giá trị nhập"
  - "thẻ từ khoá"
  - "thẻ xoá được"
  - "tag"
  - "removable tag"
  - "keyword tag"
  - "label"
aid_not_props:
  - "Hover"
  - "Focused"
aid_anatomy:
  - part: "Leading Icon"
    desc: "Biểu tượng đứng trước chữ, nhận từ prop icon."
  - part: "Leading Photo"
    desc: "Ảnh nhỏ đứng trước chữ, nhận đường dẫn từ prop photo."
  - part: "Text Wrapper"
    desc: "Hiện giá trị lấy từ children và cắt chữ khi thiếu chỗ."
  - part: "Remove"
    desc: "Nút gỡ nhãn, xuất hiện khi có onRemove và gọi hàm đó sau hiệu ứng xoá."
---
## Import
```tsx
import { Tag } from '@zen/foundation/tag/Tag';
```

## Token naming
| Phần | Token Figma | CSS var |
|---|---|---|
| Nền | `Tag/Background/{Default,Hover}` (Neutral/Ghost) | `--zen-bg-color-tag[-hover]` |
| Viền | `Tag/Border/{Default,Hover}` | `--zen-border-color-tag[-hover]` |
| Error | `Color/Background/Negative/Subtle` + `Color/Border/Negative/Solid` | `zen-bg-error_subtle zen-border-error` |
| Disabled | `Color/Border/Disabled` + `Color/Content/Disabled` | `zen-border-disabled zen-object-disabled` |
| Cao | `Tag/Size/{Medium,Small}` 28/20 (Compact) | `--tag-{md,sm}-h` |
| Padding | `Tag/Spacing/{Size}/Horizontal-Padding` 6/4 · `Text-Wrapper-Padding` 4 · `Gap` 2 | `--spacing-zen-tag-x_md` · `--spacing-zen-tag-text-x_md` · `--spacing-zen-tag-gap_md` |
| Chữ | Inter Medium | `text-zen-body_md font-zen-medium` |
| Remove | glyph `icon-x-circle-solid` 16 | `IconXCircleSolid` |

## Tag vs Chip vs Badge
- **Tag**: giá trị/nhãn có thể xoá, không chọn được.
- **Chip**: chọn/bỏ chọn (filter).
- **Badge**: trạng thái/số đếm chỉ đọc.

## Animation
- Xuất hiện: **pop**. Hover nền/viền `200ms`.
- Nút xoá xoay 90° khi hover.
- Xoá: 1 animation duy nhất 300ms — mờ + thu nhỏ 0.6, đồng thời co từ **bề rộng thật** về 0 và nuốt luôn `gap` của hàng (margin âm) → tag bên cạnh trượt vào liền mạch. `onRemove` gọi khi xong.

## Do / Don't
- **Do:** dùng trong ô nhập nhiều giá trị, bộ lọc đã áp dụng, thuộc tính sản phẩm.
- **Don't:** nhãn > 24 ký tự (sẽ truncate) · không dùng màu tuỳ ý — Error là biến thể màu duy nhất.

## A11y
Tag focus được (Tab), nút xoá có `aria-label="Xoá {tên}"`.

## @Demo UI Demo
Ô nhập kỹ năng: gõ + Enter để thêm tag (pop), bấm x để xoá (thu nhỏ biến mất).

## @Themes Biến thể · Theme
Text-Only · Leading-Icon · Leading-Photo · Remove Yes/No · size md/sm.

## @States Biến thể · State
Default · Hover · Focused (Tab) · Disabled · Error.
