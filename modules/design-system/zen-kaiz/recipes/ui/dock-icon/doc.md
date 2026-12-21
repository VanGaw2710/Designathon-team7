---
ten: Dock Icon
tang: recipe-ui
vai_tro: Icon trong khối tròn để phân loại nội dung (danh mục, tiện ích, loại giao dịch) — 5 size, 20 tone màu (`tone`), nền Solid/Subtle (`variant`).
muc: chot
slug: dock-icon
level: Atom
group: Components
order: 22
figma: Dock Icon › Dock-Icon
keywords: icon tròn, icon danh mục, lối tắt, tiện ích, loại giao dịch, dock icon, category icon, shortcut
nguon: ZEN-KAIZ-DS@f2eced4 atoms/DockIcon · content/components/dock-icon.md
aid_type: main
aid_summary: Dock Icon: biểu tượng trong nền tròn, dùng để nhận diện danh mục, tiện ích hoặc loại giao dịch.
aid_usage: Đặt biểu tượng trên nhãn trong lưới tiện ích và giữ màu nhất quán cho cùng một danh mục. Khi cả ô có thể bấm, bọc biểu tượng và nhãn bằng nút. Chỉ truyền label cho trình đọc màn hình khi biểu tượng tự mang nghĩa.
aid_use_when:
  - "Nhận diện mục Đơn hàng trong lưới tiện ích tài khoản"
  - "Phân biệt nhóm Ưu đãi với nhóm Trả góp bằng biểu tượng và màu"
aid_dont:
  - text: "Dùng biểu tượng đứng riêng để thực hiện ngay một thao tác như đóng hoặc xoá"
    use: "button"
  - text: "Hiện ảnh hoặc chữ cái để nhận diện chủ tài khoản"
    use: "avatar"
aid_keywords:
  - "biểu tượng tròn"
  - "icon danh mục"
  - "lưới tiện ích"
  - "icon có nền"
  - "icon tròn"
  - "dock icon"
  - "category icon"
  - "shortcut icon"
aid_anatomy:
  - part: "Container"
    desc: "Khối nền tròn dùng class rounded-zen-pill, lấy màu từ tone và variant, lấy kích thước từ size."
  - part: "Icon"
    desc: "Biểu tượng ở giữa nhận từ icon và đổi kích thước theo size."
---
## Import
```tsx
import { DockIcon } from '@zen/recipes/ui/dock-icon/DockIcon';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền / icon | `Color/Background/Support/{Hue}/{Solid,Subtle}` · `Content/Support/{Hue}/Strongest` · `Content/On-Colors` | `toneClass(tone, variant)` (`src/lib/tones.ts`) |
| Pale | `Color/Background/Neutral/{Pale,Subtle}` | tone `pale` |
| Bo góc | `Corner-Radius/Rounded` | `rounded-zen-pill` |

## Kích thước
| Size | Khối | Icon |
|---|---|---|
| xs | 24 | 12 |
| sm | 32 | 16 |
| md | 40 | 20 |
| lg | 56 | 28 |
| xl | 80 | 44 |
Size cố định (Figma không gắn Component Size) → dùng thang Tailwind 4px = `zen-dm-*`.

## Animation
- Hover: nâng lên `-4px` (`ease-zen-smooth` 300ms) + icon xoay 6° (450ms).
- Nhấn: co `0.95`.

## Do / Don't
- **Do:** lưới danh mục / tiện ích (mỗi ô Dock Icon `lg` + nhãn 12px bên dưới).
- **Do:** mỗi danh mục 1 màu cố định xuyên suốt app.
- **Don't:** dùng như nút chính — `DockIcon` là phần tử trình bày, bọc `button` bên ngoài nếu bấm được.

## A11y
Truyền `label` khi icon mang nghĩa độc lập; đứng cạnh chữ thì bỏ trống (trang trí).

## @Demo UI Demo
Lưới tiện ích tài khoản e-commerce. Rê chuột từng ô để thấy nâng.

## @Sizes Biến thể · Size
5 size 24 → 80.

## @Themes Biến thể · Tone × Variant
Accent, Neutral, Pale + 15 hue (có Golden) × Solid/Subtle.
