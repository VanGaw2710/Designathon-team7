---
name: Color
order: 2
figma: Color Tokens
description: 4 tầng màu Global → Base → Semantic → Component. 399 semantic token có đủ Light/Dark, 114 component token có 2 emphasis. Thêm 242 màu utility (22 họ × 11 mức) + màu chart (1 màu chính 4 bậc + 2 màu kề).
keywords: mau color token palette semantic dark light brand neutral support utility tailwind chart bieu do
---
## Kiến trúc 4 tầng
| Tầng | Collection Figma | Ví dụ | Được dùng trong code? |
|---|---|---|---|
| 1. Global | `Global Colors` (960 biến) | `Zen-Light/Pink/9 = #F263CA` | **Không** |
| 2. Base (Project) | `Base Colors (Project)` | `Light/Brand/9 → Zen-Light/Zen/9` | **Không** |
| 3. Semantic | `Mode Colors (Semantic)` · Light/Dark | `Color/Background/Accent/Solid/Default` | **Có** — `zen-bg-brand-primary` |
| 4. Component | `Component Colors (Theme)` · Neutral/Brand | `Button-Primary/Background/Default` | **Có** — `bg-(--zen-bg-color-button-primary)` |

## Quy tắc dùng màu
- Chỉ dùng tầng 3 + 4. Màu thương hiệu ZEN = hồng `Brand/9 #F263CA` (Light & Dark).
- **Content** (chữ, icon) · **Background** (nền) · **Border** (viền) · **Focus** · **Shadow** — chọn đúng nhóm, KHÔNG lấy token Background tô chữ.
- Cấp độ nền: `solid` (đặc, CTA) › `subtle` (alpha 3, nền nhẹ) › `pale` (alpha 2) › `flat` (trong suốt, chỉ hiện khi hover) › `ghost` (nền surface, hover alpha).
- Trạng thái: thêm hậu tố `-hover`, `-pressed`. Ví dụ `hover:zen-bg-brand-primary_hover active:zen-bg-brand-primary_pressed`.
- Chữ trên nền đặc màu: `zen-object-oncolor` (trắng) · trên nền vàng/sáng: `zen-object-onbright` · trên Accent: `zen-object-onbrand`.
- Nền trang: `zen-bg-layer-1` (#F7F7F7 / #111111) · thẻ: `zen-bg-layer-2` (#FFF / #191919) · popover: `zen-bg-layer-4` + `glass`.
- **Utility** (`--color-util-<họ>-<mức>`) là primitive Tailwind — component KHÔNG dùng; chỉ chart / AI dựng nhanh, ghi lý do trong `doc.md`. Biểu đồ dùng `--color-chart-*` (1 màu chính, màu kề khi cần — mục Chart), không gọi thẳng utility.
- Support color (Red, Blue…) dùng cho badge, avatar, chart, tag phân loại — **không** dùng để báo trạng thái (đã có Positive/Negative/Warning/Info).

## Animation
Chuyển light/dark: `body` transition `background-color, color 450ms ease-zen-standard`. Component dùng semantic token nên tự đổi mượt.

## @Semantic Semantic · Light / Dark
Lọc theo nhóm và tên. Mỗi ô chia đôi **trái Light · phải Dark**. Bấm chip để copy CSS var. Dòng `↳` là alias Base gốc trong Figma.

## @Component Component · Emphasis
`Component Colors (Theme)` có 2 mode: **Neutral Emphasis** (mặc định — Primary đen) và **Brand Emphasis** (Primary hồng). Đổi ở nút Cài đặt (góc phải header) (`data-emphasis`).

## @Support Support colors
18 hue × 5 cấp `Solid · Soft · Subtle · Pale · Deep` → `bg-bg-support-{hue}-{level}`; chữ tương ứng `text-content-support-{hue}-{light|base|strongest}`; viền `border-border-support-{hue}-{solid|subtle}`.

## @Global Global ramps
Dải 12 bước kiểu Radix: 1–2 nền app · 3–5 nền component · 6–8 viền · 9–10 nền đặc · 11–12 chữ. Bấm ô để copy hex.

## @Utility Utility · 22 họ × 11 mức
Bảng màu Tailwind v4 (`red` … `stone`, mức `50`–`950`) dưới tên `--color-util-<họ>-<mức>` → class `bg-(color:--zen-blue-500)`, `text-(color:--zen-rose-700)`. Giá trị oklch, **không đổi theo Light/Dark**. Nguồn `tokens/utility.json` → `node modules/design-system/scripts/gen-zen-tokens.mjs` sinh `tokens/utility.css`. Bấm ô để copy CSS var.

## @Chart Chart · 1 màu chính + màu kề
- **Mặc định 1 màu:** dải Brand (màu chính ZEN) — `--zen-chart-1` (Brand/9, **nhấn**) → `-2` · `-3` · `-4` (Brand/7 · 5 · 4, **mờ dần**). Nhấn điểm cần nhìn bằng `chart-1`, phần còn lại `chart-4`; nhiều series cùng loại thì xếp `1 → 4`.
- **Cần định nghĩa mới buộc khác màu** (chỉ tiêu, dự báo, nhóm so sánh…) → lấy màu **đứng cạnh** Brand trên vòng màu: `--zen-chart-alt_1` (Plum, ngả tím) rồi `--zen-chart-alt_2` (Crimson, ngả đỏ). Pink sát Brand nhưng gần trùng màu nên bỏ qua.
- KHÔNG tô mỗi series 1 màu cầu vồng; KHÔNG gọi thẳng utility trong chart.
- `--zen-chart-grid` (lưới = `border-neutral-pale`) · `--zen-chart-axis` (chữ trục = `content-neutral-light`). Class: `fill-(color:--zen-chart-1)`, `stroke-(color:--zen-chart-alt_1)`, `bg-(color:--zen-chart-3)`. Đổi dải / bậc / màu kề → sửa `chart` trong `tokens/utility.json` → `node modules/design-system/scripts/gen-zen-tokens.mjs`.
