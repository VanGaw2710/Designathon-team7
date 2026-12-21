---
ten: Metric Card
tang: recipe-ui
vai_tro: Thẻ chỉ số cho app và dashboard — số lớn, đơn vị, delta tăng/giảm có ý nghĩa tốt/xấu, đường xu hướng hoặc vòng tiến độ.
muc: chot
slug: metric-card
level: Molecule
group: Components
order: 73
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: thẻ chỉ số, số liệu, kpi, thống kê, tăng giảm so với kỳ trước, xu hướng, vòng tiến độ, dashboard, metric card, stat card, sparkline
nguon: ZEN-KAIZ-DS@f2eced4 molecules/MetricCard · content/components/metric-card.md
aid_type: main
aid_summary: Metric Card: thẻ làm nổi bật một chỉ số, để đọc nhanh giá trị và đối chiếu với kỳ trước hoặc mục tiêu.
aid_usage: Đặt tên chỉ số ở label, truyền số liệu qua value và thêm đơn vị qua unit khi cần. Dùng caption để ghi nguồn hoặc kỳ so sánh, đặt positiveIsGood trong delta thành false nếu chỉ số giảm là tín hiệu tốt. Dùng biểu đồ cột cho số liệu theo kỳ và biểu đồ đường cho xu hướng liên tục.
aid_use_when:
  - "Hiện sản lượng điện mặt trời và mức tăng so với kỳ trước"
  - "Theo dõi lượng nước tiêu thụ qua các kỳ"
  - "Hiện số hộ đã tham gia so với mục tiêu"
aid_dont:
  - text: "Giới thiệu một sản phẩm bằng ảnh, mô tả và nút mua"
    use: "card"
  - text: "Chỉ cần báo tác vụ tải ảnh đã chạy được bao nhiêu"
    use: "progress"
aid_keywords:
  - "chỉ số"
  - "số liệu"
  - "thẻ chỉ số"
  - "ô thống kê"
  - "xu hướng"
  - "KPI"
  - "metric card"
  - "sparkline"
  - "dashboard metric"
aid_anatomy:
  - part: "Icon"
    desc: "Biểu tượng tuỳ chọn lấy từ icon, đặt trong vòng tròn có màu theo tone."
  - part: "Label"
    desc: "Tên chỉ số lấy từ label và rút gọn khi thiếu chỗ."
  - part: "Value"
    desc: "Số liệu chính lấy từ value, có thể kèm đơn vị qua unit."
  - part: "Delta"
    desc: "Mức thay đổi lấy từ delta, có dấu hiệu chiều tăng giảm và màu theo ý nghĩa tốt, xấu hoặc đi ngang."
  - part: "Sparkline"
    desc: "Biểu đồ nhỏ lấy dữ liệu từ sparkline. Prop chart chọn cách vẽ đường hoặc cột."
  - part: "Ring"
    desc: "Vòng tiến độ lấy giá trị từ progress, xuất hiện khi không truyền sparkline."
  - part: "Caption"
    desc: "Ghi chú lấy từ caption, dùng để hiện nguồn, kỳ so sánh hoặc mục tiêu."
---
## Import
```tsx
import { MetricCard } from '@zen/recipes/ui/metric-card/MetricCard';
```

## Props API
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `label` | `string` | — | Tên chỉ số, 1 dòng |
| `value` · `unit` | `string \| number` · `string` | — | Viết số theo chuẩn VN: `1.250`, `2,6tr` |
| `delta` | `{ value; trend: 'up'\|'down'\|'flat'; positiveIsGood? }` | — | `positiveIsGood=false` cho chỉ số càng thấp càng tốt |
| `sparkline` | `number[]` | — | 5–12 điểm |
| `chart` | `'line' \| 'bar'` | `'line'` | `line` = đường + vùng nhạt · `bar` = cột, cột cuối đậm (kỳ hiện tại) |
| `progress` | `number` 0–100 | — | Vòng tiến độ (khi không có sparkline) |
| `icon` | `IconGlyph` | — | Trong chip tròn theo `tone` |
| `tone` | `'neutral' \| 'accent' \| 'positive' \| 'warning' \| 'negative' \| 'info'` | `'neutral'` | Màu icon + đường |
| `caption` | `string` | — | Nguồn / kỳ so sánh |
| `selected` · `onClick` | | | Có `onClick` → thẻ bấm được (lọc dashboard) |
| `dataId` | `string` | `'metric-card'` | `-label` `-value` `-delta` |

## Token naming
| Phần | Class |
|---|---|
| Khung | `Card theme="border" spacing="sm"` |
| Số | `text-zen-heading_3 font-zen-bold tabular-nums` |
| Delta tốt / xấu / phẳng | `zen-bg-success_subtle` · `zen-bg-error_subtle` · `zen-bg-neutral_subtle` |
| Đường / vòng | `text-content-{tone}-light` (stroke = currentColor) |

## Animation
- Số đổi → `animate-zen-pop` (key = value).
- Line lộ dần trái → phải bằng `zen-reveal-x` 600ms (clip-path); vùng dưới đường nhạt 10% `animate-zen-fade-in`.
- Bar mọc từ đáy `zen-grow-y` (smooth) lệch nhịp 40ms/cột; cột trước 30%, cột cuối 100%.
- Vòng tiến độ chạy `--transition-duration-zen-slower` `ease-zen-smooth`.
- Bấm được: Card nâng `-4px` + shadow Level-2, nhấn co.

## Do / Don't
- **Do:** số theo kỳ (tháng, tuần) → `chart="bar"`; xu hướng liên tục → `line`.
- **Do:** màu delta theo **ý nghĩa** (giảm rác thải = tốt = xanh), không theo chiều mũi tên.
- **Do:** báo cáo có số liệu → ghi nguồn ở `caption`; số demo ghi **DỰNG**.
- **Don't:** quá 4 thẻ một hàng trên desktop, quá 2 trên mobile 390.

## @Demo UI Demo
Hàng chỉ số tác động — bấm thẻ để chọn, số cập nhật pop.

## @Visuals Biến thể · Line / Bar / Ring
3 kiểu hiển thị phụ và delta tốt / xấu / phẳng.
