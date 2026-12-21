---
ten: Quote
tang: foundation
vai_tro: Trích dẫn lời người khác hoặc tài liệu khác — khối có vạch trái và nguồn, hoặc trích ngắn trong câu.
muc: nhap
slug: quote
level: Atom
group: Components
order: 109
figma: Không có trong file FREE — dựng theo token (plan-zen Z6)
status: DỰNG
keywords: trích dẫn, lời khách hàng, trích tài liệu, nguồn trích, quote, blockquote, pull quote, citation
nguon: plan-zen Z6 lô 1 (2026-12-14) — research-zen-gap P1
aid_type: element
aid_summary: "Quote: trích dẫn lời người khác hoặc tài liệu khác, kèm tác giả và nguồn."
aid_usage: Dùng variant block cho đoạn trích riêng, inline cho câu trích ngắn trong đoạn văn. Truyền author và source để ghi ai nói, ở đâu, thêm cite khi nguồn có URL. Lời khách hàng nổi bật trong research thì để tone accent và size lg.
aid_use_when:
  - "Trích lời khách hàng trong ghi chú phỏng vấn"
  - "Dẫn nguyên văn 1 điều khoản PRD trong biên bản"
  - "Câu trích ngắn ngay trong đoạn văn"
aid_dont:
  - text: "Ghi chú cần người đọc chú ý"
    use: "inline-message"
  - text: "Đoạn mã hoặc log"
    use: "code-block"
aid_keywords:
  - "trích dẫn"
  - "lời khách hàng"
  - "nguồn trích"
  - "quote"
  - "blockquote"
  - "citation"
aid_anatomy:
  - part: "Bar"
    desc: "Vạch trái 4px, xám với tone neutral, Brand với tone accent."
  - part: "Content"
    desc: "Đoạn trích, cỡ body-extra hoặc subheading khi size lg."
  - part: "Caption"
    desc: "Tác giả đậm vừa và nguồn, nguồn thành link khi có cite."
---
## Import
```tsx
import { Quote } from '@zen/foundation/quote/Quote';
```

## Anatomy
Block: `figure` › `blockquote` (Bar + Content) · `figcaption` (author · source). Inline: thẻ `q` (trình duyệt tự thêm ngoặc kép theo ngôn ngữ).

## Token naming
| Phần | Class |
|---|---|
| Bar neutral · accent | `border-l-4 zen-border-neutral_subtle` · `zen-border-brand-primary` |
| Content md · lg | `text-zen-body_lg zen-object-secondary` · `text-zen-subheading font-zen-medium zen-object-primary` |
| Caption | `text-zen-body_sm zen-object-tertiary` |

## Do / Don't
- **Do:** ghi nguồn — trích không nguồn khó kiểm lại.
- **Don't:** dùng Quote để làm nổi câu của chính trang — dùng Text / InlineMessage.

## @Demo UI Demo
Lời khách hàng trong ghi chú research.

## @Variants Biến thể · Tone × Size × Nguồn
Không nguồn · có nguồn + link · accent · trích ngắn trong câu.
