<!-- 2026-12-13 — Tạo (plan-modules P1). 2026-12-13 — P7: cây quyết định + luật import + luật token. Định nghĩa đủ 7 tầng: README.md §A–§D -->

# modules/design-system/ — Design System (tab Design System)

## Hai DS, hai vai
- `ds-dmx/` là **DS thật của dự án** (mặc định). Màn sản phẩm, prototype, component mới đều dựng từ đây
- `zen-kaiz/` **chỉ dựng giao diện khung workspace** (4 tab). KHÔNG dùng ZEN cho màn ĐMX; ds-dmx KHÔNG import ZEN
- `zen-kaiz/` sở hữu trong workspace (D3'', 2026-12-14), **cùng 7 tầng + luật dưới đây** — luật riêng ZEN: `zen-kaiz/CLAUDE.md`. Không kéo / đẩy với `~/ZEN-KAIZ-DS`

## Đặt 1 component mới vào tầng nào — hỏi lần lượt, "có" đầu tiên thì dừng
1. Là 1 giá trị (màu, số, font), không phải UI? → **Token** `tokens/`
2. ≥ 2 màn nối theo kịch bản? → **Flow** `modules/prototype/flows/<luồng>/`
3. 1 màn có kịch bản + data chuẩn? → **Screen** `modules/prototype/screens/<tên>/`
4. Bố cục cả màn dùng lại, vùng nội dung là slot? → **Template** `templates/<tên>/`
5. Gắn 1 ngữ cảnh nghiệp vụ, mang content thật? → **Snowflake** `snowflake/<context>/<tên>/`
6. Khung bố cục có slot, không màu nghiệp vụ, không content? → **Recipe Structure** `recipes/structure/<tên>/`
7. Component gốc đã gắn vai trò + preset, dùng ở nhiều ngữ cảnh? → **Recipe UI** `recipes/ui/<tên>/`
8. Không vai trò nghiệp vụ, không biết brand? → **Foundation** `foundation/<tên>/`
- Không trả lời được → HỎI user, ghi lý do vào `doc.md` (`ly_do_tang`). KHÔNG tự xếp
- Snowflake tạo thoải mái khi đủ: 1 context · data mẫu thật · doc có "Khi nào dùng / Không dùng" · dựng từ Recipe + Foundation. Mới tạo → `muc: nhap`
- Recipe UI: `examples.tsx` bày đủ ma trận variant × size × trạng thái. Foundation: không logo / ảnh / data / chữ nghiệp vụ

## Luật import — một chiều từ dưới lên, cùng tầng được nhưng không vòng
| Tầng | Được import |
|---|---|
| Foundation | Token |
| Recipe UI · Structure | Token · Foundation · Recipe khác |
| Snowflake | Token · Foundation · Recipe · Snowflake khác · data |
| Template | Token · Foundation · Recipe · Snowflake · data |
| Screen | Token · Foundation · Recipe UI · Snowflake · Template · data — **KHÔNG Recipe Structure**, không Screen khác |
- ds-dmx không import ZEN (`@zen/…`), ZEN không import ds-dmx · không import brand khác · khung app (`zen-kaiz/snowflake/workspace`) không import ds-dmx (route `src/app/(ds-dmx)` thì được)
- Import qua alias: `@dmx/tokens` · `@dmx/foundation/<tên>` · `@dmx/recipes/ui/<tên>` · `@dmx/recipes/structure/<tên>` · `@dmx/snowflake/<context>/<tên>` · `@dmx/templates/<tên>` · `@dmx/data/<file>`
- Máy kiểm: `node modules/design-system/scripts/ds-tiers-check.mjs` (cũng trong `ws_check`) — 0 vi phạm trước khi xong việc

## 1 component = 1 thư mục
- `index.ts` (export công khai) · `<Tên>.tsx` · `examples.tsx` (mỗi `export function Demo…` = 1 khối docs) · `doc.md`
- `doc.md` frontmatter bắt buộc: `ten` · `tang` (foundation · recipe-ui · recipe-structure · snowflake · template) · `vai_tro` · `muc` (nhap · chot); snowflake thêm `context`
- Sửa `examples.tsx` / prop component ĐMX, sửa `doc.md` ZEN → `node modules/design-system/scripts/gen-ds-registry.mjs` (sinh bảng demo + props ĐMX + registry docs ZEN)
- Gốc component gắn `data-ds="<ten>"` (mọi nhánh `return`, kể cả `if` sớm). Gốc là component khác → truyền `dataDs="<ten>"`; component nền làm gốc
  cho component khác nhận prop `dataDs` (`data-ds={dataDs ?? '<ten>'}`). Cố ý không gắn → `doc.md` khai `khong_data_ds: <lý do>`. Máy kiểm báo thiếu

## Token
- Component chỉ dùng token **semantic** (`bg-*` · `text-*` · `border-*` · `rounded-*`…), KHÔNG primitive, KHÔNG hex / px trong `.tsx`
- Dùng nhóm utility (thang màu 50–700) phải ghi lý do trong `doc.md`. Snowflake KHÔNG tạo token mới
- Token ĐMX ở `ds-dmx/tokens/` (3 lớp + tên cũ — `ds-dmx/README.md` › Token), nạp qua `src/app/(ds-dmx)/ds-dmx.css` — tách hẳn khỏi CSS ZEN (2 root layout). Đổi giá trị màu → hỏi trước (B2)
- Class ĐMX = đúng tên token (plan-token-naming): `bg-layer-2` · `object-primary` · `border-default` · `hover:bg-brand-primary_hover` — luật đủ `.claude/rules/token-naming.md`, trang Token `/design-system/ds-dmx/tokens`. KHÔNG tên cũ (`bg-cf-*`, `text-link`…) trong code mới; chép từ DMX-DS-new thì chạy `modules/design-system/scripts/dmx-legacy-classes.mjs`. Sửa token → `node modules/design-system/scripts/dmx-tokens-json.mjs`

## Ảnh — mọi ảnh của repo nằm trong thư mục này
- **L1 chỗ:** mọi file ảnh ở `<ds>/assets/`; không chỉ định DS → DS `"default": true` trong `libraries.json` (`ds-dmx`)
- **L2 định dạng:** ảnh raster luôn `.webp`, không giữ bản gốc. SVG giữ nguyên SVG
- Ngoại lệ: `node_modules/` · `.next/` · `context/source-of-truth/` · icon quy ước Next.js trong `src/app/` (`favicon.ico`, `icon.*`, `opengraph-image.*`)
- Đường vào: `node modules/design-system/scripts/assets-add.mjs <file|thư mục> [--base <thư mục>]` → in link `/assets/…`. KHÔNG chép ảnh vào `public/` hay thư mục demo
  - raster → `<hash>-<cỡ>.webp` cỡ 480 / 960 / 1440 + bản cỡ gốc (tối đa 2880) · SVG → `<hash>.svg` · `--base` ghi đường cũ vào `from` → link cũ 308 sang kho
- Kho băm `ds-dmx/assets/store/` (khai ở `src/lib/store/root.ts`), route `/assets/…`. Link KHÔNG ghi domain. URL `/assets/…` · `/shots/…` · `/zen/…` phải giữ chạy
- Giữ luật: `node modules/design-system/scripts/img-webp.mjs --check`. Sai luật → agent `img-webp` (Haiku) chạy `--apply`
