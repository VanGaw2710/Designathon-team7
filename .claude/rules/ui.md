---
# Chỉ phần KHUNG workspace (2026-11-24, theo DMX-AI-UI) — repo dự án có app riêng (component / trang của dự án ngoài các thư mục dưới) thì
# luật ZEN này không đè lên app đó: app riêng tự có rule của nó (vd .claude/rules/<app>.md)
paths:
  - "modules/design-system/zen-kaiz/**/*.tsx"
  - "modules/design-system/zen-kaiz/**/*.ts"
  - "src/app/(workspace)/**"
  - "src/app/ds-preview/layout.tsx"
  - "src/app/globals.css"
  - "modules/design-system/zen-kaiz/tokens/*.css"
template: workspace@0.7
---

# Luật UI — nạp khi Claude đọc / sửa file khớp `paths`

> Tách từ `CLAUDE.md` 2026-11-21. Phần CHUNG của template: `workspace-setup` chép nguyên file này sang repo dự án —
> sửa ở repo dự án thì back-port về `~/Workspace setup`. Port, lệnh, luật cứng: `CLAUDE.md` của repo.

## Quy tắc code UI

### Component rule
- Component khung app: `modules/design-system/zen-kaiz/snowflake/workspace/<tên>/` (Snowflake context `workspace` — dời từ `src/components/workspace` ở plan-zen Z7, alias `@zen/snowflake/workspace/<tên>/<Tên>`) · ZEN Kaiz ở `modules/design-system/zen-kaiz/` 7 tầng, import qua alias `@zen/foundation/<tên>` · `@zen/recipes/ui/<tên>` · `@zen/recipes/structure/<tên>` · `@zen/lib/*` (mục ZEN Kaiz bên dưới)
- Khối khung app: 1 thư mục kebab / component (`snowflake/workspace/inspector-panel/InspectorPanel.tsx` + `index.ts` + `doc.md`), cấp atomic cũ ghi ở `cap_cu` của `doc.md`
- ZEN sở hữu ở workspace (D3''): sửa / thêm component ZEN **theo luật tầng** `modules/design-system/zen-kaiz/CLAUDE.md`. Biến thể chỉ khung app cần → bọc lại trong `snowflake/workspace/`, KHÔNG sửa Foundation / Recipe cho vừa
- Có sẵn trong ZEN thì **dùng ZEN**, KHÔNG dựng lại (Button, IconButton, Tabs, Segmented, Chip, Badge, Card, ListItem, Accordion, Tooltip,
  PopoverMenu, SearchBar, Modal, Toast, Skeleton, EmptyState, AIKit…). ZEN FREE **không có** Sidebar / SidePanel / Table / Top-Nav desktop
  (bản PRO khoá) → dựng trong `snowflake/workspace/` theo token ZEN, ghi `DỰNG` trong comment đầu file
- **Client component** (`useState`, `useEffect`, event handler tự gắn, browser API) → `'use client'` đầu file. Không có thì KHÔNG thêm
- `className` của component chỉ cho **bố cục** — KHÔNG truyền class màu / bo / cao để đè

### Token rule
- Mọi giá trị visual là **token ZEN Kaiz** trong `modules/design-system/zen-kaiz/tokens/tokens.css` (T1, sở hữu ở workspace — đổi giá trị token hỏi user trước)
- Component chỉ dùng class sinh từ token hoặc `(--var)`: `bg-bg-accent-solid`, `text-content-neutral-strongest`, `rounded-action-md`,
  `h-(--button-md-h)`, `shadow-bottom-2`, `text-body-base` — bảng tên ở `~/ZEN-KAIZ-DS/CLAUDE.md` §5 "Token naming"
- **KHÔNG hardcode** hex / px / font-size trong `.tsx`. Ngoại lệ: giá trị động tính từ JS (`style={{ width }}` của panel kéo giãn, vị trí pin ghi chú)
- Palette / radius / shadow / text mặc định Tailwind (`gray-500`, `rounded-lg`, `shadow-md`, `text-sm`) **KHÔNG tồn tại** — dùng sẽ âm thầm không sinh CSS

