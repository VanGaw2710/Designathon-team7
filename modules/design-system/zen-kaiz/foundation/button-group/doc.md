---
ten: Button Group
tang: foundation
vai_tro: Gom các nút cùng chủ đề thành 1 khối — ngang / dọc, dính liền hoặc tách, full-width mobile, tràn xuống dòng hoặc cuộn.
muc: nhap
slug: button-group
level: Molecule
group: Components
order: 83
figma: Không có trong file FREE — dựng theo token (plan-zen Z4)
status: DỰNG
keywords: nhóm nút, thanh công cụ, cặp nút, nút liền nhau, button group, toolbar, action group
nguon: plan-zen Z4 lô 1 (2026-12-14) — research-zen-gap P0
aid_type: main
aid_summary: "Button Group: khối gom nhiều nút liên quan đứng cạnh nhau, như cặp Huỷ và Lưu hay thanh công cụ."
aid_usage: Đặt các Button hoặc IconButton làm con theo đúng thứ tự đọc. Bật attached cho thanh công cụ liền khối, để tách cho cặp hành động. Trên mobile bật block để các nút giãn đều.
aid_use_when:
  - "Cặp nút Huỷ và Lưu cuối hộp thoại"
  - "Thanh công cụ phóng to, thu nhỏ, vừa khung trên canvas"
  - "Các nút hành động xếp dọc full chiều ngang trên mobile"
aid_dont:
  - text: "Chọn một chế độ xem trong vài lựa chọn loại trừ nhau"
    use: "segmented"
  - text: "Nhiều lệnh phụ không đủ chỗ hiện hết"
    use: "popover-menu"
aid_keywords:
  - "nhóm nút"
  - "thanh công cụ"
  - "nút liền nhau"
  - "button group"
  - "toolbar"
aid_anatomy:
  - part: "Group"
    desc: "Khung role group, xếp con theo orientation."
  - part: "Buttons"
    desc: "Các nút con giữ nguyên style; attached làm vuông góc ở chỗ nối."
---
## Import
```tsx
import { ButtonGroup } from '@zen/foundation/button-group/ButtonGroup';
```

## Anatomy
`Group` (`role="group"`, `aria-label`) → các `Button` / `IconButton` con. Không đổi style nút — chỉ khoảng cách, bo góc chỗ nối, chiều xếp, cách tràn.

## Token naming
| Phần | Class |
|---|---|
| Khoảng cách (tách) | `gap-2` |
| Dính liền | bỏ gap · `-ml-px` / `-mt-px` · bỏ bo góc phía trong (`rounded-l-none`…) |

## Do / Don't
- **Do:** cặp hành động: nút chính đứng **cuối** (phải) — "Huỷ" `tertiary` · "Lưu" `primary`.
- **Do:** thiếu chỗ có nhiều lệnh → giữ 2–3 lệnh chính, gom phần thừa vào `PopoverMenu` "…" làm nút cuối.
- **Don't:** dùng để chọn 1 trong nhiều trạng thái → `Segmented`.
- **Don't:** `attached` với nút `primary` liền nhau — ranh giới giữa các nút biến mất.

## A11y
`role="group"` + `label` ("Định dạng chữ", "Thu phóng") để trình đọc màn hình đọc tên nhóm.

## @Demo UI Demo
Thanh thu phóng canvas (dính liền) + cặp Huỷ / Lưu.

## @Variants Biến thể · Hướng × Dính
Ngang / dọc × tách / dính.

## @Overflow Biến thể · Full-width + tràn
`block` (mobile) · `overflow="wrap"` / `"scroll"` khi khung hẹp · nút "…" gom lệnh thừa.
