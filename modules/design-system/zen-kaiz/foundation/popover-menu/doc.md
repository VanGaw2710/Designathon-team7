---
ten: Popover Menu
tang: foundation
vai_tro: Menu thả xuống cho nút "…", Avatar, sắp xếp — nhóm có đường kẻ, mục nguy hiểm, phím tắt; đóng bằng Esc hoặc click ngoài.
muc: chot
slug: popover-menu
level: Molecule
group: Components
order: 71
figma: Không có trong file FREE — dựng theo token
status: DỰNG
keywords: menu chuột phải, right click, menu thả xuống, menu ba chấm, tuỳ chọn thêm, sắp xếp, menu tài khoản, menu ngữ cảnh, popover, dropdown menu, context menu, overflow menu
nguon: ZEN-KAIZ-DS@f2eced4 molecules/PopoverMenu · content/components/popover-menu.md
aid_type: main
aid_summary: Popover Menu: danh sách lệnh neo vào nút mở, để người dùng chọn thao tác liên quan đến một mục hoặc khu vực trên màn hình.
aid_usage: Đặt nút mở vào trigger, chẳng hạn IconButton ở cuối List Item hoặc nút chứa Avatar. Truyền các nhóm lệnh qua groups và gắn onSelect cho từng mục. Để hành động phá huỷ ở nhóm cuối và đánh dấu bằng danger.
aid_use_when:
  - "Mở nhóm lệnh sửa, sao chép hoặc chia sẻ một đơn hàng"
  - "Mở lối vào hồ sơ, cài đặt và đăng xuất từ ảnh đại diện"
  - "Chọn cách sắp xếp từ nút cạnh danh sách kết quả"
aid_dont:
  - text: "Xác nhận lại trước khi xoá hoặc huỷ một đơn hàng"
    use: "modal"
  - text: "Trình bày danh sách lệnh dài trên điện thoại"
    use: "bottom-sheet"
  - text: "Chọn một giá trị để điền vào trường trong biểu mẫu"
    use: "input"
aid_keywords:
  - "menu thả xuống"
  - "menu ba chấm"
  - "menu tài khoản"
  - "menu ngữ cảnh"
  - "tuỳ chọn nhanh"
  - "popover menu"
  - "action menu"
  - "context menu"
  - "dropdown menu"
aid_anatomy:
  - part: "Trigger"
    desc: "Nút mở menu do prop trigger cung cấp."
  - part: "Panel"
    desc: "Khung nổi chứa các nhóm lệnh, đặt theo align và side so với nút mở."
  - part: "Separator"
    desc: "Đường kẻ phân tách các nhóm trong groups."
  - part: "Menu Item"
    desc: "Hàng lệnh có label và tuỳ chọn icon hoặc description. Khi chọn, hàng gọi onSelect."
  - part: "Shortcut"
    desc: "Nhãn gợi ý phím tắt lấy từ shortcut và hiển thị bên phải."
---
## Import
```tsx
import { PopoverMenu, ContextMenu } from '@zen/foundation/popover-menu/PopoverMenu';
```

## Props API
| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `trigger` | `ReactNode` | — | `IconButton` "…" / `Avatar` — **không** bọc thêm `<button>` |
| `groups` | `PopoverMenuItem[][]` | — | Mỗi mảng con là 1 nhóm, tự chèn đường kẻ |
| `align` | `'start' \| 'end'` | `'end'` | Neo mép trái / phải của nút |
| `side` | `'bottom' \| 'top'` | `'bottom'` | `top` khi nút nằm sát đáy (bottom nav) |
| `label` | `string` | `'Menu'` | `aria-label` của menu |
| `dataId` | `string` | `'popover-menu'` | Item: `${dataId}-item-${id}` |

`PopoverMenuItem`: `id` · `label` · `description?` · `icon?: IconGlyph` · `shortcut?` · `danger?` · `disabled?` · `onSelect()`.

### ContextMenu (plan-zen Z4 — Dropdown menu P0)
Cùng `groups`, mở tại con trỏ khi **bấm chuột phải** vào `children` (canvas, hàng bảng, thẻ). Bàn phím: focus vùng → `Shift+F10` / phím Menu.

| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `children` | `ReactNode` | — | Vùng nhận chuột phải (được focus bằng Tab) |
| `groups` | `PopoverMenuItem[][]` | — | Như PopoverMenu |
| `label` | `string` | `'Menu ngữ cảnh'` | `aria-label` |
| `disabled` | `boolean` | — | Để menu mặc định của trình duyệt |
| `dataId` | `string` | `'context-menu'` | |

Vị trí `fixed`, tự đẩy vào trong khi sát mép · cuộn trang thì đóng.

## Token naming
| Phần | Class |
|---|---|
| Nền | `glass zen-bg-layer-4 border zen-border-layer-4 shadow-zen-popover rounded-zen-md` |
| Item hover | `zen-bg-neutral_flat_hover` |
| Item nguy hiểm | `zen-object-error` · hover `zen-bg-error_flat_hover` |
| Đường kẻ nhóm | `bg-(color:--zen-border-color-neutral_pale)` |

## Animation
- Mở `animate-zen-scale-in` (smooth) từ góc neo · đóng `animate-zen-scale-out` (`ease-zen-exit`).
- Item `pressable`; icon trượt `+2px` khi hover (`ease-zen-smooth`).

## Bàn phím
`↓` trên nút mở menu · `↑ ↓ Home End` di chuyển · `Enter` chọn · `Esc` / `Tab` đóng và trả focus về nút mở.

## Do / Don't
- **Do:** hành động phá huỷ (Xoá) để nhóm cuối, `danger`.
- **Do:** tối đa ~7 mục; nhiều hơn → `BottomSheet` trên mobile.
- **Don't:** dùng cho quyết định cần xác nhận — chọn "Xoá" xong mở `Modal` xác nhận.

## @Demo UI Demo
Nút "…" trên hàng danh sách — chọn mục để thấy kết quả.

## @Account Biến thể · Menu tài khoản
Neo trái, mở lên trên (`side="top"`) như khi nằm sát đáy màn hình.

## @Context Biến thể · Menu chuột phải
`ContextMenu` trên vùng canvas — menu mở đúng chỗ con trỏ.
