---
title: Danh mục UI component — KINTRA (Việc Nhanh)
type: Note
ban_goc: viết tay
dong_bo: 2026-12-21
---

# Danh mục UI component — KINTRA (Việc Nhanh)

> Bản chụp ngày 2026-12-21, trước khi dựng Design System. Danh mục hiện tại: `ds-kintra-danh-muc.md`.

Mục đích: đầu vào để build Design System cho Kintra. Tài liệu này chỉ mô tả cái ĐANG CÓ trong code (đọc trực tiếp từ `viecnhanh-prototype/src`), không đề xuất thiết kế mới. Mọi trạng thái ghi "CÓ" đều kèm bằng chứng class / prop; ghi "KHÔNG thấy" nghĩa là đã grep và không có trong code.

Quy ước tham chiếu: `file:dòng` tính từ `viecnhanh-prototype/src/`. Ba ngôn ngữ (vi / ja / en) đi qua hàm `t(...)` của `lib/i18n`, không tính là biến thể UI.

---

## 1. Tóm tắt

**Tổng số: 161 component + 1 hệ icon (90 tên, 155 glyph) + 9 nhóm token.**

| Tầng | Số lượng | Ghi chú |
|---|---|---|
| Token | 9 nhóm | CSS custom property trong `styles/zen-tokens.css` (1.793 dòng), `palette-zalo.css`, `app/globals.css` |
| Element / nền | 28 | 10 React (`ui.tsx`, `JobRow.tsx`) + 18 class CSS đóng vai component |
| Component ghép | 45 | 23 dùng chung + 22 khai cục bộ trong file trang |
| Pattern / khối nghiệp vụ | 72 | 9 khối dùng chung + 10 bước con của `JobForm` + 13 khối cục bộ + 40 hàm của mô phỏng Zalo OA |
| Layout / khung | 16 | layout route, nav, TopBar, Screen, Providers, brand/motion |
| Icon | 1 hệ | `components/icons.data.ts` |

**Quy mô code đã quét:** 26 route (`page.tsx`), 5 `layout.tsx`, 14.981 dòng trong `src/` (không tính icon data).

**Phương pháp quét**

1. Đọc nguyên văn `components/ui.tsx`, `app/globals.css`; đọc `components/worker/*`, `components/hr/*`, `components/brand/*`, `DemoPanel.tsx`, `Providers.tsx`.
2. Liệt kê hàm component trong toàn bộ `.tsx`: `grep -rnE "^(export )?(default )?function [A-Z]" --include=*.tsx .` (kết quả: danh sách component cục bộ trong `app/**/page.tsx`).
3. Liệt kê class đóng vai component: `grep -nE "^\.[a-z@]|^@utility|^@keyframes|^\[data" app/globals.css`; đếm số lần dùng từng class bằng `grep -rEo --include=*.tsx "<class>" .` (đếm "lần xuất hiện / số file").
4. Đếm cách dùng component của `ui.tsx`: `grep -rE "<Button[ />]"` v.v., loại trừ chính `ui.tsx`.
5. Soát hardcode: `grep -rEo "#[0-9a-fA-F]{3,8}\b"` và `grep -rEo "\[[0-9.]+px\]"` trên `.tsx`.
6. Soát trạng thái: grep `disabled`, `aria-invalid`, `aria-pressed`, `aria-checked`, `aria-selected`, `aria-busy`, `focus-visible`, `skeleton`, `role="alert"`; đọc các khối `:hover` `:focus` `:active` `:disabled` trong `globals.css`.
7. Token: đếm tiền tố biến trong `zen-tokens.css` bằng `grep -oE "^\s*--[a-z0-9-]+"`.

**Số liệu đo (toàn app)**

| Chỉ số | Giá trị | Ý nghĩa |
|---|---|---|
| `<Button>` (component) | 109 dòng / 25 file | Cách dùng chuẩn |
| `<Link className="btn ...">` | 55 / 19 file | Nút dạng link, không đi qua `Button` |
| `<button className="btn ...">` thô | 21 / 8 file | Nút tự dựng, lách `Button` |
| `<button` thô (tổng) | 110 / 28 file | Phần lớn là chip, tab, menu item tự dựng |
| Class `.card` | 157 / 38 file | Thành phần nền dùng nhiều nhất |
| Class `.badge*` | 183 / 28 file | Tag / trạng thái |
| `.pressable` | 150 / 36 file | Hiệu ứng nhấn |
| Hex trong `.tsx` | 31 chỗ / 12 file | Trùng giá trị token có sẵn (xem mục 3.6) |
| `[Npx]` tuỳ ý trong `.tsx` | 158 chỗ | Lệch thang token |
| `rounded-[Npx]` | 24 chỗ / 16 file | Bo góc ngoài token |
| `style={{` inline | 30 chỗ | |

**Dark mode:** đã bỏ ngày 2026-12-21 ở runtime (`app/layout.tsx` ép `dataset.theme="light"`, không còn `data-theme`/`dark:` trong `.tsx`). Nhưng phần CSS vẫn còn nguyên: khối `[data-theme=dark]` trong `zen-tokens.css:1046-1446` (~400 dòng), `globals.css:52`, `globals.css:302-312`, `globals.css:323`, và 2 icon `sun` / `moon-01` không còn nơi dùng. Đây là code chết cần dọn khi dựng DS (mục 4).

---

## 2. Tầng 1 — Token

Token ở đây là nguồn của DS. App dùng hệ ZEN Kaiz (tiền tố `--color-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--c-*`) cộng bảng màu "viecnhanh" và "zalo".

| # | Nhóm | Tên biến chính | Nguồn |
|---|---|---|---|
| T1 | Màu thương hiệu | `--color-viecnhanh-blue-1..12` (blue-9 = `#1b22a7`), `--color-viecnhanh-sky-1..12` (sky-9 = `#4260e6`), `--color-viecnhanh-neutral-1..12` (neutral-1 = `#fafafa`, neutral-12 = `#0d0d0d`) | `zen-tokens.css:627-662` |
| T2 | Màu ngữ nghĩa (semantic) | `--color-bg-*` (394 biến), `--color-border-*` (188), `--color-content-*` (178), `--color-focus-*`; accent nối vào brand ở `globals.css:29-50`: `--color-bg-accent-solid`, `-hover`, `-pressed`, `--color-bg-accent-subtle`, `--color-content-accent-base`, `--color-focus-accent-solid`, `--brand-soft`, `--brand-2` | `zen-tokens.css`, `globals.css` |
| T3 | Màu theo component | `--c-button-*` (40), `--c-chip-*` (30), `--c-segmented-*` (22), `--c-tab-*` (20), `--c-toggle-*` (18), `--c-radio-*` (16), `--c-date-*` (16), `--c-input-*` (14), `--c-checkbox-*` (14), `--c-tag-*` (10), `--c-table-*` (8) | `zen-tokens.css` |
| T4 | Alias Tailwind | `--color-canvas`, `-surface`, `-surface-alt`, `-pale`, `-subtle`, `-solid`, `-brand`, `-brand-soft`, `-on-solid`, `-fg`, `-muted`, `-faint`, `-line`, `-hair`, `-line-strong`, `-pos`, `-neg`, `-warn` | `globals.css:62-83` |
| T5 | Chữ | `--text-display-extra-1..3`, `--text-display-1..4` (36-52px), `--text-heading-1..4` (32/28/24/20px), `--text-subheading` 18px, `--text-body-extra` 16px, `--text-body-base` 14px, `--text-body-small` 12px, `--text-caption` 10px, `--text-label-small` 8px, `--text-button-xl/l/m/s/xs`, `--text-badge-m/s`, `--text-caps-m/s`; mỗi cỡ có `--line-height`, `--letter-spacing`; font `--font-sans` (Be Vietnam Pro), `--font-mono` (JetBrains Mono) | `zen-tokens.css:457-534`, `globals.css:79-80` |
| T6 | Bo góc | `--radius-2xs` 2px, `-xs` 4, `-sm` 8, `-base` 12, `-lg` 16, `-xl` 20, `-2xl` 24, `-3xl` 28, `-giant` 32, `-xgiant` 36, `-full`/`-action-*` 1000px, `--radius-input-sm/md/lg/xl` | `zen-tokens.css:432-456` |
| T7 | Bóng | `--shadow-container`, `-popover`, `-action`, `-input`, `-card-overlay`, `-neo`, `--shadow-bottom-1..4`, `--shadow-top-1..4` | `zen-tokens.css:535-549` |
| T8 | Kích thước / khoảng cách | `--button-xs/sm/md/lg/xl-h`, `--input-sm/md/lg-h`, `--chip-xs/sm/md-h`, `--badge-xs/sm-h`, `--segmented-xs/sm/md-h`, `--tab-item-*`, `--text-area-*`, `--grid-margin-*`, `--zen-gap-*`, `--zen-pad-*`, `--zen-dm-*`, `--element-size-*`, `--image-size-*` | `zen-tokens.css` |
| T9 | Motion | `--motion-instant` .12s, `-fast` .2s, `-base` .3s, `-slow` .45s, `-slower`; easing `--ease-standard`, `-emphasized`, `-spring`, `-bounce`, `-exit`, `-in-out`; công tắc `[data-motion="slow"|"off"]` (`globals.css:99-104`); 22 keyframe `zen-*` (pop, spin, shimmer, slide-up/down, sheet-up, scale-in, shake, typing…) + `fp-pulse`, `k-vt-in/out`, `oa-indeterminate`, `zen-typing` | `zen-tokens.css`, `globals.css` |

**Chế độ bật theo thuộc tính trên `<html>`:** `data-emphasis="brand"` (`zen-tokens.css:1447`, đang bật), `data-density="comfortable"` (`:1564`, dùng ở `worker/layout.tsx`), `data-radius="standard"` (`:1671`), `data-type="base-16"` (`:1695`, dùng ở `worker/layout.tsx`), `data-chat-theme="zalo"` (`palette-zalo.css:32`, dùng ở mô phỏng Zalo OA), `data-motion`, `data-theme` (chỉ còn `light`).

**Nhận xét token:** bộ `--c-tab-*`, `--c-checkbox-*`, `--c-radio-*`, `--c-date-*`, `--c-table-*`, `--c-tag-*` có token nhưng KHÔNG có class component tương ứng trong `globals.css` (mục 3.6 và 4).

---

## 3. Danh mục component

### 3.1 Tầng 2 — Element / nền (React)

