---
ten: Radar Chart
tang: recipe-ui
vai_tro: Biểu đồ radar — so nhiều tiêu chí cùng thang đo (3–8 trục) cho 1–3 series, lưới đa giác / tròn.
muc: nhap
slug: radar-chart
level: Organism
group: Components
order: 106
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ radar, mạng nhện, tiêu chí, đánh giá, so sánh nhiều chiều, radar chart, spider chart
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Radar Chart: biểu đồ radar so 1 đến 3 đối tượng trên nhiều tiêu chí cùng thang đo."
aid_usage: Mỗi hàng data là 1 tiêu chí, xKey là tên tiêu chí, mỗi khoá config là 1 đối tượng được chấm. Đặt max là điểm tối đa của thang. Tiêu chí khác thang đo thì dùng Bar Chart.
aid_use_when:
  - "Đánh giá UX bản mới so bản cũ theo 6 tiêu chí"
  - "Chấm điểm 2 phương án thiết kế"
aid_dont:
  - text: "Các tiêu chí khác thang đo hoặc cần đọc số chính xác"
    use: "bar-chart"
aid_keywords:
  - "radar"
  - "đánh giá"
  - "tiêu chí"
  - "radar chart"
  - "spider chart"
aid_anatomy:
  - part: "Grid"
    desc: "Lưới đa giác hoặc vòng tròn 4 mức."
  - part: "Axis"
    desc: "Tia từ tâm tới từng tiêu chí, tia đang chọn đậm hơn."
  - part: "Area"
    desc: "Đa giác mỗi series, series đầu đậm hơn."
  - part: "Label"
    desc: "Tên tiêu chí quanh lưới."
---
## Import
```tsx
import { RadarChart } from '@zen/recipes/ui/radar-chart/RadarChart';
```

## Anatomy
`ChartContainer` › `div[tabindex=0]` › `svg` › lưới · tia · `polygon` mỗi series · nhãn tiêu chí.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `xKey` · `series` · `max` | `max` mặc định = mốc tròn trên giá trị lớn nhất |
| `grid` | `polygon` · `circle` · `none` |
| `dots` · `valueFormat` · `xFormat` · `tooltipIndicator` | |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** 3–8 tiêu chí, ≤ 3 series.
- **Don't:** dùng radar khi thứ tự trục không có nghĩa và người xem cần so từng số — Bar Chart rõ hơn.

## @Demo UI Demo
## @CircleGrid Biến thể · Lưới tròn + chấm
