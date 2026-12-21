<!-- Dựng từ template workspace@0.13 ngày 2026-12-21. Cho người đọc; luật cho AI ở CLAUDE.md. -->

# Việc Nhanh — Designathon Team 7 — workspace dự án

Trang web chạy ở máy, gom context, tài liệu, timeline, prototype, Design System và research của dự án vào 1 nơi.

## Chạy

```bash
npm install
npm run dev        # → http://localhost:4530
```

## 5 tab (rail trái)

| Tab | Xem gì | Dữ liệu ở |
|---|---|---|
| Tổng quan dự án | Context · Library tài liệu · Timeline | `context/` · `modules/product/` |
| Flow viewer | Luồng, màn chạy thật; mode Note · Comment · Dev selection (hand-off) | `modules/prototype/` |
| Design System | Component, token, tài liệu, lưới asset | `modules/design-system/` |
| Research | Ref Mobbin, hiện trạng MWG, case đánh giá UX | `modules/research/` |
| UX Writing | Bộ luật viết chữ 3 tầng (nền → domain → sub-domain) · Sửa chữ (máy soát + AI viết lại) · Tạo mới · Research luật | `modules/ux-writing/` |

## Cây thư mục (rút gọn)

```text
├── context/          thông tin dự án: project.md · library.md · prd/ · other/ · source-of-truth/ (chỉ đọc)
├── modules/          mỗi mảng việc 1 thư mục: product · prototype · design-system · research · ux-writing · measurement
├── src/ · scripts/   khung app Next.js + CLI (phần chung của template)
├── public/           JS dùng chung (UI Annotate) — không chứa ảnh
└── .claude/          skill dùng chung · rules · agents · hooks · launch.json
```

Mỗi thư mục trong `context/` · `modules/` có `README.md` (cho người) và `CLAUDE.md` (luật cho AI).
Ảnh của dự án nằm trong `modules/design-system/ds-dmx/assets/`, luôn `.webp`.