#### E1. `Icon`
- Vị trí: `components/ui.tsx:11` · React component
- Anatomy: một `<svg viewBox="0 0 20 20">` + một `<path>`; `fillRule evenodd` nếu glyph có cờ `eo`
- Props: `name: IconBase` (90 tên, suy ra từ khoá `*-line` / `*-solid` của `ICONS`), `size = 20`, `solid?`, `className`, `label?`
- Biến thể: `solid` true/false (65/90 icon có đủ cả hai; 25 icon chỉ có `line`, `solid` tự rơi về `line`); kích thước là số tự do (đang dùng 11-44)
- Trạng thái: default CÓ. Hover / focus / disabled / loading KHÔNG (không phải điều khiển). Accessibility CÓ: `aria-hidden` mặc định, `role="img"` + `aria-label` khi có `label`
- Dùng ở: 263 dòng / 40 file
- Ghi chú: `size` là số tự do, không có thang. Đổi màu bằng `currentColor` (tốt). Không có thang size token (`--element-size-*` có token nhưng không được dùng)

#### E2. `Button` (+ class `.btn*`)
- Vị trí: `components/ui.tsx:28` (React) · `globals.css:162-186` (class `.btn`, `.btn-lg/sm/xs`, `.btn-block`, `.btn-primary/inverse/secondary/tertiary/flat/danger`)
- Anatomy: `<button class="btn pressable btn-{variant} btn-{size}">` chứa [icon trái | spinner khi loading] + `<span>` nhãn + [icon phải]
- Props: `variant: "primary" | "secondary" | "tertiary" | "flat" | "danger" | "inverse"` (mặc định `primary`) · `size: "lg" | "md" | "sm" | "xs"` (mặc định `md`) · `block?` · `loading?` · `icon?: IconBase` · `iconRight?: IconBase` · toàn bộ `ButtonHTMLAttributes`
- Trạng thái:
  - default CÓ
  - hover CÓ cho primary / inverse / secondary / tertiary / flat (bọc `@media (hover:hover)`); `btn-danger` KHÔNG có hover
  - pressed CÓ: `.pressable:active` scale(0.97, 0.94) cho mọi biến thể; đổi màu nền pressed chỉ có primary (`--c-button-primary-bg-pressed`) và inverse; secondary / tertiary / flat / danger KHÔNG đổi màu khi nhấn
  - disabled CÓ: `.btn:disabled, .btn[aria-disabled="true"]` (nền `--color-bg-fill-disabled-neutral-solid`, `cursor: not-allowed`)
  - loading CÓ: `loading` → `disabled` + `aria-busy` + icon `refresh-ccw-01` xoay (`.btn .spin`)
  - focus-visible CÓ nhưng chung: quy tắc toàn cục `:focus-visible { outline: 2px ... }` (`globals.css:119`), không có kiểu riêng cho nút
  - selected / error / read-only: KHÔNG áp dụng
- Dùng ở: `<Button>` 109 dòng / 25 file; `<Link class="btn ...">` 55 / 19 file; `<button class="btn ...">` thô 21 / 8 file; `btn-tertiary` 11 chỗ, `btn-secondary` 21, `btn-flat` 3, `btn-inverse` 2, `btn-danger` 1, `btn-block` 2
- Ghi chú:
  - `Button` chỉ render `<button>`, không có `href` / `asChild`, nên 55 nút điều hướng phải dùng class `.btn` thủ công trên `<Link>`. Đây là vùng lặp lớn nhất
  - `size` là prop, `btn-*` size tồn tại ở `lg/sm/xs`, nhưng token `--button-xl-h` và `--text-button-xl` có sẵn mà không có biến thể `xl`
  - `.ink .btn-primary` tự đảo màu (nền trắng chữ xanh) khi nằm trong `.ink`, trùng ý với `btn-inverse`
  - `btn-sm` chỉnh `padding 0 16px`, các giá trị padding `20/24/16/12px` hardcode trong CSS thay vì token `--zen-pad-*`

#### E3. `Toggle` (+ `.toggle`)
- Vị trí: `components/ui.tsx:132` · `globals.css:233-236`, `:309-310`
- Anatomy: `<button role="switch">` + thumb tạo bằng `::after`
- Props: `checked`, `onChange(v)`, `label` (không có `disabled`)
- Trạng thái: off / on CÓ (`aria-checked`); animation thumb CÓ (`--ease-spring`); hover KHÔNG; disabled KHÔNG (không có prop, không có CSS); focus-visible chung; error KHÔNG
- Dùng ở: 9 dòng / 5 file (`PayCard`, `zalo-oa` PanelRow, `DemoPanel`, `JobForm`…)
- Ghi chú: `globals.css:309` ghi đè `.toggle { background }` lần hai (sửa tương phản) sau khi đã khai ở `:233` — hai khai báo cùng selector, nên gộp

#### E4. `Avatar`
- Vị trí: `components/ui.tsx:268`
- Anatomy: ảnh tròn `<img>` có viền `border-surface`, hoặc ô tròn chữ cái đầu
- Props: `name`, `size = 40`, `src?`
- Trạng thái: có ảnh / không ảnh (chữ cái đầu) CÓ; hover / selected / online-status KHÔNG; ảnh lỗi (onError) KHÔNG xử lý
- Dùng ở: 14 dòng / 10 file
- Ghi chú: `size` tự do; khi có ảnh `alt=""` (trang trí, đúng). Có `eslint-disable @next/next/no-img-element`

#### E5. `KintraMark`
- Vị trí: `components/ui.tsx:239`
- Anatomy: SVG 256x256, 5 path (`stem`, `leg`, `step 1-3`) có `data-k` / `data-step` cho preloader
- Props: `size = 28`, `mono?: string` (đổi cả 3 màu thành 1 màu), `className`
- Trạng thái: default; mono (dùng cho `Logo inverse`). Hardcode màu: `#1B22A7`, `#4260E6`, `#2F43D2` (`ui.tsx:240`)
- Dùng ở: 3 dòng / 2 file
- Ghi chú: `#1B22A7` = `--color-viecnhanh-blue-9`, `#4260E6` = `--color-viecnhanh-sky-9` nhưng khai cứng; `#2F43D2` không có trong token

#### E6. `Logo`
- Vị trí: `components/ui.tsx:254`
- Anatomy: `KintraMark` + chữ "KINTRA" + dòng phụ "by ViệcNhanh"
- Props: `className`, `compact?` (chỉ mark), `inverse?` (trắng)
- Trạng thái: full / compact / inverse CÓ. Cỡ chữ hardcode `text-[17px]`, `text-[12px]`, `tracking-[0.14em]`
- Dùng ở: 10 dòng / 6 file

#### E7. `Num`
- Vị trí: `components/ui.tsx:40`
- Anatomy: `<span class="tnum inline-block">` đếm số bằng GSAP
- Props: `value`, `format?`, `className`, `duration = 1`, `spring?` (đếm nhanh + nảy scale khi đổi giá trị)
- Trạng thái: lần đầu / đổi giá trị / chế độ spring CÓ; tôn trọng `data-motion` qua `lib/motion`. `format` mặc định `toLocaleString("ja-JP")` (tiền yên)
- Dùng ở: 8 dòng / 3 file (`PayCard`, `ScoreRing`, `Kpi`)

#### E8. `Meter` (+ `.meter`)
- Vị trí: `components/ui.tsx:94` · `globals.css:239-240`
- Anatomy: thanh 6px, phần đầy là `<i>` co giãn bằng `scaleX`
- Props: `value` (0-100), `label`, `className`, `delay = 0`
- Trạng thái: animate từ 0 CÓ; `role="meter"` + `aria-valuenow/min/max` CÓ; không có biến thể màu (luôn `--color-bg-accent-solid`); không có tông cảnh báo
- Dùng ở: 4 dòng / 3 file (`ScoreBreakdown`, `CandidateTable`, `hr/page`)
- Ghi chú: cùng vai trò với thanh tiến trình tự dựng ở `HirePlan` (`h-2 rounded-full bg-subtle`, `role="progressbar"`) và ở `PayCard` (`.pay-ratio-bar`) và `onboarding` (progress 3 đoạn); 4 cách vẽ cho 1 khái niệm "thanh tiến trình"

#### E9. `InlineNote`
- Vị trí: `components/ui.tsx:280`
- Anatomy: [icon] + nội dung, bo `rounded-2xl p-4`
- Props: `icon = "info-circle"`, `children`, `tone: "neutral" | "ink" | "warn"` (neutral = `.well`, ink = `.ink`, warn = viền đứt)
- Trạng thái: 3 tông CÓ; KHÔNG có tông thành công / lỗi (dùng `warn` thay cho cả cảnh báo và khoá). `role="alert"` KHÔNG có
- Dùng ở: 33 dòng / 16 file
- Ghi chú: chức năng gần với Alert / Banner của DS; thiếu `success` / `error`, các chỗ cần lỗi đang tự dựng `<p role="alert" text-[var(--color-content-negative-base)]>` (xem `err()` trong `hr/signup/page.tsx:254`, `JobForm.tsx:409`, `wallet/page.tsx:91`)

#### E10. `CompanyLogo`
- Vị trí: `components/worker/JobRow.tsx:14`
- Anatomy: ảnh logo vuông bo 14px, hoặc ô chữ cái đầu trên nền `bg-brand-soft`
- Props: `job`, `size = 48`
- Trạng thái: có logo / không logo (chữ cái đầu) CÓ
- Dùng ở: 4 dòng / 3 file
- Ghi chú: tương tự `Avatar` nhưng bo vuông `rounded-[14px]` (hardcode) thay vì tròn

### 3.2 Tầng 2 — Element / nền (class CSS thuần)

Số lần dùng là "lần xuất hiện trong `.tsx` / số file".

