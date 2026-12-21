---
ten: Radial Chart
tang: recipe-ui
vai_tro: Biểu đồ vòng tiến độ — giá trị so với mức đầy (max): 1 vòng, nhiều vòng đồng tâm, nửa vòng (gauge).
muc: nhap
slug: radial-chart
level: Organism
group: Components
order: 105
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ vòng, tiến độ, gauge, đồng hồ đo, mục tiêu, radial chart, radial bar, progress ring
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Radial Chart: biểu đồ vòng thể hiện tiến độ của 1 đến 4 chỉ số so với mức đầy."
aid_usage: Truyền nameKey, valueKey, max là mức đầy (mặc định 100), mỗi hàng là 1 vòng từ ngoài vào trong. Dùng shape half cho đồng hồ đo nửa vòng. Chỉ 1 tiến độ nhỏ trong thẻ thì dùng progress của Metric Card.
aid_use_when:
  - "Tiến độ phase so với kế hoạch"
  - "Tiến độ từng module đặt cạnh nhau"
aid_dont:
  - text: "Một con số tiến độ nhỏ trong thẻ KPI"
    use: "metric-card"
  - text: "Cơ cấu của 1 tổng"
    use: "pie-chart"
aid_keywords:
  - "tiến độ"
  - "vòng tròn"
  - "mục tiêu"
  - "radial chart"
  - "gauge"
aid_anatomy:
  - part: "Track"
    desc: "Vòng nền nhạt thể hiện mức đầy."
  - part: "Bar"
    desc: "Cung giá trị trên vòng nền."
  - part: "Center"
    desc: "Số lớn và nhãn giữa, đổi theo vòng đang chọn."
---
## Import
```tsx
import { RadialChart } from '@zen/recipes/ui/radial-chart/RadialChart';
```

## Anatomy
`ChartContainer` › `div[tabindex=0]` › `svg` › mỗi vòng `path` nền `fill-(color:--zen-bg-color-neutral_pale)` + `path` giá trị · số giữa.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `nameKey` · `valueKey` · `max` | ≤ 4 vòng |
| `shape` | `full` · `half` |
| `centerValue` · `centerLabel` · `valueFormat` · `tooltipIndicator` | |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** cùng 1 `max` cho mọi vòng — vòng đồng tâm so cùng thang.
- **Don't:** dùng vòng cho số không có mức đầy.

## @Demo UI Demo
## @Multi Biến thể · Nhiều vòng
## @Half Biến thể · Nửa vòng
