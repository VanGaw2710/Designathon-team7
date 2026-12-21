---
ten: Dashboard Template
tang: template
vai_tro: Bảng tổng quan dự án — header, mô tả và bộ lọc, hàng chỉ số tự lấp cột, vùng biểu đồ và bảng, cột phải tuỳ chọn (khung hẹp xuống dưới).
muc: nhap
slug: dashboard-template
level: Template
group: Components
order: 127
figma: Không có trong file FREE — dựng từ Recipe Structure ZEN (plan-zen Z7)
status: DỰNG
keywords: dashboard, tổng quan, bảng chỉ số, báo cáo, kpi, overview, project dashboard
nguon: plan-zen Z7 (2026-12-14)
aid_type: main
aid_summary: "Dashboard Template: trang tổng quan có hàng chỉ số, biểu đồ và cột phụ."
aid_usage: Mỗi phần tử metrics là một MetricCard. Biểu đồ và bảng đặt trong children, thường Grid các Card. Bộ lọc kỳ đặt ở filters, hoạt động gần đây ở aside.
aid_use_when:
  - "Tổng quan tiến độ dự án"
  - "Trang báo cáo có chỉ số và biểu đồ"
aid_dont:
  - text: "Một biểu đồ đơn lẻ"
    use: "line-chart"
  - text: "Danh sách mục kèm chi tiết"
    use: "list-detail-template"
aid_keywords:
  - "dashboard"
  - "tổng quan"
  - "bảng chỉ số"
  - "báo cáo"
aid_anatomy:
  - part: "Header"
    desc: "Tiêu đề, breadcrumb, hành động."
  - part: "Toolbar"
    desc: "Mô tả kỳ + bộ lọc."
  - part: "Metrics"
    desc: "Grid tự lấp cột tối thiểu 14rem."
  - part: "Main"
    desc: "Biểu đồ, bảng."
  - part: "Aside"
    desc: "Cột phải 20rem khi khung ≥ 64rem."
---
## Import
```tsx
import { DashboardTemplate } from '@zen/templates/dashboard-template/DashboardTemplate';
```

## Anatomy
`Header` → `Body` cuộn (`Toolbar` · `Metrics` · [`Main` · `Aside`]).

## Token naming
| Phần | Class |
|---|---|
| Nền | `zen-bg-layer-1` |
| Mô tả | `text-zen-body_md zen-object-tertiary` |

## Do / Don't
- **Do:** Màu biểu đồ theo luật chart 1 màu (chart-1 nhấn).
- **Do:** Tối đa 4–6 chỉ số trên hàng đầu.
- **Don't:** Tô mỗi MetricCard một tone — tone chỉ cho chỉ số cần chú ý.
- **Don't:** dùng Recipe Structure thẳng lên Screen — Screen dùng qua Template (luật tầng).

## @Demo UI Demo
Tổng quan dự án: bộ lọc kỳ, 4 chỉ số, biểu đồ đường + cột, hoạt động gần đây.
