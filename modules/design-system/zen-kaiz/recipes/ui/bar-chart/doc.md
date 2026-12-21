---
ten: Bar Chart
tang: recipe-ui
vai_tro: Biểu đồ cột — so sánh giá trị giữa danh mục: cột đứng / thanh ngang, nhóm, chồng, nhãn, nhấn 1 cột, giá trị âm.
muc: nhap
slug: bar-chart
level: Organism
group: Components
order: 102
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ cột, cột, thanh ngang, so sánh, chồng cột, bar chart, column chart, stacked bar, horizontal bar
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Bar Chart: biểu đồ cột so sánh giá trị giữa các danh mục hoặc kỳ."
aid_usage: Cột đứng cho kỳ như tháng, thanh ngang khi nhãn danh mục dài hoặc nhiều danh mục. Nhiều series cạnh nhau để so sánh, stacked khi cần xem cả tổng. Dùng highlight để nhấn 1 cột thay vì tô nhiều màu.
aid_use_when:
  - "Số việc theo trạng thái hoặc theo người phụ trách"
  - "Màn dựng mỗi tháng, nhấn tháng hiện tại"
  - "Chênh lệch so với kế hoạch có tuần âm"
aid_dont:
  - text: "Xu hướng liên tục nhiều kỳ"
    use: "line-chart"
  - text: "Cơ cấu của 1 tổng, ít phần"
    use: "pie-chart"
aid_keywords:
  - "biểu đồ cột"
  - "thanh ngang"
  - "so sánh"
  - "bar chart"
  - "stacked"
aid_anatomy:
  - part: "Bar"
    desc: "Cột mỗi series, góc bo nhỏ, mọc từ đường 0."
  - part: "Band"
    desc: "Dải nền mờ của danh mục đang chọn."
  - part: "Label"
    desc: "Nhãn giá trị ở đầu cột khi labels."
  - part: "Zero Line"
    desc: "Đường 0 đậm khi có giá trị âm."
---
## Import
```tsx
import { BarChart } from '@zen/recipes/ui/bar-chart/BarChart';
```

## Anatomy
`ChartContainer` › `CartesianFrame` (scale band) › `g.text-chart-n` › `rect` (mọc zen-grow-y / zen-grow) · `text` nhãn.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `xKey` · `series` | |
| `orientation` | `vertical` (mặc định) · `horizontal` |
| `stacked` · `labels` · `highlight` (chỉ số danh mục) · `grid` | stacked: âm chồng xuống dưới 0 |
| `valueFormat` · `tickFormat` · `xFormat` · `tooltipIndicator` | |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** trục giá trị luôn bắt đầu từ 0 (đã cố định) — chiều dài cột phải trung thực.
- **Do:** nhấn bằng `highlight`, không đổi màu từng cột.
- **Don't:** dùng cột cho > 12 danh mục đứng — chuyển `horizontal`.

## @Demo UI Demo
1 series, nhấn tháng gần nhất, nhãn giá trị.

## @Grouped Biến thể · Nhóm
2 series cạnh nhau, legend bấm ẩn / hiện.

## @Stacked Biến thể · Chồng
## @Horizontal Biến thể · Thanh ngang
## @Negative Biên · Giá trị âm
