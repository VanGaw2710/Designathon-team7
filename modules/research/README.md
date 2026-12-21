<!-- 2026-12-13 — Tạo (plan-modules P1) -->

# modules/research/ — research UI/UX

Kho tham khảo thiết kế: màn thật từ app production (Mobbin), cách các design system đặt tên component (component.gallery),
hiện trạng TGDĐ / ĐMX / TopZone và đối thủ, và các "case" đánh giá theo NN/g. Xem trên tab **Research**.

## Chứa gì

```text
modules/research/
├── items/<slug>.json        1 mục research (ảnh là link /assets/…)
├── scripts/                 3 crawler: component-gallery.mjs · mwg-cards.mjs · mwg-pdp.mjs
└── .claude/skills/
    ├── _shared/             RESEARCH-CONVENTIONS.md (quy ước chung) · source-index
    └── 5 skill (bảng dưới)
```

## Skill

| Skill | Ra loại mục | Làm gì |
|---|---|---|
| `component-research` | `component` | Ref 1 component trên Mobbin + component.gallery |
| `flow-research` | `flow` · `screen` | Ref 1 luồng nhiều bước hoặc 1 màn / 1 trạng thái trên Mobbin |
| `flow-review` | (thêm khối `review`) | Đánh giá UX cho 1 mục flow / màn đã có |
| `mwg-baseline` | `baseline` | Chụp hiện trạng web MWG + đối thủ VN |
| `ux-eval` | `case` | Gom ref + đánh giá từng ảnh theo NN/g → đề xuất cho designer |

## Trên giao diện

- `/research` — lưới mục theo loại
- `/research/<slug>` — 1 mục: phân tích · ảnh tham chiếu (bấm để phóng to) · nguồn

## Lệnh

- `node scripts/ws.ts ws_check` — soát JSON, link ảnh, mã rule NN/g của mục case
- `node modules/research/scripts/component-gallery.mjs find <tên>` — tra component.gallery
- `node modules/research/scripts/mwg-cards.mjs …` · `mwg-pdp.mjs …` — chụp web MWG (cách dùng: skill `mwg-baseline`)