| # | Class · vị trí | Mô tả & biến thể | Dùng |
|---|---|---|---|
| E11 | `.icon-btn` · `globals.css:187-189` | Nút tròn chỉ có icon; biến thể `.sm`; hover nền `--color-bg-neutral-flat-hover` | 15 / 9 |
| E12 | `.pressable` · `:150-158` | Hiệu ứng nhấn (scale 0.97, 0.94, transition 6 thuộc tính); bỏ khi `:disabled` / `aria-disabled` | 150 / 36 |
| E13 | `.badge` · `:205-209` | Chip tĩnh. Cỡ: mặc định (`--badge-xs-h`, 20px) và `.badge-md` (`--badge-sm-h`). Kiểu: mặc định (xám), `.badge-solid`, `.badge-outline`, `.badge-dash`. Tông màu "brand-soft" KHÔNG phải class, mà ghép tay `bg-brand-soft text-brand` | `.badge` 183 / 28; `-md` 34 / 13; `-solid` 24 / 17; `-outline` 15 / 8; `-dash` 17 / 11; `bg-brand-soft` 37 / 18 |
| E14 | `.chip` · `:212-214` | Chip chọn được. Trạng thái: default, hover (`@media hover`), selected (`aria-pressed` hoặc `aria-checked`). KHÔNG có disabled, focus riêng | 20 / 10 |
| E15 | `.input` · `:227-230` | Ô nhập cao `--input-lg-h`. Trạng thái: default, hover (`--c-input-border-hover`), focus (viền đậm + vòng 3px). `select.input` có mũi tên vẽ bằng gradient. KHÔNG có disabled, error, read-only, success; chỉ có cỡ `lg` dù token có `sm/md` | 72 / 15 |
| E16 | `.field`, `.label` · `:225-226` | Khung nhãn + control (grid gap 8); nhãn 12px. KHÔNG có slot hint / error | `.field` 52 / 6 |
| E17 | `.skeleton` · `:241` | Khung xám shimmer (`zen-shimmer`) | 0 (chỉ nhắc trong comment `zalo-oa/page.tsx:344`) |
| E18 | `.card` · `:192-196` | Thẻ nổi (bo `--radius-2xl`, `--shadow-container`, viền). Khi đi kèm `.pressable`: hover nhấc 2px + viền accent (`@media hover and no-preference`) | 157 / 38 |
| E19 | `.card-flat` · `:197` | Thẻ phẳng, viền `--color-border-neutral-pale`, không bóng | 19 / 10 |
| E20 | `.well` · `:198` | Khung nền chìm (`--color-bg-neutral-pale`, bo `--radius-lg`) | 31 / 18 |
| E21 | `.ink`, `.muted-ink` · `:201-202` | Khối nền accent đặc + chữ trắng; `.muted-ink` là chữ phụ trên `.ink`. Lồng được `.btn-primary` đảo màu | `.ink` 62 / 22; `.muted-ink` 26 / 11 |
| E22 | `.hair-b`, `.hair-t` · `:199-200` | Đường kẻ chia mỏng | 31 / 17 và 10 / 8 |
| E23 | Kiểu chữ `@utility t-*` · `:135-145` | `t-display`, `t-h1`, `t-h2`, `t-h3`, `t-h4`, `t-sub`, `t-lg`, `t-base`, `t-sm`, `t-cap`, `t-eyebrow` (mono, in hoa) | `t-sm` 380 / 43; `t-h4` 35 / 15; `t-h3` 32 / 14; `t-sub` 45 / 18; `t-eyebrow` 31 / 16; `t-base` 30 / 10; `t-h2` 21 / 14; `t-lg` 20 / 7; `t-h1` 2 / 2; `t-display` 0; `t-cap` 0 |
| E24 | `.tnum`, `.mono`, `.led` · `:121-133` | Số tabular; font mono; `led` là số tiền dạng chấm (mask radial), chỉ cho cỡ >= 32px, có fallback `forced-colors` | `.tnum` 111 / 32; `.mono` 26 / 15; `.led` 6 / 6 |
| E25 | `.safe-b`, `.no-scrollbar`, `.app-gutter` · `:244-249` | Tiện ích: padding đáy safe-area, ẩn scrollbar, lề lưới | 11 / 10; 5 / 3; `.app-gutter` 0 (không dùng) |
| E26 | `.pass` · `:257-258`, `:336-339` | Nền thẻ "Wallet pass" gradient xanh đậm cố định; có hiệu ứng nghiêng 3D + glare (MotionLayer). Hardcode 3 hex trong gradient + viền focus `#4260E6` | 56 / 15 (đa phần là chữ "pass" trong tên biến, dùng thật ở `Pass.tsx`) |
| E27 | `.fp-now`, `.pillar`, `[data-spotlight]` · `:260-263`, `:341-344` | Chấm "đang ở bước này" nhấp nháy; thẻ spotlight theo con trỏ. `.fp-now` tắt khi reduced-motion / `data-motion=off` | `.fp-now` 1; `.pillar` 13 / 2; spotlight 1 |
| E28 | `.pay-ratio-bar`, `.ewa-seg-taken`, `.ewa-seg-avail` · `:285-296` | Thanh tiến trình chạy bằng `@property` CSS (60fps). `.ewa-seg-*` thuộc chức năng ví lương đã ẩn khỏi điều hướng | `.pay-ratio-bar` 1 (`Blocks.tsx:113`); `.ewa-seg-*` cần xác nhận ở `wallet/page.tsx` |

**Điều khiển form native không có class component:** `checkbox` (3 chỗ: `hr/signup:346`, `hr/page:155,186`, `worker/start:102`), `range` (`wallet:118`, `DemoPanel:257`), `date` (`onboarding:127`, dùng `.input`), `file` (`onboarding:229`, `JobForm:221`, `Scanner:75`, ẩn bằng `sr-only` / `hidden`), `textarea` (4 chỗ), `select` (5 chỗ). Chỉ checkbox dùng `accent-[var(...)]` để đổi màu; không có kiểu checkbox / radio / range / textarea thống nhất dù token `--c-checkbox-*`, `--c-radio-*` có sẵn. Radio thật không có; "radio" được dựng bằng `<button role="radio" aria-checked>` ở `learn/page.tsx:140`, `safety/page.tsx:163`, `hr/candidates/[id]/page.tsx:154`.

### 3.3 Tầng 3 — Component ghép (dùng chung)

#### C1. `Segmented` (+ `.seg`)
- Vị trí: `components/ui.tsx:105` · `globals.css:217-222`
- Anatomy: nhóm nút liền khối + thumb trượt (`.seg-thumb`) đo bằng `offsetLeft/offsetWidth` + `ResizeObserver`
- Props: generic `T extends string | number`; `options: {value, label: ReactNode}[]`, `value`, `onChange`, `label` (aria), `size: "md" | "sm"`
- Trạng thái: selected CÓ (`aria-pressed`, nền thumb accent, chữ `#fff`); hover CÓ (nút chưa chọn); focus-visible chung; disabled KHÔNG; chiều dọc KHÔNG; không có icon-only
- Dùng ở: 20 dòng / 8 file (chuyển ngôn ngữ, chế độ, `DemoPanel`, `JobForm`…)
- Ghi chú: `.seg > button[aria-selected="true"]` được khai trong CSS nhưng component chỉ phát `aria-pressed` (nhánh chết). Size `sm` ép bằng `!h-8 t-sm` trong TSX chứ không bằng class `.seg-sm`; token `--segmented-xs/sm/md-h` không được dùng cho `sm`. `JobForm.tsx:399+` ép kiểu `"" as never` để biểu diễn "chưa chọn"

#### C2. `Sheet` (+ `.modal-shell`, `.scrim`)
- Vị trí: `components/ui.tsx:147` · `globals.css:246-248`
- Anatomy: `<dialog>` toàn màn → scrim mờ (blur 2px) → panel [tay nắm kéo (mobile) | tiêu đề + nút đóng | nội dung | footer dính đáy]
- Props: `open`, `onClose`, `title?`, `children`, `footer?`
- Trạng thái: mở / đóng có animation GSAP CÓ (bottom-sheet < 744px, hộp giữa từ 744px, `max-w-[480px]`); focus bẫy trong dialog CÓ (`containDialogFocus`); đóng bằng Esc / bấm scrim CÓ; khoá cuộn nền CÓ; loading / error KHÔNG; kích thước panel duy nhất (không có `size`)
- Dùng ở: 9 dòng / 7 file trực tiếp, cộng gián tiếp qua `Picker`, `FlightPath`, `SenpaiSheet`, `PlusSheet`, `BoostSheet`, `ApplySheet`, `ZaloSheet`, `LineSheet`, `PhoneSheet`
- Ghi chú: `DemoPanel.tsx:86` (`Drawer`) tự lặp lại toàn bộ cơ chế (`showModal`, khoá cuộn, scrim + panel + GSAP) thay vì dùng `Sheet`. Hardcode `rounded-t-[28px]`, `md:rounded-[28px]`, `max-h-[92dvh]`, `md:max-w-[480px]`, `backdrop-blur-[2px]`

#### C3. `Toaster` + `toast()`
- Vị trí: `components/ui.tsx:211-236` (`ToastItem`, `Toaster`, hàm `toast`, store zustand `useToasts`)
- Anatomy: viên thuốc nền `.ink` [icon solid | chữ], xếp dọc trên cùng giữa màn hình, tối đa 3 cái
- Props: `toast(text, icon = "check-circle")`; `Toaster` không có prop
- Trạng thái: xuất hiện (nảy) CÓ, tự đóng sau 5 giây CÓ, `role="status"` + `aria-live="polite"` CÓ; biến thể thành công / lỗi / cảnh báo KHÔNG (chỉ đổi icon); có nút đóng / hành động KHÔNG
- Dùng ở: `toast(` 42 dòng / 19 file; `Toaster` 1 (ở `Providers`)

#### C4. `ScoreRing`
- Vị trí: `components/ui.tsx:74`
- Anatomy: vòng SVG 2 cung (nền + tiến độ) + nội dung giữa (mặc định `<Num>%`)
- Props: `value`, `size = 64`, `stroke = 6`, `label?`, `muted?`, `children?`
- Trạng thái: animate vẽ cung 1.4s CÓ; `muted` (xám) CÓ; `role="img"` + `aria-label` CÓ; không có ngưỡng màu theo điểm
- Dùng ở: 2 dòng / 2 file (`Bento` đã chết, `hr/candidates/[id]`)
- Ghi chú: chữ giữa cỡ tính `size * 0.28` inline; chuỗi aria mặc định tiếng Việt cứng `"% phù hợp"` (`ui.tsx:80`)

#### C5. `FitBadge`
- Vị trí: `components/ui.tsx:296`
- Anatomy: viên [icon | nhãn | 3 vạch mức độ]
- Props: `level: "great" | "possible" | "not"` (`FitLevel`), `size: "xs" | "sm" | "md" | "lg"`, `label?`
- Trạng thái: 3 mức CÓ (ink / brand-soft / viền đứt); 4 cỡ CÓ; hover KHÔNG (tĩnh)
- Dùng ở: 5 dòng / 5 file
- Ghi chú: **trùng vai với `FitPill`** (C21, 2 bản sao): cùng khái niệm 3 mức phù hợp nhưng khác anatomy (FitPill không có vạch mức, đổi icon `check-verified`). Cỡ hardcode `text-[11px]`, `text-[12px]`, `w-[3px]`

#### C6. `MatchChips`
- Vị trí: `components/ui.tsx:312`
- Anatomy: danh sách `<ul>` các `.badge .badge-md` [icon check / x | chữ sr-only "Đạt / Thiếu" | nhãn]
- Props: `chips: {ok, vi, en, ja}[]`, `lang`, `max?` (cắt và ưu tiên mục thiếu lên trước)
- Trạng thái: đạt (brand-soft) / thiếu (`badge-dash`) CÓ; không tương tác
- Dùng ở: 6 dòng / 5 file