### Styling rule
- Ưu tiên **Tailwind utility**. `style={{…}}` chỉ cho giá trị động
- **KHÔNG** dùng CSS Modules, Styled Components, MUI, Chakra, Ant Design, Bootstrap, shadcn package, Framer Motion
- Global reset / keyframes trong `src/app/globals.css` (`@layer base`). Reset ngoài layer đè mọi utility
- Scrollbar **overlay** global (không chiếm bề rộng — `globals.css` tắt scrollbar gốc, `ScrollbarReveal` vẽ thanh nổi khi cuộn) — component KHÔNG tự style scrollbar, KHÔNG chừa padding cho scrollbar. Ẩn hẳn cả thanh nổi → `no-scrollbar`
- Class ghép động (`bg-${tone}`) **không sinh CSS** — dùng map tĩnh chứa nguyên tên class
- Dark mode theo `[data-theme='dark']` trên `<html>` (semantic token tự đổi). Workspace hỗ trợ cả Light/Dark vì ZEN có sẵn

### Animation rule (kế thừa ZEN Kaiz)
- Phần tử tương tác có phản hồi chuyển động: hover, press (`pressable`), enter/exit panel / popover / toast
- Chỉ dùng motion token ZEN (`--motion-*`, `ease-standard|emphasized|spring|exit`, `animate-*`) — chi tiết `~/ZEN-KAIZ-DS/CLAUDE.md` §1 "Animation rule"
- **Ngoại lệ workspace:** công cụ làm việc cần nhanh → chuyển panel / tab / chọn element trong inspector KHÔNG nảy, dùng `ease-standard` ≤ `--motion-fast`.
  Spring chỉ cho phần tử "vui" (toast, pop badge)

### Icon rule
- **KHÔNG DÙNG EMOJI / ký tự Unicode làm icon** (`★ ✓ › ×`). Dùng `Icon` + glyph ZEN (1.585 glyph, khung 20×20):
  `<Icon glyph={IconChevronDownLine} size={20} />`, glyph import từ `@zen/foundation/icon/icons`
- `icons.ts` là bộ glyph sinh từ `.fig` (gốc ZEN) — thêm glyph thì giữ đúng dạng file. Màu icon = `currentColor`
- Thư viện icon (`@zen/foundation/icon` · `@dmx/foundation/icon`) **dùng chung mọi DS** — không thuộc DS nào, màn ĐMX dùng glyph ZEN được và ngược lại (user chốt 2026-12-20). Phần khác của 2 DS vẫn không import qua lại
- **Logo mockup** (chỗ cần logo mà chưa có logo dự án — rail, top bar, prototype) → dùng **logo ZEN Kaiz**: `ZenLogo` (mark / full) hoặc file `/zen/logo/zen-*.svg` (file ở `zen-kaiz/assets/logo/`) — KHÔNG vẽ khung xám / chữ "LOGO" (QC 2026-11-29)

### Naming rule — BẮT BUỘC
- **MỌI element có ý nghĩa** (panel, section, card, button, input, list, row…) có attribute `data-id`
- Format: `data-id="{page|component}-{block}-{element}"` — lowercase, gạch nối. Vd `overview-timeline-filter`, `flow-inspector-copy-btn`
- Component tái dùng nhận prop **`dataId`** (camelCase) làm tiền tố, tự nối hậu tố `${dataId}-title`
- Thay markup phải giữ đủ 100% `data-id` cũ. Pure layout wrapper không cần `data-id`
- Element mới không có `data-id` coi như **chưa hoàn thiện**

## ZEN Kaiz Design System — BẮT BUỘC đọc trước khi đụng UI

- Gốc: repo **`~/ZEN-KAIZ-DS`** (code hoá file `ZEN Kaiz - Design System (FREE).fig`), sync lần cuối 2026-12-04 (`f2eced4`). Từ 2026-12-14
  **sở hữu trong workspace** (D3'' · `plan/archive/plan-zen/00-tong-quan.md`): `modules/design-system/zen-kaiz/` 7 tầng — `tokens/` · `foundation/` ·
  `recipes/{ui,structure}/` · `snowflake/` · `templates/` · `lib/` · `docs/` (trang Bắt đầu / Foundation + registry) · `assets/`; luật: `zen-kaiz/CLAUDE.md`
