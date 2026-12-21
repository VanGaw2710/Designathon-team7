---
name: Vibecode với AI
order: 2
description: Prompt mẫu + checklist để trỏ AI vào repo là ra giao diện đúng ZEN Kaiz, có animation, light/dark.
keywords: prompt ai vibecode claude huong dan
---
## @Prompt Prompt mẫu
Dán nguyên văn vào Claude Code (đổi phần trong `[ ]`):

```text
Đọc CLAUDE.md và ai/ZEN-KAIZ-DS.md trong repo ZEN-KAIZ-DS.
Dựng màn hình [tên màn hình] cho [persona] tại src/app/[slug]/page.tsx, khung mobile 390px.
Luồng: [bước 1] → [bước 2] → [bước 3].
Chỉ dùng component trong src/components và token trong src/styles/tokens.css.
Mọi tương tác phải có animation theo trang Motion. Có trạng thái empty/loading/error.
Chạy trên http://localhost:4190, tự verify 375px + 1280px, light + dark.
```

## @Checklist Checklist trước khi bàn giao
- Mỗi màn hình có 1 CTA `primary` duy nhất, CTA mobile dùng Button `lg`
- Có đủ: default · pressed · disabled · error · empty · loading (Skeleton)
- Overlay mobile: Bottom Sheet thay Modal
- Không còn hex/px tự gõ, không emoji làm icon
- Bật thử Dark + Brand Emphasis để chắc token đúng