#### C7. `Picker`
- Vị trí: `components/ui.tsx:327`
- Anatomy: nút trông như `.input` [nhãn đã chọn · phụ đề | chevron] + `Sheet` chứa [ô tìm kiếm tuỳ chọn | `ul role="listbox"` các `role="option"`]
- Props: generic `T extends string`; `id`, `label`, `value: T | ""`, `options: {value, label, sub?}[]`, `onChange`, `searchable?`, `placeholder?`
- Trạng thái: rỗng (placeholder) / đã chọn CÓ; option selected (`aria-selected`, nền brand-soft, dấu check) CÓ; option hover CÓ; không có kết quả (empty) CÓ; mở (`aria-expanded`) CÓ; disabled / error / loading KHÔNG
- Dùng ở: 5 dòng / 2 file (`onboarding` 4, `JobForm` 1)
- Ghi chú: tự dựng logic bỏ dấu tiếng Việt cho tìm kiếm. Dùng `.input` nhưng KHÔNG có trạng thái lỗi dù trang `onboarding` có validate

#### C8. `JobRow`
- Vị trí: `components/worker/JobRow.tsx:26`
- Anatomy: `<article class="card pressable">` [CompanyLogo | tiêu đề (link phủ cả thẻ) · công ty · mức phù hợp | số tiền thực nhận (`.mono` 20px) | hàng pill: Tài trợ, Tuyển gấp, thành phố, ca, ký túc xá, thử việc | dòng ngày bắt đầu · xác minh] + nút lưu (tim)
- Props: `job`, `p`, `fit`, `now`, `applied?`, `guest?`, `sponsored?`, `urgent?`
- Trạng thái: default CÓ; hover CÓ (nhấc thẻ qua `.card.pressable:hover`); pressed CÓ (`.pressable`); saved (`aria-pressed` ở nút tim + animation pop) CÓ; applied CÓ; guest (ẩn mức phù hợp) CÓ; sponsored / urgent CÓ (`data-id="badge-sponsored"`, `badge-urgent`); đã xác minh / đang xác minh CÓ; loading / skeleton KHÔNG; empty xử lý ở nơi gọi; disabled KHÔNG
- Dùng ở: `components/worker/JobRow` 3 chỗ ở `jobs/layout.tsx`; cộng 2 bản khác cùng tên cục bộ (xem C27)
- Ghi chú: 5 pill trong `<ul>` tự dựng bằng `rounded-full ... px-2 py-0.5` thay vì `.badge` (13 chỗ ở 4 file); icon tim vẽ `<svg>` tay thay vì `Icon` (không có icon `heart` trong bộ); hardcode `rounded-[14px]`, `rounded-[24px]`, `text-[20px]`

#### C9. `Section`
- Vị trí: `components/worker/JobRow.tsx:78`
- Anatomy: tiêu đề `<h2 t-lg>` + đếm "N việc" + lưới 1 cột (2 cột từ `xl`)
- Props: `title`, `count?`, `children`
- Trạng thái: không có; empty do nơi gọi xử lý
- Dùng ở: 6 dòng / 1 file (`jobs/layout.tsx`)

#### C10. `JobPass`
- Vị trí: `components/worker/Pass.tsx:16`
- Anatomy: thẻ ví nền `.pass` [công ty · xác minh | nhãn mức phù hợp | tiêu đề | số tiền `led` 44px | nút ngày bắt đầu → `FlightPath` | ca · thành phố · khoảng cách | hàng pill: thử việc, người Việt, đã ứng tuyển]
- Props: `job`, `p`, `m`, `fit`, `now`, `applied?`, `active?` (đang xem; tắt tên View Transition), `guest?`
- Trạng thái: default CÓ; pressed CÓ (`.pressable`); tilt 3D + glare CÓ (MotionLayer); focus-visible CÓ (`.pass:focus-visible`, nhưng focus thật rơi vào `<Link>` phủ lên thẻ); applied CÓ; guest CÓ; sai visa ("Không hợp visa") CÓ; hover riêng KHÔNG
- Dùng ở: 1 dòng / 1 file (`jobs/layout.tsx`)
- Ghi chú: hardcode `#DCE3FC` (3 chỗ), `rounded-[26px]` (2 chỗ), cỡ chữ `text-[44px]`, `text-[20px]`; pill `bg-white/15` lặp 5 lần / 2 file

#### C11. `JobCard`
- Vị trí: `components/worker/Blocks.tsx:159`
- Anatomy: thẻ link [FitBadge | pill "Nhà máy mới" / "Đã ứng tuyển" / "Vừa chấm lại"] → tiêu đề → MatchChips → số thực nhận
- Props: `job`, `relocate`, `m`, `chips`, `fit`, `applied?`, `active?`, `highlight?` (nháy viền 3 lần bằng GSAP)
- Trạng thái: default, hover, active (viền accent + `aria-current`), highlight, applied CÓ
- Dùng ở: **0 chỗ** (không `<JobCard` nào trong `src`; `JobRow` đã thay thế)
- Ghi chú: component chết, trùng vai với `JobRow`

#### C12. `PayCard`
- Vị trí: `components/worker/Blocks.tsx:88`
- Anatomy: `.card` [eyebrow | số tiền yên `Num` 40px | quy đổi VND | ghi chú nhà ở | thanh tỷ lệ thực nhận / lương gộp | hàng bật ký túc xá (`Toggle`) | bảng `<dl>` thu nhập → khấu trừ → thực nhận | thưởng chuyên cần | chú thích ước tính]
- Props: `job`, `relocate`, `dorm?` + `onDormChange?` (có thể điều khiển ngoài hoặc tự quản)
- Trạng thái: dorm bật / tắt CÓ; không có ký túc xá (ẩn hàng toggle) CÓ; animation số CÓ; loading / error KHÔNG
- Dùng ở: 1 dòng / 1 file (`jobs/[id]/page.tsx`)
- Ghi chú: `text-[40px]`, `tracking-[-0.04em]` hardcode; hàng `<dl>` key-value là một dạng lặp (mục 4)

#### C13. `ScoreBreakdown`
- Vị trí: `components/worker/Blocks.tsx:50`
- Anatomy: hàng cổng visa [icon | tiêu đề + ghi chú | badge Đạt / Không đạt] + mỗi tiêu chí [nhãn | chữ "Tốt / Tạm được / Còn thiếu" | `Meter` | ghi chú]
- Props: `m: Match`; khai báo `compact?: boolean` nhưng thân hàm KHÔNG dùng
- Trạng thái: visa đạt / không CÓ; 3 mức tiêu chí (>=75 / >=50 / còn lại) CÓ
- Dùng ở: 1 dòng / 1 file

#### C14. `AIThinking`
- Vị trí: `components/worker/Blocks.tsx:13`
- Anatomy: `<ol aria-live>` các bước [vòng trạng thái (check ink | sao xoay | chấm) | tiêu đề | phụ đề]
- Props: `steps: {title, sub}[]`, `onDone?`, `stepMs = 900`
- Trạng thái: mỗi bước todo (mờ 35%) / active (icon quay) / done (check nảy) CÓ; theo `data-motion` (off = 120ms, slow = gấp đôi) CÓ
- Dùng ở: 2 dòng / 2 file (`analyzing`, `ask`)

#### C15. `StatusSteps`
- Vị trí: `components/worker/Blocks.tsx:199`
- Anatomy: 3 cột [thanh 4px | nhãn]
- Props: `status: "sent" | "viewed" | "approved" | "rejected" | "expired"`
- Trạng thái: 5 trạng thái map thành 3 bước; nhãn cuối đổi theo kết quả; `expired` vẽ vạch đứt CÓ
- Dùng ở: 1 dòng / 1 file (`Applications.tsx`)
- Ghi chú: là "stepper" tiến trình thứ 3 (xem mục 4)

#### C16. `AppCard` (+ `Approved`, `Alternatives`, `UpSkill`)
- Vị trí: `components/worker/Applications.tsx:28` (con: `:107`, `:188`, `:225`)
- Anatomy: `<article>` [công ty · thành phố | tiêu đề | badge trạng thái] rồi thân tuỳ trạng thái: sent / viewed = `StatusSteps` + `.well` hạn phản hồi + đồng hồ `role="timer"`; approved = khối `Approved`; rejected = lý do + `UpSkill` + `Alternatives`; expired = thông báo + `Alternatives`
- Props: `a: Application`, `now`
- Trạng thái: 5 trạng thái CÓ (`sent`, `viewed`, `approved`, `rejected`, `expired`); sắp hết hạn (`urgent`) CÓ; nền `.ink` khi approved, `.card` còn lại
- Dùng ở: 2 dòng / 2 file (`profile`, `applications`)
- Ghi chú: badge trạng thái có biểu thức ternary dài tại chỗ, không dùng `StatusBadge`

#### C17. `PeersTile`
- Vị trí: `components/worker/Bento.tsx:23`
- Anatomy: `.card-flat` [cụm avatar chồng | số người · trích dẫn | điểm sao] + nút "Hỏi Senpai"
- Props: `jobId`, `className`, `onSeePeers?`
- Trạng thái: có dữ liệu / trống (chưa có người Việt, kèm link gợi ý) CÓ; đã đăng nhập / chưa (chuyển hướng đăng nhập) CÓ
- Dùng ở: 4 dòng / 4 file

#### C18. `Bento`
- Vị trí: `components/worker/Bento.tsx:66`
- Props: `job`, `p`, `chips`, `fit`, `app?`, `onSeePeers?`
- Trạng thái: 3 nhánh ô giữa (đang chờ HR kèm `ScoreRing` / còn N bước / sẵn sàng) CÓ
- Dùng ở: **0 chỗ** (component chết)

#### C19. `FlightPath`
- Vị trí: `components/worker/FlightPath.tsx:11`
- Anatomy: `Sheet` chứa timeline dọc [chấm mốc | đường nối | nhãn + ngày | ghi chú mở rộng]; footer [ngày đầu đi làm | số tiền `led` 32px | ghi chú khoá]
- Props: `p`, `job`, `from`, `open`, `onClose`
- Trạng thái: bước mở / đóng (`aria-expanded`) CÓ; bước đầu "đang ở đây" (`.fp-now`) CÓ; bước bắt buộc (icon khoá) / không CÓ; animation vẽ đường khi mở (trừ khi giảm chuyển động) CÓ
- Dùng ở: 2 dòng / 2 file
- Ghi chú: hardcode `#4260E6` (đường nối)

