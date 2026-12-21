---
ten: Drawer
tang: foundation
vai_tro: Panel trượt từ cạnh trái / phải — modal (nền mờ, giữ focus) để sửa nhanh hoặc docked (nằm cạnh nội dung) làm inspector; màn hẹp tự đổi thành BottomSheet.
muc: nhap
slug: drawer
level: Organism
group: Components
order: 86
figma: Không có trong file FREE (PRO Side Panel) — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: ngăn kéo, panel bên, panel trượt, inspector, bảng chi tiết, drawer, side panel, sheet, slide over
nguon: plan-zen Z4 lô 2 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Drawer: panel trượt từ cạnh màn hình, để xem chi tiết hoặc sửa nhanh một mục mà không rời trang."
aid_usage: Dùng mode docked cho inspector cần mở song song với nội dung, mode modal cho form sửa nhanh có nút Lưu ở footer. Trên màn hẹp Drawer tự đổi thành BottomSheet, không cần xử lý riêng. Đặt contained khi Drawer phải nằm trong một khung cha thay vì phủ cả màn hình.
aid_use_when:
  - "Inspector hiện thuộc tính của màn đang chọn trong Flow viewer"
  - "Sửa nhanh tên và trạng thái một mục mà vẫn thấy danh sách phía sau"
  - "Bộ lọc nâng cao nhiều trường mở từ nút Lọc"
aid_dont:
  - text: "Xác nhận một hành động quan trọng hoặc không thể hoàn tác"
    use: "modal"
  - text: "Vài lựa chọn nhỏ neo ngay cạnh nút"
    use: "popover"
  - text: "Danh sách hành động trên mobile"
    use: "bottom-sheet"
aid_keywords:
  - "panel bên"
  - "ngăn kéo"
  - "bảng chi tiết"
  - "drawer"
  - "side panel"
  - "inspector"
aid_anatomy:
  - part: "Backdrop"
    desc: "Nền mờ phía sau, chỉ có ở mode modal; bấm vào để đóng."
  - part: "Panel"
    desc: "Khung nền Container sát cạnh trái hoặc phải, rộng theo size."
  - part: "Header"
    desc: "Tiêu đề, mô tả và nút Đóng."
  - part: "Body"
    desc: "Nội dung từ children, tự cuộn khi dài."
  - part: "Footer"
    desc: "Hàng nút dính đáy, lấy từ footer."
---
## Import
```tsx
import { Drawer, DrawerPanel } from '@zen/foundation/drawer/Drawer';
```

## Anatomy
`Backdrop` (modal) → `Panel` [`Header` (title · description · Đóng) · `Body` (cuộn) · `Footer` (dính đáy)].

## Modal hay docked
| | `mode="modal"` (mặc định) | `mode="docked"` |
|---|---|---|
| Nền mờ | có — bấm nền đóng | không |
| Trang phía sau | không thao tác được, focus giữ trong panel | vẫn bấm được |
| Vị trí | phủ lên (`fixed`, hoặc `absolute` khi `contained`) | nằm trong bố cục flex của cha, chiếm bề rộng |
| Dùng cho | sửa nhanh, form, bộ lọc nhiều trường | inspector, chi tiết mục đang chọn |

Khổ điện thoại (< 480px — đo khung cha khi `contained`, viewport khi không) cả 2 mode đổi thành `BottomSheet` (`sheetOnMobile`, mặc định bật).

## Token naming
| Phần | Class |
|---|---|
| Panel | `zen-bg-layer-3 zen-border-layer-3` (viền phía trong) |
| Bóng (modal) | `shadow-zen-popover` |
| Nền mờ | `zen-bg-overlay` |
| Tiêu đề | `text-heading-5 font-zen-semibold zen-object-primary` |
| Mô tả | `text-zen-body_sm zen-object-tertiary` |
| Footer | `border-t zen-border-neutral_pale` · nút căn phải |
| Bề rộng | sm `w-80` · md `w-96` · lg `w-[32rem]` (luôn `max-w-full`) |

## Animation
Công cụ làm việc → không nảy: trượt vào `--transition-duration-zen-base` `ease-zen-standard`, ra `--transition-duration-zen-fast` `ease-zen-exit` — cả khi cha tự set `open={false}`.

## Do / Don't
- **Do:** inspector dùng `docked`, giữ mở khi đổi mục đang chọn (chỉ đổi nội dung).
- **Do:** form modal có footer Huỷ · Lưu; Lưu xong set `open={false}`.
- **Don't:** lồng Drawer trong Drawer — đổi nội dung panel hoặc dùng `Modal` cho bước xác nhận.
- **Don't:** dùng Drawer modal cho thông báo ngắn — dùng `Toast` / `Modal`.

## A11y
Modal: `role="dialog"` `aria-modal` + `aria-labelledby` tiêu đề, mở xong focus phần tử đầu trong thân, Tab vòng trong panel, `Esc` đóng. Docked: `role="complementary"`, `Esc` chỉ đóng khi focus đang ở trong panel. Đóng xong **trả focus về phần tử đã mở**.

## @Demo UI Demo
Bấm "Sửa thông tin" — Drawer modal trong khung, đổi tên rồi Lưu.

## @Docked Biến thể · Docked (inspector)
Chọn 1 hàng để mở inspector cạnh danh sách; nút bên phải bật / tắt.

## @Sizes Biến thể · Side × Size
`DrawerPanel` tĩnh: sm · md · lg, cạnh phải / trái.
