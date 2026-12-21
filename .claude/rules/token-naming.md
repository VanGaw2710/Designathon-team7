---
# Luật tên token 2 DS (plan-token-naming N4, 2026-12-15) — nạp khi đụng code / CSS dùng token ĐMX hoặc ZEN
paths:
  - "modules/design-system/**/*.tsx"
  - "modules/design-system/**/*.ts"
  - "modules/design-system/*/tokens/*.css"
  - "modules/prototype/screens/**"
  - "src/app/**/*.tsx"
  - "src/app/**/*.css"
  - "src/components/**"
template: workspace@0.10
---

# Tên token — ĐMX + ZEN Kaiz

> Luật đủ + lý do: `plan/archive/plan-token-naming/00-de-xuat.md` §2 · §6 · §7 · §9. Bảng tên cũ → mới: `plan/archive/plan-token-naming/01-bang-doi.md` (repo dự án: xem ở template `~/Workspace setup/` — nâng từ < 0.11 thì `workspace-setup.mjs` đã tự chạy codemod).

## Mẫu tên: `<loại>-<vai trò>[_mức][_trạng thái]`
- ĐMX tên trần · ZEN thêm `zen-` đầu tên. Gạch ngang nối chữ trong 1 phần, gạch dưới `_` tách phần
- Vai trò: `layer-1…4` · `brand-primary` · `selected` · `disabled` · `inverse` · `error` · `heading` · `primary` / `secondary` / `tertiary` · `neutral` · `overlay-*` · vai trò sản phẩm ĐMX · tên component ZEN
- Mức: `_subtle` · `_strong` · `_ghost` · `_flat` · `_pale` · `_soft` · `_alt` · `_glass` — trạng thái (đúng thứ tự này): `_selected` · `_disabled` · `_focused` · `_in-range` · `_today` · `_visited` · `_hover` · `_pressed`
- Không có từ mới trong danh sách → HỎI user trước khi đặt tên

## Class ↔ biến
| Nhóm | ĐMX class · biến | ZEN class · biến |
|---|---|---|
| Nền | `bg-layer-2` · `--background-color-layer-2` | `zen-bg-layer-2` · `--zen-bg-color-layer-2` |
| Chữ + icon | `object-primary` · `--object-color-primary` | `zen-object-primary` · `--zen-object-color-primary` |
| Viền | `border-default` · `--border-color-default` | `zen-border-neutral_pale` · `--zen-border-color-neutral_pale` |
| Bo · bóng · chữ · ease | `rounded-control_md` · `--radius-control_md` | `rounded-zen-control_md` · `--radius-zen-control_md` (`shadow-zen-*` · `text-zen-*` · `ease-zen-*` · `animate-zen-*` · `font-zen-*` y hệt) |
| Thời gian | ease `ease-standard` · `--ease-standard` | `duration-(--transition-duration-zen-fast)` · `ease-zen-standard` |
| Primitive | `--dmx-blue-500` | `--zen-blue-500` · chart `--zen-chart-1…4` · `--zen-chart-alt_1…2` |

- Tiện ích chỉ đọc `--color-*` (ring khi không có bí danh · fill · stroke · from/via/to · caret · decoration · accent) → viết tắt **có kiểu**: `fill-(color:--object-color-primary)` · `caret-(color:--zen-object-color-brand-primary_subtle)`. Thiếu `color:` thì `shadow-(--x)` hiểu là bóng
- Vai trò `object-*` KHÔNG trùng tên tĩnh của Tailwind: `cover contain fill none scale-down top bottom left right center`
- Primitive không sinh class, component KHÔNG dùng — chỉ token semantic trỏ vào

## Cấm
- Trộn 2 bộ: code ĐMX (`ds-dmx/` · `modules/prototype/screens/` · `src/app/(ds-dmx)/` · `src/components/ds-docs/`) không có `zen-*` / `--zen-*`; code ZEN (`zen-kaiz/` · phần còn lại của `src/`) không có class / biến vai trò ĐMX
- Tên kiểu cũ: `bg-bg-*` · `text-content-*` · `text-text-*` · `border-border-*` · `--color-bg-*` · `--motion-*`…
- Ghép tên token bằng chuỗi (`` `--ease-${e}` ``) phải theo tên mới — máy kiểm soát cả tiền tố
- **Đè class ZEN bằng class có sẵn của Tailwind** (`shadow-none` · `rounded-none` · `bg-transparent`…): class `zen-*` / `*-zen-*` luôn xếp SAU nên thắng → thêm `!` (`rounded-none!`) hoặc tách nhánh để chỉ 1 class được gắn

## Kiểm
- `node modules/design-system/scripts/ds-tiers-check.mjs` (có phần tên token — `src/lib/store/token-naming.ts`): `ten-cu` · `khong-co` (token không tồn tại) · `tron-ds`
- Dòng cố ý nhắc tên khác vùng (bảng tên cũ, class chết chờ dọn) → ghi `token-naming: bỏ qua — <lý do>` trong chú thích cùng dòng