#### C20. `PostStatusBadge`, `BoostBadges`
- Vị trí: `components/hr/JobsTable.tsx:123`, `:128`
- Props: `status: PostStatus` (`draft | review | open | paused | closed`), `lang`; `BoostBadges`: `boost?`, `lang`, `now`
- Trạng thái: open = `badge-solid` + icon check; review = `badge-outline` + icon hourglass; draft = mặc định; paused / closed = `badge-dash`; `BoostBadges` trống → "—", hết hạn → "—" CÓ
- Dùng ở: `PostStatusBadge` 2 dòng / 2 file; `BoostBadges` 1

#### C21. `StatusBadge` + `FitPill` (HR) — 2 bản sao mỗi loại
- Vị trí: `components/hr/CandidateTable.tsx:81`, `:86` và `app/hr/page.tsx:236`, `:250` (trùng nội dung)
- Props: `StatusBadge`: `st: DisplayStatus` (`sent | viewed | approved | rejected | expired`), `label`; `FitPill`: `fit`, `label`
- Trạng thái: `sent` = solid; `viewed` = mặc định; `approved` = outline + check; còn lại = dash. `FitPill`: great = solid + check-verified, possible = brand-soft, not = dash
- Dùng ở: `hr/page.tsx` (bản local) và `CandidateTable` (bản export) mỗi bản dùng riêng
- Ghi chú: cùng một biểu thức class `badge badge-md ...` ở 2 nơi; `AppCard` và `zalo-oa/page.tsx:645` có bản thứ 3 / 4 của "badge trạng thái"

### 3.4 Tầng 3 — Component ghép (cục bộ trong file trang)

Các hàm khai ngay trong `page.tsx`, không export. Cột "Dùng / ghi chú" ghi số chỗ gọi trong cùng file và dấu hiệu trùng lặp.

| Component · file:dòng | Anatomy + props | Trạng thái trong code | Dùng / ghi chú |
|---|---|---|---|
| `Kpi` · `hr/page.tsx:241` | Thẻ số [nhãn + icon \| `Num` + hậu tố]; `label, value, icon, strong?, suffix?` | `strong` (nền `.ink`) / thường CÓ; hover KHÔNG | 5 chỗ trong `hr/page`; `rounded-[20px]` hardcode |
| `Step` · `worker/start/page.tsx:156` | Hàng checklist [vòng số / dấu check \| icon + tiêu đề \| ghi chú \| slot]; `n, done, icon, title, note, children` | `done` CÓ (nền `--color-bg-inverse-solid`); đang làm chỉ khác viền | 1 file; là "stepper dọc", khác `Stepper` ngang |
| `Doc` · `worker/start/page.tsx:171` | Dòng [icon \| nhãn + gợi ý]; `label, hint, ok?` | `ok` đổi icon `check-verified` solid | Trùng vai với `Doc` ở `hr/candidates/[id]/page.tsx:171` |
| `Doc` · `hr/candidates/[id]/page.tsx:171` | Dòng [icon \| `<dt>` + `<dd>`]; `ok, k, v` | `ok` → `check-circle` solid / `clock` mờ | Bản thứ 2 cùng tên, khác props |
| `Info` · `worker/start/page.tsx:180` | `<dt w-24>` + `<dd>`; `k, v` | Tĩnh | Key-value, bản 1/4 |
| `Fact` · `worker/jobs/[id]/page.tsx:244` | [icon `text-faint` \| `<dt>` + `<dd>` + `sub?`]; icon giới hạn 7 tên | Tĩnh | Key-value, bản 2/4 |
| `Row` · `worker/profile/page.tsx:240` | `grid-cols-[120px_1fr]`; `k, v` | Tĩnh | Key-value, bản 3/4 |
| `Row` · `worker/jobs/page.tsx:100` | `grid-cols-[88px_1fr]`; `k, v` | Tĩnh | Key-value, bản 4/4; 24 chỗ `<dt class="text-muted">` ở 9 file |
| `Stat` · `hub/page.tsx:226` | [số `t-h2` w-150px \| mô tả]; `k, v` | Tĩnh | Chỉ ở trang giới thiệu |
| `Entry` · `hub/page.tsx:235` | Thẻ lớn link [eyebrow + nút mũi tên xoay \| icon + tiêu đề 40/56px + mô tả + CTA]; `href, eyebrow, title, desc, cta, icon, dark?` | hover (mũi tên xoay -45deg) CÓ; focus-visible ring CÓ (1 trong 3 nơi duy nhất); `dark` CÓ | 2 chỗ; `rounded-[32px]`, `text-[40px]` hardcode |
| `Pill` · `worker/page.tsx:146` | Viên nổi [icon solid \| chữ]; `icon, className, children` | Tĩnh | 3 chỗ trong `HeroArt`; shadow + `h-10` hardcode |
| `Verify` · `worker/profile/page.tsx:230` | Badge [icon \| "nhãn: trạng thái"]; `label, state: "ok" \| "pending" \| "none"` | 3 trạng thái CÓ; dùng token `--color-bg-positive-subtle` | Một trong 2 chỗ duy nhất dùng token positive |
| `Group` · `worker/profile/page.tsx:216` | [tiêu đề + nút "Sửa" `btn-xs`] + nội dung, kẻ `hair-b`; `title, step, children` | Tĩnh | Mẫu "khối hồ sơ có nút sửa" |
| `ApplicationsDashboard` · `worker/profile/page.tsx:151` | Danh sách đơn đã gửi trong trang hồ sơ | Theo trạng thái đơn | Dùng `AppCard` |
| `Stepper` · `worker/onboarding/page.tsx:327` | Bộ tăng / giảm số năm [nút `-` \| chữ giá trị \| nút `+`] nền `icon-btn sm bg-subtle`; `value, onChange, label` | Chạm min (0) / max (10) làm `disabled` CÓ; animation nảy CÓ | 1 file; tên trùng `Stepper` của `JobForm` nhưng KHÁC nghĩa (đây là number stepper, kia là progress stepper) |
| `Range` · `DemoPanel.tsx:253` | Nhãn + giá trị + `<input type=range>`; `label, unit, min, max, value, onChange` | Native, `accent-[var(...)]` | Chỉ trong DemoPanel |
| `Row` · `DemoPanel.tsx:249` | [nhãn \| control w-220px]; `label, children` | Tĩnh | Khác nghĩa với 2 `Row` kia (đây là hàng cài đặt) |
| `SignCard` · `worker/safety/page.tsx:111` | Thẻ lật (biển báo an toàn); `sign, onFlip` | Mặt trước / mặt sau CÓ | 1 file |
| `Question` · `worker/safety/page.tsx:142` | Câu hỏi trắc nghiệm [`role=radiogroup` của `role=radio`]; `n, item, value, onPick` | chọn (`aria-checked`) CÓ; hover / đúng-sai CẦN xác nhận | Trùng pattern radio-button với `learn/page.tsx:135` |
| `Certificate` · `worker/safety/page.tsx:177` | Giấy chứng nhận; `onSave, saved` | Chưa lưu / đã lưu CÓ | 1 file |
| `JobRow` (analyzing) · `worker/analyzing/page.tsx:140` | Hàng việc rút gọn; `r, relocate` | Theo mức phù hợp | **Trùng tên và vai** với `components/worker/JobRow` |
| `StatusBadge` (zalo) · `zalo-oa/page.tsx:645` | Badge trạng thái đơn trong chat; `s: StatusId` | Theo trạng thái | Bản thứ 3 của "badge trạng thái đơn" |
| `Info` / `Doc` / `Step` tổng | — | — | 6 hàm key-value / checklist cục bộ ở 5 file, xem mục 4 |

### 3.5 Tầng 4 — Pattern / khối nghiệp vụ

#### P1. `OpportunityMap`
- Vị trí: `components/worker/OpportunityMap.tsx:11` · `data-id="opportunity-map"`
- Anatomy: `.card` [icon route + tiêu đề | mô tả | lưới 3 ô đếm (Rất phù hợp / Có thể / Chưa) | dòng "N việc ẩn vì visa" | danh sách đề xuất: icon + mô tả + "+N việc" + thời gian + 2 nút (`btn-secondary`, `btn-tertiary`)]
- Props: `compact?` (padding nhỏ, tiêu đề nhỏ, ẩn ví dụ)
- Trạng thái: khách / chưa có hồ sơ → trả `null`; đã đủ (`ops.length === 0`) CÓ; có đề xuất CÓ; compact CÓ; loading KHÔNG
- Dùng ở: 2 dòng / 2 file (`jobs/layout.tsx`, `analyzing/page.tsx`)

#### P2. `BoostSheet`
- Vị trí: `components/hr/BoostSheet.tsx:90`
- Anatomy: `Sheet` [thẻ tóm tắt tin + badge trạng thái | `InlineNote` | 4 khối `.card` (Tài trợ + `Segmented` 7/14/30 ngày, Mời qua Zalo + xem trước tin nhắn, Tuyển gấp, Tặng Plus) | footer đổi theo bước]
- Props: `open`, `onClose`, `jobId`
- Trạng thái: bước `edit` / `confirm` CÓ; `blocked` (tin chưa mở) CÓ; `locked` (gói Basic, `fieldset disabled` + `opacity-50`) CÓ; hết hạn mức Zalo CÓ; đã gửi trước đó CÓ; loading KHÔNG
- Dùng ở: 2 dòng / 2 file (`hr/jobs`, `hr/plan`)
- Ghi chú: bảng chuỗi `T` khai tay trong file (en / ja), không đi qua `lib/hr-i18n`; hàm `row()` render hàng tóm tắt là markup lặp cục bộ

#### P3. `JobForm` và 9 bước con
- Vị trí: `components/hr/JobForm.tsx:62` (con: `Stepper` `:169`, `SourceStep` `:192`, `ReadingStep` `:252`, `FormStep` `:293`, `VisaSection` `:469`, `QuestionsSection` `:500`, `WorkerPreview` `:534`, `Forecast` `:592`, `SubmitBox` `:648`, `ReviewStep` `:676`)
- Anatomy: luồng 4 bước (Nguồn → AI đọc → Kiểm tra / sửa → Duyệt) với `Stepper` ngang; bước 3 có form trái và panel phải (xem trước phía worker / dự báo)
- Props: `JobForm({ editId? })`; mỗi bước nhận `lang` và dữ liệu / callback riêng
- Trạng thái: 4 bước CÓ; chế độ sửa (`editStatus`) CÓ; `SubmitBox`: có blocker (khoá nút, danh sách lý do) / sẵn sàng CÓ; tin đang chạy (lưu ngay) vs nháp CÓ; file đã chọn CÓ; lỗi trường: `role="alert"` ở `:409` CÓ; không có hiển thị lỗi theo từng trường dùng `.input` (không có style invalid)
- Dùng ở: 2 dòng / 2 file (`hr/jobs/new`, `hr/jobs/[id]/edit`)
- Ghi chú: file 719 dòng, lớn nhất trong `components/`. `Stepper` ở đây là stepper tiến trình, tách bạch với `Stepper` số năm ở `onboarding`. `WorkerPreview` dựng lại một thẻ việc giả (`.ink`) thay vì tái dùng `JobPass` / `JobRow`

