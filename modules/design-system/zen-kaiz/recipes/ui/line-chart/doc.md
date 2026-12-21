---
ten: Line Chart
tang: recipe-ui
vai_tro: Biểu đồ đường — xu hướng theo thời gian / thứ tự, 1–4 series, monotone · linear · step, null đứt đoạn, giá trị âm.
muc: nhap
slug: line-chart
level: Organism
group: Components
order: 101
figma: Không có trong file FREE — dựng SVG theo token (plan-zen Z5)
status: DỰNG
keywords: biểu đồ đường, xu hướng, theo tuần, theo tháng, đường cong, line chart, trend, time series
nguon: "plan-zen Z5 (2026-12-14) — research-zen-gap §3 chart shadcn, tự dựng SVG (Z-D)"
aid_type: main
aid_summary: "Line Chart: biểu đồ đường thể hiện xu hướng của 1 đến 4 chỉ số theo thời gian."
aid_usage: Truyền data, xKey là khoá kỳ và config cho từng series, series quan trọng nhất đặt đầu. Bật dots hoặc labels khi ít điểm và cần đọc số chính xác. Giá trị thiếu để null, đường sẽ đứt đoạn thay vì nối sai.
aid_use_when:
  - "Việc hoàn thành theo tuần so với kế hoạch"
  - "Số ghi chú QC mở theo ngày"
  - "Chênh lệch thu chi theo tháng có tháng âm"
aid_dont:
  - text: "So sánh số giữa các danh mục không có thứ tự thời gian"
    use: "bar-chart"
  - text: "Nhấn mạnh tổng hoặc tỉ trọng theo thời gian"
    use: "area-chart"
  - text: "Chỉ cần đường xu hướng nhỏ cạnh 1 con số"
    use: "metric-card"
aid_keywords:
  - "biểu đồ đường"
  - "xu hướng"
  - "theo thời gian"
  - "line chart"
  - "trend"
aid_anatomy:
  - part: "Line"
    desc: "Đường mỗi series, series đầu nét đậm hơn."
  - part: "Dot"
    desc: "Chấm điểm khi dots, điểm đơn lẻ hoặc điểm đang chọn."
  - part: "Crosshair"
    desc: "Đường dọc gạch đứt tại kỳ đang chọn."
  - part: "Tooltip"
    desc: "Giá trị mọi series tại kỳ đang chọn."
---
## Import
```tsx
import { LineChart } from '@zen/recipes/ui/line-chart/LineChart';
```

## Anatomy
`ChartContainer` › `CartesianFrame` (scale point) › mỗi series `g.text-chart-n` › `path` (từng đoạn không null) · `circle` · `text` nhãn.

## Props
Chung mọi biểu đồ (từ `ChartContainer`): `config` · `title` (bắt buộc) · `description` · `size` · `state` · `emptyText` · `errorText` · `onRetry` · `tableToggle` · `defaultTableOpen` · `legend` · `legendToggle` · `dataId`.

| Prop | Ghi chú |
|---|---|
| `data` · `xKey` · `series` | `series` mặc định = mọi khoá config |
| `curve` | `monotone` (mặc định) · `linear` · `step` |
| `dots` · `labels` · `grid` | |
| `valueFormat` · `tickFormat` · `xFormat` · `tooltipIndicator` | trục mặc định rút gọn k · tr · tỷ |

## Token naming
| Phần | Class |
|---|---|
| Màu series | `text-(color:--zen-chart-1)…4` (Brand đậm → nhạt) · `text-(color:--zen-chart-alt_1)/2` (màu kề) + `fill-current` / `stroke-current` |
| Lưới · trục | `stroke-(color:--zen-chart-grid)` · `stroke-(color:--zen-chart-axis)` (đường 0) · `fill-(color:--zen-chart-axis)` nhãn `text-zen-body_sm` |
| Tooltip | `zen-bg-layer-2 zen-border-neutral_pale shadow-zen-popover rounded-zen-md` |
| Viền tách mark | `stroke-(color:--zen-bg-color-layer-2)` |

## Do / Don't
- **Do:** ≤ 4 series; nhiều hơn → tách biểu đồ hoặc chọn series bằng legend.
- **Do:** để null cho kỳ thiếu số — KHÔNG điền 0.
- **Don't:** dùng `monotone` khi giá trị đổi bậc thang (giá, trạng thái) — dùng `step`.

## @Demo UI Demo
Hoàn thành (chart-1) so Kế hoạch (chart-2).

## @Curves Biến thể · Đường cong
monotone · linear · step.

## @DotsLabels Biến thể · Chấm + nhãn
## @EdgeCases Biên · null · âm · rút gọn
Tháng 4 thiếu số → đứt đoạn; tháng 3 âm; trục "tr". Bảng dữ liệu mở sẵn.

## @States Trạng thái
Đang tải · rỗng · lỗi + Thử lại.
