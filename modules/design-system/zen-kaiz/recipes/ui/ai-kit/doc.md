---
ten: AI Kit
tang: recipe-ui
vai_tro: Bộ khối cho tính năng AI — khung chat (ChatHeader · ChatThread · ChatMessageBubble · ChatMessageActions · ChatStarter · ChatRunStatus · ChatComposer) và khối AI minh bạch (AIInsightCard, AIThinkingSteps).
muc: nhap
slug: ai-kit
level: Organism
group: Components
order: 74
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: chat, chatbot, bubble chat, ô nhập chat, composer, trợ lý ai, hội thoại, gợi ý ai, ai đề xuất, lý do gợi ý, áp dụng hoặc bỏ qua, ai đang xử lý, đang phân tích, các bước ai, trí tuệ nhân tạo, insight, explainable ai, human in the loop, thinking steps
nguon: ZEN-KAIZ-DS@f2eced4 organisms/AIKit · content/components/ai-kit.md
aid_type: main
aid_summary: AI Kit: bộ khối giao diện cho gợi ý và quy trình xử lý của AI, giúp người dùng hiểu lý do, theo dõi từng bước và tự quyết định có áp dụng gợi ý hay không.
aid_usage: Trong AIInsightCard, viết reasoning dựa trên dữ liệu người dùng có thể đối chiếu và để họ tự chỉnh hoặc ẩn gợi ý qua secondaryAction hoặc onDismiss. Dùng activeStepIndex của AIThinkingSteps để hiển thị bước đang chạy theo tiến độ xử lý thực tế.
aid_use_when:
  - "Đề xuất dời giờ chạy máy giặt sang lúc hệ thống có điện dư"
  - "Hiện từng bước phân tích ảnh trong lúc AI xử lý"
aid_dont:
  - text: "Báo phân tích đã xong bằng một thông điệp ngay trong nội dung"
    use: "inline-message"
  - text: "Chỉ cần một thanh báo tiến độ mà không cần nêu từng bước xử lý"
    use: "progress"
aid_keywords:
  - "gợi ý AI"
  - "lý do"
  - "bước xử lý"
  - "đang phân tích"
  - "AI suggestion"
  - "explainable AI"
  - "thinking steps"
  - "human oversight"
aid_anatomy:
  - part: "Badge Label"
    desc: "Nhãn nhận diện gợi ý của AI, lấy chữ từ badgeLabel."
  - part: "Impact Tag"
    desc: "Nhãn nêu tác động dự kiến khi có impactTag, lấy màu từ impactTone."
  - part: "Title"
    desc: "Nêu gợi ý cụ thể từ title. Prop description thêm ngữ cảnh bên dưới."
  - part: "Reasoning"
    desc: "Khối giải thích vì sao có gợi ý, lấy nội dung từ reasoning."
  - part: "Actions"
    desc: "Các nút áp dụng hoặc tự xử lý theo primaryAction và secondaryAction. Nút ẩn riêng xuất hiện khi có onDismiss."
  - part: "Step Status"
    desc: "Icon hoặc chấm cho biết bước đã xong, đang chạy hay đang chờ theo activeStepIndex hoặc autoPlay."
  - part: "Step Label And Detail"
    desc: "Tên bước lấy từ label trong steps, kèm detail nếu có và bước đã bắt đầu."
---
## Import
```tsx
import { ChatComposer, ChatHeader, ChatMessageActions, ChatMessageBubble, ChatRunStatus, ChatStarter, ChatThread } from '@zen/recipes/ui/ai-kit/Chat';
import { AICitations, ChatAttachButton, ChatAttachments, ChatFeedback } from '@zen/recipes/ui/ai-kit/ChatExtras';
import { AIInsightCard, AIThinkingSteps } from '@zen/recipes/ui/ai-kit/AIKit';
```

> QC 2026-12-14: thêm 7 khối chat (P0 theo đề xuất Codex — `~/codex-runs/2026-12-14-2240-ai-kit/result-full.md`). `muc: nhap` tới khi user chốt.
> P1 (cùng ngày): AICitations · ChatAttachments + ChatAttachButton · ChatFeedback · `aria-current="step"` cho AIThinkingSteps. Chưa dựng (P2): ChatThreadList · tác vụ agent.

## Props API · Khung chat
| Khối | Prop chính | Ghi chú |
|---|---|---|
| `ChatHeader` | `title` (`'Trợ lý AI'`) · `subtitle` · `onNewChat` · `onClose` · `disabled` | Nút icon có nhãn "Cuộc chat mới" / "Đóng chat" |
| `ChatThread` | `children` (tin đã xong) · `emptyState` · `liveContent` · `label` · `followLatest` (`true`) | Lịch sử `role="log"`; phần đang stream đặt ở `liveContent` (ngoài log) · cuộn lên thì hiện nút "Về tin mới nhất" |
| `ChatMessageBubble` | `author` (`user`\|`assistant`) · `content` · `state` (`complete`\|`streaming`\|`stopped`) · `actions` | Người dùng: bubble accent nhạt bên phải · trợ lý: avatar + chữ trơn |
| `ChatMessageActions` | `onCopy` · `onRegenerate` · `copyState` (`idle`\|`copied`\|`error`) · `disabled` | `role="group"` · kết quả sao chép đọc qua `role="status"` |
| `ChatStarter` | `title` · `description` · `prompts` (`{ id; label; prompt }[]`) · `onSelect` · `disabled` | Màn mở đầu khi chưa có tin |
| `ChatRunStatus` | `status` (`ChatRunState`) · `message` · `onRetry` | `idle` ẩn · lỗi = InlineMessage `role="alert"` + Thử lại |
| `ChatComposer` | `value` · `onChange` · `onSubmit` · `onStop` · `status` · `disabled` · `placeholder` · `leadingActions` · `attachments` · `hint` | Tự giãn ~6 dòng · Enter gửi, Shift+Enter xuống dòng, giữ IME · Gửi ↔ Dừng |