#### P4. `CandidateTable`
- Vị trí: `components/hr/CandidateTable.tsx:14`
- Anatomy: >= 744px: `.card` bọc `<table>` 8 cột (ứng viên · khớp · visa · kỹ năng · JLPT · bắt đầu · còn lại · trạng thái); < 744px: danh sách thẻ `<ul>`
- Props: `rows: CandRow[]`, `lang`, `threshold`, `reminderH`
- Trạng thái: hover hàng CÓ (`hover:bg-pale`); sắp tới hạn (gạch chân) CÓ; hết hạn / từ chối (mờ) CÓ; dòng của "me" (nền `bg-pale`) CÓ; cờ "ứng tuyển dưới mức" CÓ; cột ẩn theo breakpoint (`xl`, `lg`) CÓ; sắp xếp / chọn hàng KHÔNG; trống / loading KHÔNG
- Dùng ở: 1 dòng / 1 file (`hr/jobs/[id]/page.tsx`)
- Ghi chú: `app/hr/page.tsx:155-200` tự dựng bảng ứng viên thứ 2 (có checkbox chọn hàng) thay vì dùng `CandidateTable`. Có 6 `<table>` thủ công ở 6 file (`hr/page`, `hr/jobs`, `hr/plan` x3, `worker/plus`, `hr/attendance`, `CandidateTable`) không có class bảng chung, dù token `--c-table-*` có sẵn

#### P5. `HirePlan`
- Vị trí: `components/hr/HirePlan.tsx:11`
- Anatomy: `.card` [tuần · badge "trial" | số `led` 44px / mục tiêu | cột mini 7 ngày | thanh tiến độ `role="progressbar"`]
- Props: `approvedNow`, `lang`
- Trạng thái: cột hôm nay / đã qua / chưa tới (3 màu) CÓ
- Dùng ở: 1 dòng / 1 file
- Ghi chú: hardcode `#1B22A7`, `#4260E6` (3 chỗ) và chiều cao cột `style={{height}}` inline; thanh tiến độ tự dựng thay vì `Meter`

#### P6. `Scanner`
- Vị trí: `components/worker/Scanner.tsx:13` (con `SampleCard` `:95`)
- Anatomy: khung `.ink` [thẻ mẫu hoặc ảnh người dùng + góc ngắm + đường quét + ô OCR + badge "Đã đọc"] + dòng hướng dẫn + 2 nút (`Button secondary icon scan` loading, `Button tertiary` chọn ảnh) + ghi chú riêng tư
- Props: `onResult`, `done`
- Trạng thái: `phase` = `idle | scan | done` CÓ; có ảnh / thẻ mẫu CÓ; nút `loading` / `disabled` theo phase CÓ; lỗi quyền camera KHÔNG (cố ý, không dùng camera)
- Dùng ở: 1 dòng / 1 file (`jobs/[id]/page.tsx`)

#### P7. `SenpaiSheet`
- Vị trí: `components/worker/SenpaiSheet.tsx:11`
- Anatomy: `Sheet` [thẻ Senpai (avatar, số năm, đã xác minh chấm công) | dòng "bạn hiển thị là" | nhóm chip câu hỏi (tối đa 3) + ô nhập tự do | hoặc luồng hội thoại (bong bóng hỏi / trả lời)]
- Props: `jobId`, `open`, `onClose`
- Trạng thái: không có Senpai (rỗng) CÓ; chọn câu hỏi (chip `aria-pressed`, chip bị `disabled` khi đã đủ 3) CÓ; đang trả lời (2 giây) CÓ; đã trả lời CÓ; nút gửi `disabled` khi 0 câu CÓ
- Dùng ở: 1 dòng / 1 file (`Bento`, nên thực tế chỉ chạy khi `PeersTile` được dùng, tức qua `jobs/layout`)
- Ghi chú: bong bóng chat tự dựng bằng `bg-[#1B22A7]` (hardcode, trùng token); `.chip` bị `disabled` nhưng không có style disabled → trông như chip bình thường

#### P8. `PlusSheet`
- Vị trí: `components/worker/PlusSheet.tsx:12`
- Props: `open`, `onClose`, `reason: "learn" | "cv" | "docs" | "payslip" | "interview"` (mặc định `learn`)
- Anatomy: `Sheet` [badge "Plus" + tên tính năng | icon + mô tả | giá minh hoạ | cam kết miễn phí] + footer 2 nút (`btn-primary` link, `btn-flat`)
- Trạng thái: 5 lý do CÓ
- Dùng ở: 2 dòng / 2 file (`learn`, `profile`)

#### P9. `DemoPanel` + `Drawer`
- Vị trí: `components/DemoPanel.tsx:50`, `:86`
- Anatomy: nút nổi tròn (icon `sliders-02`) → `Drawer` là `<dialog>` riêng chứa cài đặt demo (điều hướng nhanh, `Segmented` tốc độ / animation / đối tác / ngôn ngữ, `Range`, xác nhận reset)
- Trạng thái: nút nổi ẩn khi đang nhúng trong iframe hoặc `showDemo` tắt CÓ; phím tắt Shift + D CÓ; xác nhận reset (`confirmReset`) CÓ
- Dùng ở: 1 dòng / 1 file (`Providers`)
- Ghi chú: lặp lại cơ chế `Sheet` (`showModal`, khoá cuộn, scrim, GSAP) thay vì dùng `Sheet`; nút nổi có `focus-visible:opacity-*` riêng (1 trong 3 nơi có focus riêng)

#### P10. Khối đăng nhập / chào (cục bộ trong `worker/page.tsx`)
| Component · file:dòng | Mô tả + props | Trạng thái |
|---|---|---|
| `Hero` · `:89` | Cột hero bên trái | Tĩnh |
| `HeroArt` · `:106` | Minh hoạ hero; `compact?` | `compact` CÓ |
| `ZaloSheet` · `:154`, `LineSheet` · `:175` | `Sheet` xin quyền Zalo / LINE; `open, onClose, onAllow, onPhone` | Mở / đóng; trùng cấu trúc nhau (2 bản gần giống) |
| `PhoneSheet` · `:218` | `Sheet` nhập SĐT; `open, onClose, onDone` | `disabled` ở nút CÓ |
| `FakeQR` · `:201` | Mã QR giả; `label` | Tĩnh |
| `ZaloMark` · `:289`, `LineMark` · `:293` | Logo đối tác; `big?` | `big` CÓ |

#### P11. Khối khác cục bộ trong trang
| Component · file:dòng | Mô tả + props | Ghi chú |
|---|---|---|
| `ApplySheet` · `worker/jobs/[id]/page.tsx:253` | `Sheet` xác nhận ứng tuyển + câu hỏi sàng lọc (`Segmented`); `open, onClose, jobId, flagged` | `flagged` (ứng tuyển dưới mức) CÓ |
| `JobList` · `worker/jobs/layout.tsx:41` | Danh sách việc + ô tìm + 6 bộ lọc chip (`great, dorm, day, near, peers, pay`) + nhóm `Section` | Chip lọc là `.chip` hoặc tự dựng; trạng thái rỗng "Kết quả" CÓ |
| `ActiveWallet` · `worker/wallet/page.tsx:57` | Ví lương (ứng lương); `isPreview, onExit` | Route còn nhưng đã ẩn khỏi nav (`Shell.tsx:14`) |
| Bảng ứng viên HR · `hr/page.tsx:155-200` | Bảng có checkbox + tab lọc `role="tab"` | Trùng vai `CandidateTable` |
| Tab lọc | `role="tab"` tự dựng ở `hr/page.tsx:117`, `hr/jobs/page.tsx:92`, `hr/jobs/[id]/page.tsx:114` | 3 bản, không có component `Tabs` dù token `--c-tab-*` (20 biến) có sẵn |

#### P12. Mô phỏng Zalo OA — `app/zalo-oa/page.tsx` (1.379 dòng, 40 hàm)
Là một mô phỏng độc lập (khung điện thoại + chat), dùng `data-chat-theme="zalo"` và token chat. Nên coi là **một module riêng** khi đưa vào DS: phần chung với app chính chỉ là `Segmented`, `Toggle`, `Button`, `Icon`, `toast`.

| Nhóm | Component (file:dòng) | Ghi chú trạng thái |
|---|---|---|
| Khung | `ZaloOaPage` `:43`, `Controls` `:131`, `Phone` `:205`, `StatusBar` `:222`, `LangToggle` `:39` | Chọn kịch bản demo bằng `Segmented`; chuyển VI / EN dựng lại khung chat |
| Header chat | `ChatHeader` `:256`, `OaAvatar` `:247`, `FactoryLogo` `:294`, `HeaderIcon` `:818` | `typing` CÓ |
| Danh sách tin | `Chat` `:337`, `ChatComposer` `:400`, `SystemPill` `:425`, `Time` `:434`, `MeRow` `:439`, `BotRow` `:458`, `BotContent` `:471` | `Pos`: `single / first / middle / last` quyết định bo góc bong bóng; tin `typing` (3 chấm `zen-typing`) CÓ; gửi tin `busy` CÓ; `me` có `status` CÓ |
| Widget trong chat | `OaIntro` `:519`, `WelcomeCard` `:558`, `AssessWidget` `:601`, `JobHead` `:656`, `StatusWidget` `:673`, `RecommendWidget` `:693`, `EventWidget` `:1100`, `EventCover` `:1153`, `JobRow` `:587`, `StatusBadge` `:645` | Widget EventWidget: có / không / hoàn tác (`yes / no / undo`); `radius` truyền vào để khớp bo bong bóng |
| Nhóm chat | `GroupChat` `:735` | Có bài đăng admin, đã xem, lượt thích |
| Panel | `PanelHeader` `:828`, `PanelRow` `:842`, `PanelBlock` `:863`, `RoundAction` `:867`, `MediaStrip` `:879`, `OaProfilePanel` `:893`, `GroupInfoPanel` `:957`, `MembersPanel` `:1000`, `UserProfilePanel` `:1056`, `AddFriendIcon` `:1044` | `PanelRow`: `danger`, `info` (không bấm), `toggle`, `badge`; `RoundAction.on` CÓ; hành động chưa làm gọi `notInDemo` |
| Kịch bản | `FirstRunChat` `:1215`, `StatusChat` `:1301`, `RecommendChat` `:1318`, `EventChat` `:1358` | Mỗi kịch bản một luồng chat |

Ghi chú: 12 hardcode `[Npx]`, 2 hex ngay trong file này. `StatusBadge` và `JobRow` cục bộ ở đây là bản thứ 3 / 4 của hai khái niệm đã có ở app chính.

