<!-- 2026-12-14 — Tạo (plan-zen Z1): ZEN Kaiz thôi là bản sync ~/ZEN-KAIZ-DS, sở hữu trong workspace, 7 tầng như ĐMX (PLAN §0 D3'') -->

# zen-kaiz/ — ZEN Kaiz (DS dựng khung workspace)

## Vai
- ZEN chỉ dựng **giao diện khung workspace** (4 tab, rail, panel, trang docs). Màn sản phẩm dùng ĐMX (`../ds-dmx/`) — 2 DS không import nhau
- **Sở hữu ở đây** (D3''): sửa / thêm component thẳng trong thư mục này. KHÔNG kéo / đẩy với `~/ZEN-KAIZ-DS`
- Kế hoạch mở rộng (token utility · 25 component P0 · chart SVG · template · docs kiểu Astryx): `plan/archive/plan-zen/00-tong-quan.md` — đọc trước khi làm phase Z3+

## 7 tầng — giống hệt ĐMX
- Định nghĩa · cây quyết định · luật import · chuẩn 1 component: `../README.md` §A–§D · tóm tắt `../CLAUDE.md`
- Thư mục: `tokens/` (T1) · `foundation/<tên>/` (T2) · `recipes/ui/<tên>/` (T3a) · `recipes/structure/<tên>/` (T3b) · `snowflake/<context>/<tên>/` (T4) · `templates/<tên>/` (T5)
- `lib/` (cn · motion · tones) đứng ngang Token — mọi tầng import được, `lib/` không import tầng nào
- `examples.tsx` và `docs/` là lớp docs — ghép được mọi tầng (demo); code component thì KHÔNG
- Alias: `@zen/tokens` · `@zen/foundation/<tên>` · `@zen/recipes/ui/<tên>` · `@zen/recipes/structure/<tên>` · `@zen/snowflake/<context>/<tên>` · `@zen/templates/<tên>` · `@zen/lib/*` · `@zen/docs/*`
- Component ZEN KHÔNG import `ds-dmx/` · khung app `src/` (`@/…`) — zen-kaiz tự đứng được. Ngoại lệ: **thư viện icon** dùng chung mọi DS — ĐMX được import `@zen/foundation/icon`, ZEN được import `@dmx/foundation/icon` (user chốt 2026-12-20)
- **Ngoại lệ — `snowflake/workspace/`** (user chốt 2026-12-14, plan-zen Z7): khối riêng của khung app (rail, panel, FlowViewer, inspector…) dời từ `src/components/workspace`. Được import `@/…` (store, lib) · `next/*` · `@zen/docs/*`; không cần `examples.tsx` (demo = trang app). Vẫn KHÔNG import ds-dmx. Máy kiểm: `ZEN_APP_SNOWFLAKE` trong `src/lib/store/ds-tiers.ts`
- Component mới (Z4+, dựng bằng token ZEN — Z-G) → `muc: nhap` tới khi user chốt. Tầng không hiển nhiên → HỎI user, ghi `ly_do_tang`

## doc.md
- Khoá §D bắt buộc: `ten` · `tang` · `vai_tro` · `muc`. ZEN thêm `slug` (trang docs) hoặc `trang_docs` (comp phụ nằm chung trang khác) · `level` · `group` · `order` · `figma` · `keywords` · `aid_*` (hướng dẫn AID) — bảng ở `README.md`
- Thân = rule trang docs: `## Import` · `## Anatomy` · `## Do / Don't` · `## Token naming` · `## @<Export> Tiêu đề` khớp `export function <Export>()` trong `examples.tsx`
- Sửa `doc.md` / `examples.tsx` / `docs/**/*.md` → `node modules/design-system/scripts/gen-ds-registry.mjs` (registry docs sinh, KHÔNG sửa tay `docs/data/*.generated.ts`)
- Chuỗi frontmatter 1 dòng; mục danh sách có dấu `:` → đặt trong ngoặc kép

## Token
- Component chỉ dùng token semantic ZEN (`tokens/tokens.css`), không hex / px. Đổi giá trị token → hỏi user trước
- **Tên token có tiền tố `zen-`** (plan-token-naming N3): `zen-bg-layer-2` · `zen-object-primary` · `zen-border-neutral_pale` · `rounded-zen-control_md` · `text-zen-body_sm` · `duration-(--transition-duration-zen-fast)`.
  Luật đủ + cấm trộn ĐMX + bẫy đè class: `.claude/rules/token-naming.md` (tự nạp) · máy kiểm trong `ds-tiers-check`
- Utility `--zen-<họ>-<mức>` (22 × 11, Tailwind — không sinh class, dùng `bg-(color:--zen-blue-500)`) + chart `--zen-chart-1…4` · `--zen-chart-alt_1…2` · `-grid` · `-axis`: nguồn `tokens/utility.json` → `node modules/design-system/scripts/gen-zen-tokens.mjs` sinh `tokens/utility.css` + khoá `utility`/`chart` của `docs/data/tokens.generated.ts`. Component KHÔNG dùng utility (chỉ AI dựng nhanh, ghi lý do trong `doc.md`)
- **Chart ưu tiên 1 màu** (user chốt 2026-12-14): dải màu chính của brand mặc định — **Blue** từ 2026-12-20 (trước: Brand Hồng) — `chart-1` nhấn, `chart-2…4` mờ dần. Chỉ khi có định nghĩa mới buộc khác màu mới dùng màu **kề** trên vòng màu: `chart-alt_1` (Indigo) → `chart-alt_2` (Cyan). Không tô cầu vồng, không gọi thẳng utility
- Khoá còn lại của `tokens.generated.ts` (semantic, component…) là bản sinh từ Figma đóng băng — sửa `tokens.css` thì sửa khoá tương ứng cùng lúc

## Kiểm trước khi xong
- `npx tsc --noEmit` · `node modules/design-system/scripts/gen-zen-tokens.mjs --check` · `node modules/design-system/scripts/ds-tiers-check.mjs` (0 lỗi) · `node modules/design-system/scripts/ds-guide-check.mjs` · `node scripts/ws.ts ws_check`
- Đổi component ZEN = đổi mọi chỗ khung app dùng nó → verify preview 1440 + 1280 (4 tab)
- Icon: `docs/examples/iconography.tsx` + `src/lib/asset-icons.ts` là 2 chỗ duy nhất `import * as icons` (regex `?all` ở `next.config.ts` khớp đuôi `icon/icons`)
