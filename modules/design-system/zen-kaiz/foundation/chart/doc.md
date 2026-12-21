---
ten: Chart
tang: foundation
vai_tro: Khung biểu đồ SVG dùng chung — ChartContainer (đo khung, config series, legend, trạng thái, bảng dữ liệu thay thế, aria-live), CartesianFrame (lưới, trục, chọn điểm bằng chuột / chạm / phím), tooltip, định dạng số vi-VN.
muc: nhap
slug: chart
level: Organism
group: Components
order: 100
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ, khung biểu đồ, chú giải, tooltip biểu đồ, bảng dữ liệu, trục, lưới, chart, chart container, legend, axis
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Chart: khung chung của biểu đồ ZEN — cấu hình series, legend, tooltip, trạng thái và bảng dữ liệu thay thế."
aid_usage: Dạng có sẵn (Line, Bar, Area, Pie, Radial, Radar) thì dùng thẳng Recipe tương ứng. Chỉ ghép ChartContainer với CartesianFrame khi cần dạng chưa có, vẽ mark trong marks và đọc màu qua chartColor. Luôn truyền title, và description khi biểu đồ có kết luận cần nói.
aid_use_when:
  - "Dựng dạng biểu đồ mới chưa có trong ZEN"
  - "Ghép tooltip hoặc legend theo kiểu riêng cho 1 dashboard"
  - "Tra màu series và định dạng số chung của biểu đồ"
aid_dont:
  - text: "Vẽ xu hướng theo tuần hoặc tháng"
    use: "line-chart"
  - text: "So sánh số giữa các danh mục"
    use: "bar-chart"
  - text: "Chỉ hiện 1 con số KPI kèm đường xu hướng nhỏ"
    use: "metric-card"
aid_keywords:
  - "biểu đồ"
  - "khung biểu đồ"
  - "chú giải"
  - "bảng dữ liệu"
  - "chart"
  - "legend"
  - "tooltip"
aid_anatomy:
  - part: "Figure"
    desc: "Khung ngoài có aria-label là title, mô tả ẩn cho trình đọc màn hình."
  - part: "Plot"
    desc: "Vùng vẽ đo bằng ResizeObserver, chiều cao theo size sm / md / lg."
  - part: "Legend"
    desc: "Chấm màu và nhãn series, bấm để ẩn hoặc hiện series."
  - part: "Table Toggle"
    desc: "Nút mở bảng dữ liệu cho người xem cần số chính xác."
  - part: "Live Region"
    desc: "Vùng aria-live đọc điểm đang chọn khi dùng phím."
---
## Import
```tsx
import { ChartContainer, CartesianFrame, ChartLegend, ChartTooltip, ChartTooltipContent, chartColor, type ChartConfig } from '@zen/foundation/chart/Chart';
```

## Anatomy
`figure[data-ds=Chart][aria-label]` › mô tả `sr-only` · legend (top) · plot `div.h-40|64|80` (đo kích thước) › `children({ width, height })` · hàng legend + nút **Bảng dữ liệu** · bảng (`sr-only` khi đóng) · `aria-live`.
`CartesianFrame` = `div[tabindex=0][role=group]` › `svg` (lưới · vệt chọn · mark · nhãn danh mục) + `ChartTooltip`.

## Props
| Component | Prop | Ghi chú |
|---|---|---|
| `ChartContainer` | `config` · `title` (bắt buộc) · `description` · `size` sm/md/lg · `state` ready/loading/empty/error · `emptyText` · `errorText` · `onRetry` · `table` · `tableToggle` · `defaultTableOpen` · `legend` true/'top'/false · `legendKeys` · `legendToggle` | Legend tự bật khi ≥ 2 khoá |
| `ChartConfig` | `{ [khoá]: { label, color?, icon? } }` | `color` mặc định theo thứ tự khoá chart-1 → chart-4 |
| `CartesianFrame` | `data` · `xKey` · `keys` · `domain` · `scale` band/point · `horizontal` · `grid` · `valueFormat` · `tickFormat` · `xFormat` · `tooltipIndicator` · `tooltipValue` · `marks(scale)` | `scale.cat(i)` · `band` · `val(v)` · `zero` · `plot` · `active` |
| `ChartTooltipContent` | `title` · `items[{ key, label, value, color }]` · `indicator` dot/line/none | |
| Hàm | `formatChartNumber` · `formatChartCompact` (k · tr · tỷ) · `formatChartPercent` · `niceTicks` · `curvePath` · `buildChartTable` | Số vi-VN, tối đa 2 số lẻ |

## Màu
- **1 màu chính** Brand: series đầu `chart-1` (nhấn), series sau `chart-2…4` nhạt dần. Không tô cầu vồng
- Màu kề `chart-alt-1` (Plum) → `chart-alt-2` (Crimson) **chỉ khi** series mang nghĩa khác hẳn (vd lỗi chặn) — khai `color` trong config
- Dark mode: `chart-2…4` tối dần về nền (mờ = gần nền), `chart-1` giữ nguyên

## Tương tác & a11y
- Rê / chạm: chọn danh mục gần nhất, tooltip + vệt chọn. Bàn phím: Tab vào biểu đồ → ← → (↑ ↓) · Home · End · Esc; điểm đang chọn đọc qua `aria-live`
- Luôn có bảng dữ liệu thay thế (ẩn cho trình đọc màn hình, nút **Bảng dữ liệu** mở cho người xem)
- Legend là nút `aria-pressed`; không cho ẩn series cuối cùng

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** đặt chiều cao bằng `size`, không ép `className="h-*"` lên figure.
- **Do:** đặt series quan trọng nhất làm khoá đầu config — nó nhận `chart-1`.
- **Don't:** gọi thẳng `--color-util-*` cho series — dùng `chart-*` hoặc thêm khoá `color` trong config.
- **Don't:** dựng biểu đồ bằng thư viện ngoài (Recharts…) — plan-zen Z-D.

## @Demo UI Demo
Tự ghép ChartContainer + CartesianFrame + mark tự vẽ (lollipop) — cách dựng dạng chưa có sẵn.

## @Tooltips Tooltip · chỉ dấu
dot · line · none.

## @LegendTable Legend trên · bảng dữ liệu
`legend="top"` + `defaultTableOpen`.

## @Colors Màu chart
chart-1 → chart-4 nhạt dần, chart-alt-1 · chart-alt-2 là màu kề.

## @Dashboard Dashboard mẫu
MetricCard + Line + Donut + Bar ngang + Area + Radial ghép trong Card — xem ở khổ ≥ 960px.
