---
ten: Pie Chart
tang: recipe-ui
vai_tro: Biểu đồ tròn / donut — cơ cấu của 1 tổng (≤ 5 phần), nhãn %, số giữa donut đổi theo phần đang chọn.
muc: nhap
slug: pie-chart
level: Organism
group: Components
order: 104
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ tròn, donut, cơ cấu, tỉ lệ phần trăm, phần, pie chart, donut chart, composition
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Pie Chart: biểu đồ tròn hoặc donut thể hiện cơ cấu của 1 tổng."
aid_usage: Truyền nameKey là khoá phần, valueKey là khoá số, config theo tên phần, phần lớn nhất đứng đầu. Đặt innerRadius khoảng 0,6 để thành donut có số giữa. Quá 5 phần thì gộp phần nhỏ thành Khác trước khi truyền.
aid_use_when:
  - "Tài liệu dự án theo loại"
  - "Ghi chú QC theo mức độ"
aid_dont:
  - text: "So sánh nhiều danh mục hoặc cần đọc chênh lệch nhỏ"
    use: "bar-chart"
  - text: "Tiến độ so với mục tiêu"
    use: "radial-chart"
aid_keywords:
  - "biểu đồ tròn"
  - "donut"
  - "cơ cấu"
  - "pie chart"
  - "composition"
aid_anatomy:
  - part: "Slice"
    desc: "Lát mỗi phần, viền tách bằng màu nền, phần đang chọn nở ra."
  - part: "Center"
    desc: "Số lớn và nhãn giữa donut, đổi theo phần đang chọn."
  - part: "Label"
    desc: "Nhãn phần trăm trên lát đủ lớn."
---
## Import
```tsx
import { PieChart } from '@zen/recipes/ui/pie-chart/PieChart';
```

## Anatomy
`ChartContainer` › `div[tabindex=0]` › `svg` › `path` mỗi lát · `text` % · số giữa.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `nameKey` · `valueKey` | config theo giá trị `nameKey` |
| `innerRadius` | 0 = pie · ~0,6 = donut |
| `centerValue` · `centerLabel` · `labels` | `centerValue` mặc định = tổng |
| `valueFormat` · `tooltipIndicator` | pie đặc hiện tooltip; donut đọc ở giữa |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** ≤ 5 phần, phần lớn nhất `chart-1`.
- **Do:** màu kề `chart-alt-1` chỉ cho phần mang nghĩa khác hẳn (vd "Chặn").
- **Don't:** dùng 2 biểu đồ tròn cạnh nhau để so sánh — dùng Bar Chart.

## @Demo UI Demo
Pie + nhãn %.

## @Donut Biến thể · Donut
## @AltColor Màu kề · nghĩa khác hẳn
