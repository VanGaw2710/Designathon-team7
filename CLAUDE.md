<!-- Dựng từ template workspace@0.13 (~/Workspace setup, skill workspace-setup) ngày 2026-12-21. Cây thư mục + routes: README.md.
     Luật làm việc chung → ~/.claude/CLAUDE.md · luật khung UI → .claude/rules/ui.md · lớp đọc ghi → .claude/rules/store.md · luật từng mảng → CLAUDE.md của module. -->

# Việc Nhanh — Designathon Team 7 — workspace dự án (Next.js · khung ZEN Kaiz)

## Mục tiêu
- Gom mọi thứ của dự án vào 1 chỗ: context, tài liệu, timeline, prototype, Design System, research. Phục vụ **Vibecode · Preview · Hand-off · Quản lý dự án**
- Nội dung ở `context/` (thông tin dự án) + `modules/` (từng mảng việc) — file là nguồn sự thật, Git là lịch sử, không database
- Rail trái **5 tab**: Tổng quan dự án · Flow viewer · Design System · Research · UX Writing — KHÔNG thêm ô thứ 6
- **Khung** (`src/` · `scripts/` · config · `public/{annotate,ui-annotate}` · `.claude/{rules,agents,hooks}` · `.claude/skills/{workspace,qc,ship-main,ui-edit}` ·
  `<module>/.claude/` · `context/.claude/` · `modules/research/scripts/`) là phần CHUNG của template —
  sửa ở đây thì back-port về `~/Workspace setup` (skill `workspace-backport`; template cũng kéo định kỳ bằng `workspace-sync`)
- **DS `ds-dmx` (trừ `assets/`) · `zen-kaiz` (từ 0.10)** là khung **có giữ phần riêng**: sửa theo luật tầng (`zen-kaiz/CLAUDE.md` · README DS) —
  sửa chung thì back-port, chỉnh riêng dự án thì giữ (nâng version so 3 phía, không đè)
- **Kho luật UX writing** (`modules/ux-writing/{base,domains,templates}`, từ 2026-12-16) cũng là khung có giữ phần riêng: luật chung mọi dự án thì back-port, luật riêng dự án thì giữ. Máy + màn (`src/writing/` · `src/components/writing/`) là khung thường

## Việc → module (đọc README trước khi làm)

| Việc | Đọc trước |
|---|---|
| Thêm / kéo / sửa tài liệu dự án (PRD, BRD, SAS, note, biên bản) | `context/README.md` |
| Timeline · roadmap · tính năng | `modules/product/README.md` |
| Dựng màn · sửa UI · QC UI · ảnh tổng quan luồng | `modules/prototype/README.md` |
| Component · token · tầng DS · ảnh · thư viện | `modules/design-system/README.md` |
| Research UI/UX · Mobbin · đánh giá UX | `modules/research/README.md` |
| Viết / soát copy · luật viết chữ · thêm domain, luật · research luật | `modules/ux-writing/CLAUDE.md` (skill `uxw-write` · `uxw-create` · `uxw-research`) |
| Tracking · metric · event | `modules/measurement/README.md` |
| Sửa khung app (5 tab, store, route) | luật tự nạp: `.claude/rules/ui.md` · `.claude/rules/store.md` · `.claude/rules/writing.md` (máy + màn UX Writing) |

Định dạng từng loại file nằm trong `README.md` của module chứa file đó.

## Port — BẮT BUỘC
- Dev **CHỈ port `4530`** (`npm run dev`). KHÔNG auto port. Bận → `lsof -i :4530`, dừng tiến trình của dự án này; tiến trình lạ → hỏi user
- `.claude/launch.json` chỉ 1 config `dev`. Port repo khác — KHÔNG đụng: `4175` (DMX-AI-UI) · `6868` (ZEN-KAIZ-DS) · `4190` (template)

## Chạy & kiểm
- `npm run dev` → `http://localhost:4530` · build `npx next build` (dừng dev trước — dùng chung `.next/`)
- Kiểm: `npx tsc --noEmit` · `node scripts/ws.ts ws_check` · `node scripts/build-annotate.mjs --check` · `node modules/design-system/scripts/img-webp.mjs --check` · `node modules/design-system/scripts/ds-tiers-check.mjs`
- Thao tác nội dung bằng AI: skill `workspace` → MCP `workspace` (`.mcp.json`) hoặc CLI `node scripts/ws.ts` — cùng lớp `src/lib/store` với UI
- QC: `/qc` · verify `node scripts/qc-verify.ts <url> --id …` · sửa UI nhỏ: skill `ui-edit` · `/ship-main` = `bash scripts/ship-main.sh`

## Không được làm
- KHÔNG emoji / ký tự Unicode làm icon · KHÔNG hardcode hex / px trong `.tsx` — dùng token
- KHÔNG sửa `context/source-of-truth/` (bản gốc, chỉ đọc) · engine `public/ui-annotate/` là khung — sửa thì back-port, đánh dấu `[WS]`, rồi `node scripts/build-annotate.mjs`
- KHÔNG thêm UI library ngoài, database, auth, realtime · KHÔNG làm mất `data-id` khi thay markup
- KHÔNG chép ảnh vào `public/` hay thư mục module — ảnh vào kho DS qua `node modules/design-system/scripts/assets-add.mjs`, luôn webp (SVG giữ). Hook báo sai luật → agent `img-webp`
- UI Annotate = 1 kho `uia::` — chỗ nạp mới dùng engine `public/ui-annotate/` hoặc bundle `public/ui-annotate/bundle.js`, KHÔNG tự khai store / prefix
- KHÔNG dùng ký tự `₫` — viết `2.600.000đ`

## Bẫy đã gặp
- `next build` khi dev đang chạy → dùng chung `.next/`, dev trả 500
- Iframe khác origin không đọc được DOM → prototype cần hand-off luôn phục vụ qua `/proto/…`
- Khung preview bị ẩn thì trình duyệt dừng animation — verify bằng `getAnimations()`
- Worktree: preview `dev` chạy ở checkout chính → verify worktree thì `npm run dev` trong worktree
- Port dev nằm trong "bad port" của chuẩn Fetch (vd 4190) → `fetch` của Node chặn — script gọi dev bằng `node:http`
- Dời thư mục nội dung → sửa `src/lib/store/root.ts` + `outputFileTracingIncludes` (`next.config.ts`) + `@source not` (`globals.css`)
