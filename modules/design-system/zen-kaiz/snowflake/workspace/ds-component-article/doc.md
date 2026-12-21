---
ten: DsComponentArticle
tang: snowflake
context: workspace
vai_tro: "trang 1 component trong tab Design System, bố cục theo mẫu DS của thầy (D14 phương án A, 2026-11-29 — PLAN §5.11 C)."
muc: nhap
cap_cu: organisms
nguon: src/components/workspace/organisms/DsComponentArticle — dời 2026-12-14 (plan-zen Z7, user chốt dời hết + ngoại lệ import khung app)
---
## Ghi chú
Dùng chung ZEN + ĐMX (plan-dmx-docs D4): không tự đọc dữ liệu, nơi gọi truyền `kit` · `doc` · `guide` · `preview` · `renderExample` — ZEN: `DocsArticle`, ĐMX: route `/design-system/ds-dmx`.
Khối riêng của khung app workspace — snowflake context `workspace`. Được import `@/…` (store, lib) và `next/*` (ngoại lệ — `zen-kaiz/CLAUDE.md`).
Demo = chính trang app dùng khối này; doc S1–S8 (setup-snowflake) để sau.
