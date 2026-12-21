<!-- 2026-12-13 — Tạo (plan-modules P1); P4 dời ZEN về đây. 2026-12-14 — plan-zen Z1–Z2: thôi bản sync, sở hữu trong workspace, 7 tầng -->

# zen-kaiz/ — ZEN Kaiz (khung workspace)

DS dựng **giao diện workspace** (rail, 4 tab, panel). Không dùng cho màn sản phẩm ĐMX (DS mặc định của dự án vẫn là `ds-dmx/`).

- **Nguồn:** gốc từ repo `~/ZEN-KAIZ-DS` (sync lần cuối 2026-12-04, commit `f2eced4`). Từ 2026-12-14 **sở hữu ở đây** (PLAN §0 D3'' ·
  `plan/archive/plan-zen/00-tong-quan.md`) — sửa + mở rộng thẳng trong thư mục này. Không kéo / đẩy với `~/ZEN-KAIZ-DS`
- **Luật:** `CLAUDE.md` cạnh file này · định nghĩa 7 tầng + luật import + chuẩn 1 component: `../README.md` §A–§D (chung với ĐMX)
- **App dùng thế nào:** import qua alias (`tsconfig.json`) — `@zen/foundation/<tên>` · `@zen/recipes/ui/<tên>` · `@zen/recipes/structure/<tên>` ·
  `@zen/snowflake/<context>/<tên>` · `@zen/templates/<tên>` · `@zen/lib/*` · `@zen/docs/*` · `@zen/tokens`
- **Trên giao diện:** dropdown thư viện › "ZEN Kaiz · khung workspace" → `/design-system/zen-kaiz/<slug>` (khung trang docs mới làm ở Z8)

## Chứa gì

```text
zen-kaiz/
├── tokens/            T1 Token — tokens.css (5 mode token) · zen-base.css (CSS nền) — globals.css nạp
├── foundation/<tên>/  T2 Foundation — 30 component (button · icon · modal · tabs…)
├── recipes/
│   ├── ui/<tên>/          T3a Recipe UI — search-bar · date-picker · metric-card · empty-state · dock-icon · ai-kit · zen-logo
│   └── structure/<tên>/   T3b Recipe Structure — card · list-item · top-app-bar · bottom-navigation
├── snowflake/         T4 Snowflake — trống (khối riêng của app Workspace: hỏi ở Z7)
├── templates/         T5 Template — trống (Z7)
├── lib/               cn · motion · tones — hàm dùng chung mọi tầng (như token)
├── docs/              trang Bắt đầu · Foundation (start/ · foundations/ *.md + examples/<slug>.tsx) · khung docs (CodeBlock, DocSection…)
│   └── data/          *.generated.ts — registry docs (sinh) · tokens.generated.ts · types.ts
└── assets/            ảnh demo docs — URL /zen/…
```

Mỗi thư mục component (chuẩn §D): `index.ts` · `<Tên>.tsx` · `examples.tsx` · `doc.md`. T6 Screen · T7 Flow của workspace = chính các trang app (không dời).

## `doc.md` của ZEN — khoá thêm ngoài §D

| Khoá | Nghĩa |
|---|---|
| `slug` | trang docs `/design-system/zen-kaiz/<slug>` của component (không có = không có trang riêng) |
| `trang_docs` | component phụ nằm chung trang khác (IconButton → `button` · RangeSlider → `number-stepper` · Icon → `iconography`) |
| `level` · `group` · `order` · `figma` · `status` · `keywords` | giữ từ md ZEN cũ — mục lục tab DS nhóm theo `level` (Atom · Molecule · Organism) tới Z8 |
| `aid_type` · `aid_summary` · `aid_usage` · `aid_use_when` · `aid_dont` (`- text` / `use`) · `aid_keywords` · `aid_not_props` · `aid_anatomy` (`- part` / `desc`) | hướng dẫn AID (Description trang component — trước là `guide/<slug>.json`), soát bằng `node modules/design-system/scripts/ds-guide-check.mjs` |

Thân `doc.md` = nội dung rule của trang docs (giữ nguyên từ md ZEN): `## Import` · `## Anatomy` · `## Do / Don't` · `## Token naming` · `## @<Export> Tiêu đề` ↔ `export function <Export>()` trong `examples.tsx`.

## Lệnh

- `node modules/design-system/scripts/gen-ds-registry.mjs` — sinh lại registry docs ZEN (`docs/data/*.generated.ts`) + bảng example ĐMX — chạy sau khi sửa `doc.md` / `examples.tsx` / trang `docs/**/*.md`
- `node modules/design-system/scripts/ds-tiers-check.mjs` — soát luật tầng (ZEN + ĐMX), báo registry lệch đĩa
- `node modules/design-system/scripts/ds-guide-check.mjs` — soát hướng dẫn AID (`aid_*`)