### 3.6 Tầng 5 — Layout / khung

#### L1. `BottomNav`
- Vị trí: `components/worker/Shell.tsx:24` · `<nav class="lg:hidden fixed bottom-0">`
- Anatomy: thanh dưới (nền mờ + blur) [vạch trượt trên cùng | 3 mục: icon + nhãn; mục "Hồ sơ đã gửi" có chấm đếm]
- Props: không (đọc `usePathname`, store)
- Trạng thái: mục đang chọn (`aria-current="page"`, icon solid, đổi màu, vạch trượt) CÓ; badge đếm đơn chờ (có nảy) CÓ; pressed CÓ (`.pressable`); hover KHÔNG (cảm ứng); ẩn từ 1024px CÓ; có đoạn route không hiện (`NO_BOTTOM_NAV`: `/worker/jobs/`, `improve`, `safety`, `ask`) CÓ
- Dùng ở: 1 chỗ (`worker/layout.tsx`)
- Ghi chú: hardcode `h-[64px]`, `min-w-[18px] h-[18px]`, `text-[11px]`

#### L2. `TopNav` (+ `HeaderSearch`, `LangMenu`, `AccountMenu`, hook `usePopover`)
- Vị trí: `components/worker/Shell.tsx:60`, `:76`, `:127`, `:157`, `:98`
- Anatomy: header sticky từ 1024px [Logo → `/worker/jobs` | ô tìm `role="search"` có nút xoá | menu ngôn ngữ `role="menu"` (3 mục `menuitemradio`) | menu tài khoản (avatar + tên + 4 mục, mục "Đăng xuất" tông negative)]
- Props: không
- Trạng thái: popover mở bằng hover / click / focus, đóng bằng Esc hoặc bấm ngoài CÓ (`aria-haspopup`, `aria-expanded`); mục đang chọn của ngôn ngữ (check) CÓ; chấm đếm trên avatar CÓ; ô tìm: có chữ / rỗng (nút xoá chỉ hiện khi có chữ) CÓ; hover từng mục CÓ (`hover:bg-pale`); focus ô tìm dùng `outline-none` trên `input`
- Dùng ở: 1 chỗ (`worker/layout.tsx`)
- Ghi chú: chuỗi class `POP` (popover) và `ITEM` (menu item) là hằng trong file, chưa thành component `Menu` / `Popover`; `HeaderSearch` viết lại thanh tìm kiếm mà không dùng `.input`; hover được đo bằng timer 160ms

#### L3. `TopBar`
- Vị trí: `components/worker/Shell.tsx:201`
- Anatomy: thanh sticky 64px [nút quay lại (`icon-btn`) hoặc Logo compact | tiêu đề `t-sub` + phụ đề | slot `right`]
- Props: `title?`, `back?: string | true`, `right?`, `sub?`
- Trạng thái: có / không có nút quay lại CÓ; tiêu đề cắt `truncate` CÓ
- Dùng ở: 12 dòng / 11 file

#### L4. `BellLink`
- Vị trí: `components/worker/Shell.tsx:225`
- Anatomy: `icon-btn` chuông + chấm báo, ẩn từ 1024px
- Trạng thái: có / không có đơn chờ CÓ; `aria-label` đổi theo số đơn CÓ
- Dùng ở: 2 dòng / 2 file

#### L5. `Screen`
- Vị trí: `components/worker/Shell.tsx:237`
- Anatomy: `<div>` bọc trang, stagger hiện các phần tử `[data-reveal]` khi mount (`useReveal`)
- Props: `children`, `className`, `deps = []`
- Dùng ở: 13 dòng / 11 file; `data-reveal` xuất hiện 86 lần / 17 file

#### L6. `StatusNotifier`
- Vị trí: `components/worker/Shell.tsx:247`
- Vai trò: component không có UI (`return null`), biến đổi trạng thái đơn thành toast (viewed / approved / rejected / expired)
- Dùng ở: 1 chỗ (`worker/layout.tsx`)
- Ghi chú: logic, không phải UI; không cần đưa vào DS (đưa vào "behavior")

#### L7. `WorkerLayout`
- Vị trí: `app/worker/layout.tsx:14`
- Cấu trúc: nền `bg-canvas`, `data-type="base-16"` + `data-density="comfortable"`; `TopNav` (>= 1024) + `<main max-w-[1440px]>` + `BottomNav` (< 1024)
- Trạng thái: chưa hydrate → khung trống CÓ; chặn truy cập khi chưa đăng nhập / chưa hồ sơ (chuyển hướng) CÓ; route "bare" (`/worker/login`, `onboarding`, `analyzing`) không có nav CÓ

#### L8. `JobsLayout` (master-detail)
- Vị trí: `app/worker/jobs/layout.tsx:18`
- Cấu trúc: từ 1024px lưới 2 cột `minmax(0,1fr)` + 340px (xl: 380px): trái `JobList`, phải `<aside>` hiển thị chi tiết; dưới 1024px chi tiết là trang riêng
- Trạng thái: danh sách / chi tiết CÓ

#### L9. `HRLayout`
- Vị trí: `app/hr/layout.tsx:10`
- Cấu trúc: sidebar 248px cố định từ 1024px (Logo, thẻ công ty `.well`, 5 mục nav, avatar) + header sticky 64px (tiêu đề tin đang tuyển, `Segmented` EN / JA, chuông)
- Trạng thái: mục nav đang chọn (`aria-current`, nền `bg-subtle`) CÓ; badge đếm sắp tới hạn CÓ; trạng thái công ty chờ xác minh CÓ; route `/hr/signup` chạy toàn màn không có menu CÓ
- Ghi chú: **dưới 1024px không có điều hướng** (sidebar `hidden lg:flex`, header chỉ có Logo, ngôn ngữ và chuông): không thấy bottom nav hay menu thu gọn cho HR trên mobile / tablet

#### L10. `RootLayout`, `Providers`, `Preloader`, `MotionLayer`
| Component · file:dòng | Vai trò | Ghi chú |
|---|---|---|
| `RootLayout` · `app/layout.tsx:26` | Nạp font Be Vietnam Pro + JetBrains Mono, script khởi tạo (ép `theme=light`, đọc cấu hình motion trước khi paint), `data-emphasis="brand"` | `themeColor: "#fafafa"` hardcode |
| `Providers` · `components/Providers.tsx:8` | Áp motion theo cấu hình, gắn `Toaster` + `DemoPanel` | |
| `Preloader` · `components/brand/Preloader.tsx:13` | Màn mở đầu bằng logo K (GSAP), `role="status"`, bỏ qua khi đã xem / giảm chuyển động | 3 hex hardcode |
| `MotionLayer` · `components/brand/MotionLayer.tsx:16` | Lớp chuyển động toàn cục dùng uỷ quyền sự kiện: View Transitions, màn che "K stairs", nghiêng 3D + glare, nút từ tính, đếm số, reveal khi cuộn, confetti, spotlight; tắt khi reduced-motion | 4 hex trong mảng `BLUES`; không có UI tự nhiên |

### 3.7 Hệ icon

- Vị trí: `components/icons.data.ts` (1 dòng dữ liệu, 155 glyph)
- Cấu trúc: khoá `"<tên>-line"` hoặc `"<tên>-solid"` → `{ d, eo }`; viewBox 20x20; nguồn ZEN Kaiz (Dizai Studio)
- Số lượng: **90 tên icon**, 155 glyph; 65 tên có đủ line + solid, 25 tên chỉ có line
- Tên (dấu `*` = có cả line + solid): arrow-left, arrow-right, arrow-narrow-right, arrow-up-right, chevron-right-01, chevron-left-01, chevron-down, check*, check-circle*, check-verified*, x-medium, x-circle*, clock*, hourglass*, bell-01*, home-02*, briefcase*, file-check*, wallet-02*, user-circle*, user*, users*, camera*, scan, image-plus*, shield-tick*, marker-pin-02*, building-02*, coins-hand*, bank*, bank-note-01*, stars-01*, magic-wand-01, info-circle*, alert-triangle*, alert-circle*, lock-01*, play-circle*, book-open*, graduation-hat*, calendar*, calendar-check*, moon-01*, sun*, sliders-02*, refresh-ccw-01, phone*, message-chat-circle*, translate, globe-02*, filter-lines, search-md, log-out-01, eye*, plus, minus, dots-horizontal, zap*, trend-up-01, edit-02*, thumbs-up*, layout-grid-01, award-01*, certificate*, send-01*, file-shield*, coins-stacked-01*, piggy-bank*, target-04*, clock-fast-forward, users-check*, menu-01, settings-02*, percent-01*, qr-code, passport*, face-id, truck*, tool-02*, package-check*, help-circle*, lightbulb*, route*, rocket*, trophy-01*, receipt*, calculator*, x-large, monitor-01*, phone-call*
- Ghi chú: `moon-01` và `sun` không còn dùng sau khi bỏ dark mode. Thiếu icon `heart` / `bookmark` nên `JobRow` tự vẽ svg tim (`JobRow.tsx:60`)

---

## 4. Bảng tổng hợp cuối

### 4.1 Markup lặp nhưng chưa thành component

