---
ten: Area Chart
tang: recipe-ui
vai_tro: Biểu đồ vùng — độ lớn theo thời gian khi diện tích có nghĩa: 1 vùng, chồng (stacked), tỉ trọng 100% (expand).
muc: nhap
slug: area-chart
level: Organism
group: Components
order: 103
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ vùng, diện tích, chồng vùng, tỉ trọng, area chart, stacked area, percent area
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Area Chart: biểu đồ vùng thể hiện độ lớn hoặc tỉ trọng theo thời gian."
aid_usage: Dùng khi phần diện tích có nghĩa, như tổng hoặc thành phần của tổng. Bật stacked để chồng các thành phần, expand để xem tỉ trọng 100%. So sánh vài đường xu hướng độc lập thì dùng Line Chart.
aid_use_when:
  - "Ghi chú QC theo trạng thái cộng thành tổng mỗi tuần"
  - "Tỉ trọng loại việc theo tháng"
aid_dont:
  - text: "So vài chỉ số độc lập theo thời gian"
    use: "line-chart"
  - text: "So sánh số giữa các danh mục"
    use: "bar-chart"
aid_keywords:
  - "biểu đồ vùng"
  - "tỉ trọng"
  - "chồng"
  - "area chart"
  - "stacked area"
aid_anatomy:
  - part: "Area"
    desc: "Vùng tô gradient từ đường xuống đáy hoặc lớp dưới."
  - part: "Line"
    desc: "Đường viền trên của mỗi vùng."
  - part: "Dot"
    desc: "Chấm tại kỳ đang chọn."
---
## Import
```tsx
import { AreaChart } from '@zen/recipes/ui/area-chart/AreaChart';
```

## Anatomy
`ChartContainer` › `CartesianFrame` (scale point) › mỗi lớp `g.text-chart-n` › `linearGradient` · `path` vùng · `path` đường.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `xKey` · `series` · `curve` | |
| `stacked` · `expand` | expand bật luôn chồng, trục 0–100%, tooltip ghi số + % |
| `grid` · `valueFormat` · `tickFormat` · `xFormat` · `tooltipIndicator` | |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** đặt thành phần lớn / quan trọng làm series đầu — nằm đáy, màu nhấn.
- **Don't:** chồng series không cộng được thành tổng có nghĩa.

## @Demo UI Demo
## @Stacked Biến thể · Chồng
## @Expand Biến thể · Tỉ trọng 100%
