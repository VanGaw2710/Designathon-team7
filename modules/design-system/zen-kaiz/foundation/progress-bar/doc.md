---
ten: Progress
tang: foundation
vai_tro: Thanh tiến độ ngang — theme Status (đổi màu theo mức), Accent, Neutral; có indeterminate.
muc: chot
slug: progress
level: Atom
group: Components
order: 32
figma: Progress › Progress-Bar
keywords: thanh tiến độ, phần trăm hoàn thành, đang tải, tiến trình tải lên, progress bar, loading bar, percent
nguon: ZEN-KAIZ-DS@f2eced4 atoms/ProgressBar · content/components/progress.md
aid_type: main
aid_summary: Progress: thanh ngang có phần màu thay đổi theo giá trị, để báo mức hoàn thành của tác vụ hoặc mức hiện tại của một chỉ số.
aid_usage: Truyền phần trăm qua value và dùng aria-label để mô tả việc đang chạy. Chọn theme status khi màu cần phản ánh mức tốt hay xấu. Bật indeterminate khi tác vụ đang chạy mà chưa biết phần trăm.
aid_use_when:
  - "Báo phần trăm ảnh sản phẩm đã tải"
  - "Báo hệ thống đang xử lý khi chưa đo được tiến độ"
  - "Hiện mức đầy hiện tại của kho"
aid_dont:
  - text: "Cho người dùng biết bước hiện tại trong quy trình thanh toán có tên từng bước"
    use: "stepper"
  - text: "Giữ chỗ cho ảnh và chữ của thẻ sản phẩm đang chờ dữ liệu"
    use: "skeleton"
aid_keywords:
  - "thanh tiến độ"
  - "thanh tải"
  - "thanh phần trăm"
  - "đang tải"
  - "mức hoàn thành"
  - "progress bar"
  - "loading bar"
  - "indeterminate"
aid_not_props:
  - "None"
  - "Low"
  - "Medium"
  - "Good"
  - "Done"
aid_anatomy:
  - part: "Track"
    desc: "Thanh nền biểu thị toàn dải, dùng class zen-bg-neutral_subtle."
  - part: "Fill"
    desc: "Phần màu lấp theo value hoặc trượt lặp khi indeterminate được bật."
  - part: "Label"
    desc: "Chữ bên phải mặc định hiện phần trăm. Truyền label để đổi nội dung hoặc dùng giá trị null để ẩn."
---
## Import
```tsx
import { ProgressBar } from '@zen/foundation/progress-bar/ProgressBar';
```

## Token naming
| Phần | Token Figma | Class |
|---|---|---|
| Track | `Color/Background/Neutral/Subtle/Default` · cao 8 · bo full | `h-2 rounded-zen-pill zen-bg-neutral_subtle` |
| Status Low | `Color/Background/Negative/Solid/Default` | `zen-bg-error` |
| Status Medium | `Color/Background/Warning/Solid/Default` | `zen-bg-warning` |
| Status Good / Done | `Color/Background/Positive/Solid/Default` | `zen-bg-success` |
| Accent | `Color/Background/Active/Accent/Solid` | `zen-bg-selected_strong` |
| Neutral | `Color/Background/Active/Neutral/Solid` | `zen-bg-selected-neutral_strong` |
| Label | Body/Base Regular, `Content/Neutral/Strongest` | `text-zen-body_md` |

## Mức Status (theo Figma)
None 0% · Low 20% (đỏ) · Medium 40% (vàng) · Good 80% · Done 100% (xanh). Ngưỡng code: `< 34` đỏ · `< 67` vàng · còn lại xanh.

## Animation
- Fill **và con số %** chạy liền mạch từ giá trị cũ → mới bằng tween `requestAnimationFrame` (ease-out, 0 → 100% ≈ 900ms), số đếm 0, 1, 2… không nhảy nấc. Giá trị đổi liên tục (đang tải) → bám theo mượt, không khựng.
- KHÔNG dùng CSS transition + spring cho `width`: mỗi lần đổi giá trị lại tăng tốc – nảy – dừng, nhìn giật từng nấc.
- Theme Status: màu nền chuyển mượt khi vượt ngưỡng.
- Indeterminate: dải 40% trượt lặp `animate-zen-indeterminate`.

## Do / Don't
- **Do:** Status cho chỉ số tốt/xấu (pin, độ đầy kho, điểm hồ sơ); Accent/Neutral cho tiến trình thao tác.
- **Don't:** dùng cho bước nhiều giai đoạn có tên — dùng Stepper.

## A11y
`role="progressbar"` + `aria-valuenow`; truyền `aria-label` mô tả việc đang chạy.

## @Demo UI Demo
Bấm "Bắt đầu" — thanh chạy và đổi màu đỏ → vàng → xanh.

## @Status Biến thể · Status
None / Low / Medium / Good / Done.

## @Themes Biến thể · Theme
Accent · Neutral · Indeterminate.