- Tra component + props: `doc.md` + `examples.tsx` trong thư mục component, bảng props sinh ở `zen-kaiz/docs/data/component-docs.generated.ts`.
  Token naming: `~/ZEN-KAIZ-DS/CLAUDE.md` §5 vẫn đúng tới Z3
- KHÔNG đưa lại phần thi Designathon (`(screens)/`, Slide/SlideDeck/SlideLayouts/DemoController/ScannerViewport, palette/naruto, brief thi…) —
  danh sách: `plan/PLAN-workspace.md` §0.1
- 5 mode token qua attribute `<html>`: `data-theme` (light/dark) · `data-emphasis` (neutral/brand) · `data-radius` · `data-density` · `data-type`.
  Workspace mặc định: `light` · `neutral` · `rounded` · **`compact`** · **`base-14`** (công cụ desktop dày thông tin)
- Font weight ZEN: `font-regular 400` · `font-medium 500` · `font-bold` = **600**. KHÔNG có 700
- Focus: 1 rule global `:focus-visible` của ZEN — component KHÔNG tự vẽ ring, KHÔNG `outline-none` khi không có thay thế
- Accent của workspace: **brand Xanh của ZEN** (dải Zen Blue, `brand-primary` = Blue/9 `#0a85ff`) — user chốt 2026-12-20 (QC đợt 2 #3 #15), thay accent Hồng gốc.
  Hồng gốc ZEN vẫn giữ, gọi riêng bằng `data-brand="pink"` (trên `<html>` hoặc 1 khối). Prototype bên trong khung thiết bị giữ màu của chính nó
- Font: Inter + JetBrains Mono qua `next/font/google` (subset `latin` · `latin-ext` · `vietnamese`)

### Tiếng Việt + Inter
- Sàn chữ có dấu **12px**. `text-caption` (10px) / `text-label-small` (8px) chỉ cho nhãn không dấu
- KHÔNG ghép `leading-none` / `leading-tight` với `line-clamp` / `truncate` / `overflow-hidden` — Inter cắt dấu chồng (Ổ Ẫ Ệ)

### Bẫy Tailwind v4 — đã kiểm chứng ở 2 repo trước
- Class trỏ token không tồn tại **KHÔNG báo lỗi**, chỉ không sinh CSS → tra tên trong `tokens.css` trước khi dùng
- Utility `display` xếp theo alphabet: `hidden` thua `inline-flex` → ẩn/hiện Button thì bọc span ngoài
- Tailwind quét **mọi file text trong repo, kể cả `.md`** — kể cả nội dung `context/` · `modules/` (vô hại, chỉ thừa CSS). Đang khai `@source not` cho `context/` · `plan/` · từng thư mục con của `modules/` trong `globals.css`. **Bẫy:** `@source not` thắng `@source` — loại cả `modules/` thì thêm `@source …/zen-kaiz` cũng vô ích (CSS hụt ~½, P4 2026-12-13). Thêm module / thư mục mới dưới `modules/` → thêm 1 dòng `@source not`, KHÔNG loại cả `modules/`
- Spacing có tên đè `w-*` / `max-w-*` — kiểm CSS build khi dùng `max-w-{xs..xl}`

## Server vs Client components
- **Server Component** (mặc định): route page, đọc nội dung qua `src/lib/store`, render markdown
- **Client Component**: rail/panel kéo giãn, iframe prototype + inspector, toolbar mode, form ghi chú, copy clipboard
- Ranh giới: page (server) đọc data → truyền props thuần (JSON) xuống client island. Client KHÔNG tự `fetch` lại thứ server đã có

## Verify UI
- Thay đổi UI → tự verify qua preview ở **1440px và 1280px** (workspace là công cụ desktop; khung thiết bị bên trong tự đổi 375/390/1440) — console, snapshot, screenshot