| Markup lặp | Số chỗ / file | Nên thành |
|---|---|---|
| Hàng key-value `<dt text-muted>` + `<dd font-medium>` (`Info`, `Fact`, `Row` x2, các `<dl>` tự do) | 24 chỗ / 9 file, 4 hàm cục bộ khác nhau (`worker/start:180`, `worker/jobs/[id]:244`, `worker/profile:240`, `worker/jobs/page:100`) | `DescriptionList` / `KeyValueRow` (biến thể label rộng 88 / 120 / 96px, có icon) |
| Nút điều hướng `<Link class="btn ...">` | 55 chỗ / 19 file | `Button` hỗ trợ `href` / `asChild` |
| `<button class="btn ...">` thô | 21 chỗ / 8 file | `Button` |
| Pill tự dựng `rounded-full px-2 py-0.5 bg-subtle / bg-brand-soft` (`JobRow`) và `bg-white/15` (`Pass`) | 13 + 5 chỗ / 4 + 2 file | `Badge` với tông (`neutral`, `brand-soft`, `on-dark`) |
| Tông brand-soft của badge `bg-brand-soft text-brand` ghép tay | 37 chỗ / 18 file | Biến thể `tone="brand"` của `Badge` |
| Tab lọc `role="tab"` tự dựng | 3 file (`hr/page`, `hr/jobs/page`, `hr/jobs/[id]/page`) | `Tabs` (token `--c-tab-*` có sẵn) |
| Nút radio `<button role="radio">` | 3 file (`learn`, `safety`, `hr/candidates/[id]`) | `RadioGroup` / `OptionCard` |
| Bảng `<table>` thủ công | 6 file | `Table` (token `--c-table-*` có sẵn) |
| Menu / popover: `POP` + `ITEM` hằng trong `Shell.tsx` | 2 menu (ngôn ngữ, tài khoản) | `Menu` / `Popover` |
| Thanh tiến trình: `Meter`, `HirePlan` (`h-2` + `role=progressbar`), `.pay-ratio-bar`, thanh 3 đoạn của `onboarding` | 4 cách | `Progress` (linear) với biến thể đoạn |
| Thông báo lỗi trường `<p role="alert" text-negative>` + icon `alert-circle` | 3 file (`hr/signup:254`, `JobForm:409`, `wallet:91`) | `FieldError` + trạng thái `invalid` của `.input` |
| Vòng icon `grid size-N place-items-center rounded-full` | 21 chỗ / 16 file | `IconCircle` |
| `h2.t-sub` / `font-semibold` đầu thẻ + hàng icon tiêu đề (BoostSheet 4 khối) | 36 chỗ / 18 file | `CardHeader` |
| Hàng danh sách kẻ `hair-b last:border-0` | 11 chỗ / 10 file | `ListRow` |
| Số tiền `led` / `.mono` cỡ lớn kèm đơn vị | 6 + 26 chỗ | `Amount` / `Money` |
| Sheet tự dựng: `DemoPanel.Drawer` | 1 | dùng lại `Sheet` |
| Bong bóng chat tự dựng `bg-[#1B22A7] text-white` (`SenpaiSheet`) | 2 chỗ + toàn bộ Zalo OA | `ChatBubble` |
| Tim lưu việc vẽ `<svg>` tay (`JobRow:60`) | 1 | thêm icon `heart` / `bookmark` |
| Chuỗi `err()` hiển thị lỗi form ở signup | 1 (`hr/signup`) | `FieldError` |

### 4.2 Component trùng vai

| Nhóm trùng | Các bản | Hành động gợi ý khi dựng DS |
|---|---|---|
| Thẻ việc | `JobRow` (dùng), `JobCard` (chết, 0 chỗ), `JobPass` (thẻ ví), `JobRow` cục bộ ở `analyzing:140`, `JobRow` cục bộ ở `zalo-oa:587`, `WorkerPreview` ở `JobForm` | Chọn `JobRow` làm chuẩn; xoá `JobCard`; giữ `JobPass` như biến thể hero; gộp 2 bản cục bộ |
| Mức phù hợp (great / possible / not) | `FitBadge` (`ui.tsx:296`), `FitPill` x2 (`CandidateTable:86`, `hr/page:250`), `MatchChips` (tiêu chí) | Một `FitBadge` có `variant="bars" \| "pill"` |
| Badge trạng thái đơn | `StatusBadge` x2 (`CandidateTable:81`, `hr/page:236`), `StatusBadge` zalo (`zalo-oa:645`), biểu thức inline ở `AppCard`, `PostStatusBadge` | Một `StatusBadge` với map trạng thái |
| Stepper tiến trình | `Stepper` của `JobForm` (`:169`), `StatusSteps` (`Blocks.tsx:199`), `Step` (`worker/start`), thanh 3 đoạn của `onboarding` | `Stepper` ngang + `Steps` dọc (2 hướng) |
| Stepper số | `Stepper` (`onboarding:327`) | Đổi tên thành `NumberStepper` để khỏi nhầm |
| Bảng ứng viên | `CandidateTable` và bảng tự dựng ở `hr/page.tsx:155` | Hợp nhất, thêm slot chọn hàng |
| Overlay | `Sheet`, `DemoPanel.Drawer`, `Picker` (Sheet bên trong), `ZaloSheet` / `LineSheet` (2 bản gần giống) | Một `Sheet`, `Drawer` là biến thể |
| Logo | `CompanyLogo` (vuông bo 14px) vs `Avatar` (tròn) | Một `Avatar` có `shape` |
| Thẻ | `.card` vs `.card-flat` vs `.well` vs `.ink` | 4 mức "surface" — giữ nhưng đặt tên chính thức |
| Doc / checklist | `Doc` x2 (`worker/start:171`, `hr/candidates/[id]:171`) | Gộp thành `ChecklistRow` |
| Thanh tiến trình | xem 4.1 | |

### 4.3 Khoảng trống trạng thái (so với bộ token đang có)

| Hạng mục | Thiếu trong code | Bằng chứng |
|---|---|---|
| `Button` danger | hover và pressed | `globals.css:184` không có `:hover`, `:active` riêng |
| `.input` / `select` | disabled, error / invalid, read-only, success, cỡ `sm` / `md` | `globals.css:227-230` chỉ có hover + focus; `aria-invalid` chỉ ở 1 input (`hr/signup:280`) không có style |
| `.chip` | disabled, focus-visible riêng | `SenpaiSheet:84` dùng `disabled` nhưng CSS không đổi giao diện |
| `Toggle` | prop `disabled`, hover | `ui.tsx:132` |
| `Segmented` | `disabled`, dọc, icon-only | `ui.tsx:105` |
| `Sheet` | nhiều kích thước, trạng thái loading | `ui.tsx:147` |
| Toast | biến thể success / error / warning, hành động | `ui.tsx:211` |
| `InlineNote` | tông success, error | `ui.tsx:280` |
| Skeleton | không có chỗ dùng | `.skeleton` 0 lần dùng thật |
| Focus-visible | chỉ có quy tắc chung; focus riêng ở 3 nơi (`hub/page`, `hr/page`, `DemoPanel`) | `globals.css:119` |
| Empty state | tự viết ở mỗi nơi (25 chỗ "Chưa có / Không có") | không có component `EmptyState` |
| Checkbox, radio, textarea, range, date, file | không có kiểu thống nhất | token `--c-checkbox-*`, `--c-radio-*`, `--c-date-*` có sẵn |
| Tabs, Table, Tag | không có class | token `--c-tab-*`, `--c-table-*`, `--c-tag-*` có sẵn |

### 4.4 Hardcode màu / kích thước (cần đưa về token)

| Loại | Giá trị | Số chỗ / nơi chính |
|---|---|---|
| Hex brand trùng token | `#1B22A7` (= `blue-9`), `#4260E6` (= `sky-9`), `#2F43D2`, `#9FB1FF`, `#2B33C9`, `#121882`, `#DCE3FC`, `#fff` | 31 hex / 12 file: `MotionLayer` 4, `Pass` 3, `Preloader` 3, `worker/page` 3, `ui.tsx` 2, `HirePlan` 2, `zalo-oa` 2, `SenpaiSheet`, `FlightPath`, `jobs/layout`, `ask`, `layout` (`themeColor`); thêm 3 hex trong `.pass` và `.pass:focus-visible` ở `globals.css:257-258` |
| `rgb()` | `rgb(66 96 230 / .55)` (`fp-pulse`), `rgb(27 34 167 / .55)` (`.pass`), `rgb(66 96 230 / .14)` (spotlight) | `globals.css` |
| `[Npx]` tuỳ ý | `text-[11px]`, `text-[12px]`, `text-[17px]`, `text-[20px]`, `text-[40px]`, `text-[44px]`, `h-[64px]`, `w-[3px]`, `min-w-[18px]`, `max-h-[92dvh]` ... | 158 chỗ: `zalo-oa` 12, `hub` 12, `worker/page` 9, `Shell` 7, `JobForm` 7, `ui.tsx` 6, `hr/page` 6, `wallet` 5 |
| Bo góc ngoài token | `rounded-[14px]`, `[20px]`, `[24px]`, `[26px]`, `[28px]`, `[32px]` | 24 chỗ / 16 file (token có 12 / 16 / 20 / 24 / 28 / 32 nhưng không dùng đúng) |
| Cỡ chữ tuỳ ý (không phải `t-*`) | `text-[NNpx]` | 33 chỗ / 16 file; `tracking-[...]` 18 chỗ |
| `color-mix(...)` trong class | màu nền mờ nav, viền ô tìm | 24 chỗ / 11 file |
| `style={{...}}` inline | cỡ chữ theo `size * 0.28`, chiều cao cột | 30 chỗ |

### 4.5 Năm phát hiện đáng chú ý nhất

1. **`Button` không phủ được phần lớn nút.** `<Button>` 109 chỗ nhưng 76 nút khác (55 `<Link class="btn">` + 21 `<button class="btn">`) đi đường vòng. Thiếu `href` / `asChild` là nguyên nhân chính; DS cần giải quyết trước khi khoá API.
2. **Bộ token giàu hơn bộ component.** Token có sẵn cho Tab, Table, Tag, Checkbox, Radio, Date (`--c-tab-*` 20, `--c-table-*` 8, `--c-tag-*` 10, `--c-checkbox-*` 14, `--c-radio-*` 16, `--c-date-*` 16) nhưng không có class nào; code tự dựng tab (3 bản), radio-button (3 bản), 6 bảng, checkbox native. Đây là khoảng trống lớn nhất giữa "đủ element" và "đủ biến thể".
3. **Trạng thái chưa đủ ở form.** `.input` chỉ có default / hover / focus; không có disabled, error, read-only. Lỗi form đang là `<p role="alert">` ở 3 chỗ không đồng nhất. `.chip` bị `disabled` mà không đổi giao diện. Đây là điểm yếu nhất khi chấm tiêu chí "đủ trạng thái".
4. **Trùng lặp có hệ thống ở "nhãn trạng thái" và "key-value".** Mức phù hợp có 3 bản (`FitBadge`, `FitPill` x2), badge trạng thái đơn có 4 bản, key-value có 4 hàm cục bộ cho 24 chỗ, thẻ việc có 5 bản (trong đó `JobCard` và `Bento` là code chết, 0 chỗ dùng).
5. **Brand blue bị hardcode song song với token, và dark mode chỉ bỏ nửa vời.** `#1B22A7` / `#4260E6` trùng `--color-viecnhanh-blue-9` / `sky-9` nhưng khai cứng ở 31 chỗ; khối `[data-theme=dark]` (~400 dòng ở `zen-tokens.css:1046`, cùng `globals.css:52`, `:302`, `:323`) và 2 icon `sun` / `moon-01` vẫn còn dù runtime đã ép `light`. Ngoài ra HR không có điều hướng dưới 1024px (`HRLayout`), cần xử lý ở tầng layout khi dựng DS.

---

*Nguồn: đọc trực tiếp `viecnhanh-prototype/src` (không sửa code). Các số đếm là kết quả `grep` tại thời điểm 2026-12-21; số "lần xuất hiện" tính theo chuỗi class nên có thể gồm cả trùng khớp trong tên biến (đã ghi chú khi thấy, ví dụ `.pass`).*
