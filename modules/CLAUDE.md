<!-- 2026-12-13 — Tạo (plan-modules P1). Luật chung mọi module; luật riêng ở CLAUDE.md của từng module. -->

# modules/ — luật chung mọi module

- Mỗi module chỉ chứa file của việc nó làm. Sửa module nào → chỉ đụng thư mục module đó
- Module KHÔNG ghi vào module khác. Thứ dùng chung đặt ở chỗ chung:
  - tài liệu dự án (PRD, BRD, note…) → `context/`
  - ảnh → thư mục `assets/` của Design System (`modules/design-system/<ds>/assets/`, mặc định `ds-dmx`)
- Ảnh raster luôn `.webp`, không giữ bản gốc; SVG giữ nguyên. Đường vào: `node modules/design-system/scripts/assets-add.mjs <file>` — KHÔNG chép ảnh thẳng vào thư mục module
- Skill riêng của module đặt ở `<module>/.claude/skills/`. Skill dùng ở mọi nơi (qc, sửa UI, workspace, ship-main) giữ ở `.claude/skills/` gốc
- Thêm module mới — làm đủ 3 việc, thiếu 1 là module "ẩn":
  1. chép khung chuẩn (`CLAUDE.md` · `README.md` · `.claude/skills/` nếu có skill) — khung ở `modules/README.md`
  2. thêm 1 dòng vào bảng module ở `modules/README.md`
  3. thêm 1 dòng vào bảng "việc → module" ở `CLAUDE.md` gốc
- KHÔNG thêm tab rail mới cho module (D4: 4 tab khung + tab UX Writing của module `ux-writing`, user chốt 2026-12-16). Module chưa có tab thì chỉ là thư mục