| `AICitations` | `sources` (`{ id; title; href }[]`) · `label` (`'Nguồn tham chiếu'`) · `defaultOpen` | Nút "Nguồn · N" (`aria-expanded`) mở danh sách Link · rỗng thì ẩn |
| `ChatAttachments` | `items` (`UploadItem[]` của FileUpload) · `onRemove` · `onRetry` · `disabled` | Chip ngang trong ô nhập (truyền vào `attachments` của ChatComposer) · lỗi đọc qua `role="alert"` |
| `ChatAttachButton` | `onAdd(files)` · `accept` · `multiple` (`true`) · `disabled` | Nút kẹp giấy cho `leadingActions` |
| `ChatFeedback` | `value` (`up`\|`down`\|`null`) · `onChange` · `status` (`idle`\|`saving`\|`error`) · `disabled` | 2 nút `aria-pressed` · bấm lại = bỏ đánh giá · trạng thái lưu bằng chữ |

`ChatRunState` = `'idle' | 'loading' | 'streaming' | 'stopped' | 'error'`.

## Props API · AIInsightCard
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `title` | `ReactNode` | — | Gợi ý, 1 câu hành động |
| `reasoning` | `ReactNode` | — | **Bắt buộc** — khối "Vì sao AI gợi ý điều này?" |
| `description` | `ReactNode` | — | Bối cảnh ngắn |
| `badgeLabel` | `string` | `'AI gợi ý'` | |
| `impactTag` · `impactTone` | `string` · `'positive'\|'accent'\|'warning'\|'negative'` | — · `'positive'` | "Tiết kiệm 120.000đ" |
| `primaryAction` | `{ label; onClick; loading? }` | — | Chấp nhận gợi ý |
| `secondaryAction` | `{ label; onClick }` | — | Người dùng tự quyết: "Để tôi chỉnh" |
| `onDismiss` | `() => void` | — | Hiện nút × |
| `dataId` | `string` | `'ai-insight'` | `-badge` `-impact` `-title` `-reasoning` `-primary` `-secondary` |

## Props API · AIThinkingSteps
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `steps` | `{ id; label; detail? }[]` | — | 3–5 bước |
| `activeStepIndex` | `number` | — | Điều khiển từ ngoài (bằng `steps.length` = xong hết) |
| `autoPlay` · `intervalMs` | `boolean` · `number` | — · `450` | Tự chạy |
| `onComplete` | `() => void` | — | Gọi 1 lần khi xong (autoPlay) |

## Token naming
| Phần | Class |
|---|---|
| Bubble người dùng | `zen-bg-brand-primary_subtle rounded-zen-2xl rounded-br-zen-sm` |
| Ô nhập chat | `zen-bg-layer-3 border zen-border-neutral_subtle rounded-zen-2xl` · focus `border-border-focus` |
| Khung thẻ | `zen-bg-layer-2 border zen-border-brand-primary_subtle rounded-zen-lg shadow-zen-bottom_01` |
| Huy hiệu AI | `zen-bg-brand-primary_subtle zen-object-brand-primary` |
| Khối lý do | `zen-bg-neutral_pale rounded-zen-sm text-zen-body_sm` |
| Bước xong / đang chạy / chờ | `zen-object-success` · `zen-object-brand-primary` · `zen-bg-neutral_subtle` |

## Animation
- Thẻ vào `animate-zen-slide-up` (smooth) · icon AI `animate-zen-float`.
- Bước đang chạy spinner `animate-zen-spin` · xong check `animate-zen-pop` · chi tiết bước `animate-zen-fade-in`.
- Chạy lại `AIThinkingSteps`: đổi `key`.

## Do / Don't
- **Do:** luôn có `reasoning` dựa trên dữ liệu người dùng thấy được ("3 lần tuần trước bạn…").
- **Do:** luôn có lối ra cho người dùng (`secondaryAction` / `onDismiss`) — AI hỗ trợ, người quyết định.
- **Don't:** nói quá chắc ("chắc chắn", "100%") — dùng mức tin cậy hoặc "có thể".
- **Don't:** dùng thẻ này cho thông báo hệ thống thường → `InlineMessage`.

## @Demo UI Demo
Khung chat hoàn chỉnh: đính kèm tệp (tệp .exe báo lỗi) · chọn câu mẫu → AI xử lý → trả lời hiện dần (bấm Dừng được) → nguồn tham chiếu · Sao chép / Tạo lại · Hữu ích / Chưa hữu ích. Câu mẫu thứ 3 mô phỏng lỗi để thử nút Thử lại.

## @Bubbles Biến thể · Bubble chat
Tin người dùng · câu trả lời xong kèm thao tác · đang hiện dần · đã dừng.

## @Composer Biến thể · Ô nhập chat + trạng thái
Ô nhập trống (Gửi khoá) · đang chạy (nút Dừng) · bị khoá — và 4 trạng thái dòng báo.

## @Extras Biến thể · Nguồn, đánh giá, đính kèm
Nguồn tham chiếu mở sẵn · đánh giá 3 trạng thái (đã chọn, đang lưu, lỗi) · chip tệp đang tải / xong / lỗi.

## @Insight Biến thể · Gợi ý AI có lý do
Gợi ý tiết kiệm điện kèm lý do; bấm "Áp dụng" để thấy trạng thái tải → xong.

## @Steps Biến thể · Thinking steps
AI phân tích ảnh theo từng bước — bấm "Chạy lại".
