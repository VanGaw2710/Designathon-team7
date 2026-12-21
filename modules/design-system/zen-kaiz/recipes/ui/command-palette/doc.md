---
ten: Command Palette
tang: recipe-ui
vai_tro: Bảng lệnh mở bằng mod+K — ô tìm không dấu, nhóm lệnh, phím tắt, đi bằng phím mũi tên và Enter, trạng thái rỗng và đang tải.
muc: nhap
slug: command-palette
level: Organism
group: Components
order: 118
figma: Không có trong file FREE — dựng theo token, ghép Kbd · Spinner (plan-zen Z6)
status: DỰNG
keywords: bảng lệnh, tìm lệnh, phím tắt mở nhanh, chạy lệnh, command palette, command menu, quick open, cmd k
nguon: plan-zen Z6 lô 3 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "Command Palette: bảng tìm và chạy lệnh mở bằng phím tắt, dùng hoàn toàn bằng bàn phím."
aid_usage: Truyền groups các nhóm lệnh, mỗi lệnh có label, icon, shortcut để hiện phím tắt, keywords để tìm bằng tên khác và onSelect. Điều khiển open, onOpenChange, mặc định mod+K mở từ bất cứ đâu, đặt hotkey false khi trang đã tự bắt phím. Tìm trên server thì nghe onQueryChange và bật loading.
aid_use_when:
  - "Mở nhanh tab, luồng, tài liệu trong Workspace"
  - "Chạy thao tác như thêm ghi chú, đổi giao diện không cần chuột"
  - "Tìm tài liệu dự án theo tên"
aid_dont:
  - text: "Ô tìm cố định trên trang có gợi ý"
    use: "search-bar"
  - text: "Chọn một giá trị cho ô trong form"
    use: "combobox"
  - text: "Danh sách lệnh của một nút"
    use: "popover-menu"
aid_keywords:
  - "bảng lệnh"
  - "tìm lệnh"
  - "phím tắt mở nhanh"
  - "command palette"
  - "command menu"
  - "quick open"
aid_anatomy:
  - part: "Search Input"
    desc: "Ô tìm cao 56px, icon kính lúp, Spinner khi loading, phím Esc."
  - part: "Group"
    desc: "Tiêu đề nhóm nhỏ màu nhạt và các lệnh của nhóm."
  - part: "Command Item"
    desc: "Icon, nhãn, mô tả, phím tắt Kbd bên phải, đang chọn nền Neutral Flat Hover."
  - part: "Empty"
    desc: "Dòng chữ giữa khung khi không có lệnh khớp."
  - part: "Footer"
    desc: "Gợi ý phím mũi tên chọn, Enter chạy, Esc đóng."
---
## Import
```tsx
import { CommandPalette, type CommandGroup } from '@zen/recipes/ui/command-palette/CommandPalette';
```

## Anatomy
`<dialog>` (showModal: khoá focus, Esc native) › nền mờ · panel › `Search Input` · listbox (`Group` › `Command Item`) hoặc `Empty` · `Footer`.

## Tìm
Bỏ dấu (`foldVi` của Combobox) · nhiều từ = mọi từ đều phải có · tìm trong label + description + keywords. Nhóm rỗng tự ẩn.

## Bàn phím
| Phím | Việc |
|---|---|
| mod + K (mặc định `hotkey`) | mở / đóng từ bất cứ đâu |
| ↑ ↓ | chọn lệnh, vòng đầu – cuối, bỏ lệnh disabled |
| Enter | đóng bảng rồi chạy lệnh |
| Esc · bấm nền | đóng |

`input` là `role="combobox"` + `aria-activedescendant` — focus không rời ô tìm.

## Token naming
| Phần | Class |
|---|---|
| Panel | `rounded-zen-xgiant zen-border-layer-3 zen-bg-layer-3 shadow-zen-bottom_03` |
| Item đang chọn | `zen-bg-neutral_flat_hover` |
| Nền | `zen-bg-overlay` |

## Do / Don't
- **Do:** nhãn lệnh bắt đầu bằng động từ (Thêm, Đổi, Xuất) hoặc tên nơi đến.
- **Don't:** nhét form nhiều bước vào bảng lệnh — lệnh mở Modal / Drawer riêng.

## @Demo UI Demo
mod+K hoặc bấm nút · gõ "tai lieu" · ↑ ↓ Enter.

## @States Biến thể · Đang tải · Rỗng
