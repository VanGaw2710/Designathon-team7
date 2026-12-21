---
ten: Breadcrumbs
tang: foundation
vai_tro: Đường dẫn phân cấp cho biết vị trí hiện tại và quay về cấp trên — icon home, thu gọn khi dài.
muc: chot
slug: breadcrumbs
level: Molecule
group: Components
order: 31
figma: Breadcrumbs › Breadcrumbs · .Primitives/Breadcrumbs/Item
keywords: đường dẫn, vị trí hiện tại, quay về cấp trên, danh mục cha, breadcrumb, breadcrumbs, path
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Breadcrumbs · content/components/breadcrumbs.md
aid_type: main
aid_summary: Breadcrumbs: dãy nhãn theo cấp từ trang gốc đến trang hiện tại, để người dùng biết mình đang ở đâu và quay về một cấp cha.
aid_usage: Dùng từ cấp ba trở xuống, truyền items theo thứ tự từ trang gốc và cấp href cho các mục cha. Mục cuối biểu thị trang hiện tại và chỉ hiển thị nhãn. Trên mobile, đặt maxItems là 3 để thu gọn đường dẫn dài.
aid_use_when:
  - "Hiện các cấp danh mục trên trang chi tiết tivi"
  - "Cho người dùng quay từ danh mục Samsung về danh mục Tivi"
aid_dont:
  - text: "Chuyển giữa các khu vực cấp gốc như Trang chủ và Tài khoản trên mobile"
    use: "bottom-navigation"
  - text: "Chuyển giữa các nhóm nội dung cùng cấp trong một trang"
    use: "tabs"
aid_keywords:
  - "đường dẫn"
  - "vị trí trang"
  - "danh mục cha"
  - "thanh đường dẫn"
  - "breadcrumbs"
  - "navigation path"
  - "parent page"
  - "current page"
aid_anatomy:
  - part: "Master"
    desc: "Mục đầu dẫn về cấp gốc, có thể hiện icon nhà qua homeIcon."
  - part: "Separator"
    desc: "Icon phân cách các cấp liên tiếp trên đường dẫn."
  - part: "Sub"
    desc: "Mục trung gian đưa người dùng về cấp cha qua href."
  - part: "Current Page"
    desc: "Nhãn của mục cuối, đánh dấu trang đang xem và không bấm được."
---
## Import
```tsx
import { Breadcrumbs } from '@zen/foundation/breadcrumbs/Breadcrumbs';
```

## Token naming
| Phần | Token Figma | CSS / class |
|---|---|---|
| Nền item | `Color/Background/Neutral/Flat/{Default,Hover,Pressed}` | `hover:zen-bg-neutral_flat_hover` |
| Chữ mục cha | `Color/Content/Neutral/Base` → hover Strongest | `zen-object-secondary` |
| Chữ hiện tại | `Color/Content/Neutral/Strongest` (+ Medium khi Emphasis=Medium) | `font-zen-medium` |
| Dấu phân cách | `icon-chevron-right-line-small` · `Color/Content/Neutral/Light` | `zen-object-tertiary` |
| Bo item | `Corner-Radius/Small` (8) | `rounded-zen-sm` |
| Chữ | `Body/Base/Regular` | `text-zen-body_md` |

## Anatomy
Item **Master** (icon home 20 trong khung 28 + label) → separator → Item **Sub** (pad 4/8, cao 28) … → item hiện tại (không phải link).

## Animation
- Hover nền 200ms, nhấn `pressable`, icon home nâng lên 2px `ease-zen-smooth`.
- Mở "…": các mục ẩn `animate-zen-slide-in-right` so le 40ms.

## Do / Don't
- **Do:** dùng từ cấp 3 trở xuống (Trang chủ › Tivi › Samsung). Mục cuối là trang hiện tại, không bấm được.
- **Do:** mobile đặt `maxItems={3}` để thu gọn.
- **Don't:** thay thế cho thanh điều hướng chính.

## A11y
`<nav aria-label="Breadcrumb">` + `<ol>`; mục hiện tại `aria-current="page"`; separator `aria-hidden`.

## @Demo UI Demo
Đường dẫn dài tự thu gọn — bấm "…" để mở đầy đủ.

## @Emphasis Biến thể · Emphasis
`emphasis="medium"` (mục hiện tại đậm) và `"default"`; có / không icon home.
