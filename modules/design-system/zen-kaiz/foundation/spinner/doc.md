---
ten: Spinner
tang: foundation
vai_tro: Vòng xoay báo đang xử lý khi chưa biết bao lâu — nằm trong dòng chữ / nút hoặc phủ giữa 1 vùng, có nhãn trạng thái.
muc: nhap
slug: spinner
level: Atom
group: Components
order: 81
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: đang tải, vòng xoay, chờ, loading, spinner, busy, progress indicator
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Spinner: vòng xoay báo hệ thống đang xử lý, dùng khi chưa biết sẽ mất bao lâu."
aid_usage: Dùng layout inline cạnh chữ hoặc trong nút, layout region để phủ giữa vùng đang tải như panel hay bảng. Thêm label nói rõ đang làm gì. Biết trước hình dạng nội dung thì dùng Skeleton.
aid_use_when:
  - "Chờ kết quả tìm kiếm trả về trong danh sách gợi ý"
  - "Panel bên phải đang tải dữ liệu của mục vừa chọn"
  - "Đang lưu thay đổi sau khi bấm nút"
aid_dont:
  - text: "Tải trang có bố cục biết trước như danh sách thẻ"
    use: "skeleton"
  - text: "Tải file có phần trăm tiến độ cụ thể"
    use: "progress"
aid_keywords:
  - "đang tải"
  - "vòng xoay"
  - "chờ xử lý"
  - "loading"
  - "spinner"
aid_anatomy:
  - part: "Ring"
    desc: "Vòng tròn hở một góc, xoay đều; màu theo tone."
  - part: "Label"
    desc: "Nhãn trạng thái từ label; không có label thì vẫn có chữ ẩn Đang tải cho trình đọc màn hình."
---
## Import
```tsx
import { Spinner } from '@zen/foundation/spinner/Spinner';
```

## Anatomy
`Ring` (viền `currentColor`, hở cạnh phải) + `Label` (Body/Small). Region: xếp dọc giữa vùng, cao tối thiểu 8rem.

## Token naming
| Phần | Class / token |
|---|---|
| Xoay | `animate-zen-spin` (= `--animate-zen-spin` 800ms linear) |
| Tone | `zen-object-tertiary` · `zen-object-brand-primary_subtle` · `zen-object-oncolor` · `text-current` |
| Nhãn | `text-zen-body_sm zen-object-tertiary` |

## Animation
Xoay đều 800ms `linear`, không nảy. Trình duyệt bật giảm chuyển động → vẫn xoay (là tín hiệu trạng thái, không trang trí).

## Do / Don't
- **Do:** nhãn nói việc đang làm: "Đang tìm…", "Đang lưu…".
- **Do:** trong nút → dùng prop `loading` của `Button` (đã có vòng xoay), không lồng Spinner.
- **Don't:** dùng Spinner cho cả trang có bố cục biết trước → `Skeleton`.

## A11y
`role="status"` + `aria-live="polite"` — trình đọc màn hình báo khi xuất hiện.

## @Demo UI Demo
Bấm "Tải lại" — panel chuyển sang Spinner theo vùng rồi hiện nội dung.

## @Sizes Biến thể · Size × Tone
xs · sm · md · lg × neutral · accent · on-colors.

## @Layouts Biến thể · Inline / theo vùng
Inline cạnh chữ · region giữa khung.
