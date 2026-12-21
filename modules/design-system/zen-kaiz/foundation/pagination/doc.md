---
ten: Pagination
tang: foundation
vai_tro: Chia tập dữ liệu lớn thành trang, điều hướng trước/sau hoặc nhảy trang.
muc: chot
slug: pagination
level: Molecule
order: 28
figma: Pagination › Pagination · .Primitives/Pagination/Item
keywords: phân trang, trang trước, trang sau, chuyển trang, số trang, số dòng mỗi trang, pagination, pager
nguon: ZEN-KAIZ-DS@f2eced4 molecules/Pagination · content/components/pagination.md
aid_type: main
aid_summary: Pagination: cụm điều hướng theo số trang, để người dùng duyệt một tập kết quả lớn theo từng phần.
aid_usage: Đặt cụm điều hướng dưới danh sách hoặc bảng, truyền trang hiện tại qua page, tổng số trang qua total và đổi dữ liệu hiển thị khi onChange được gọi. Giữ vị trí của nút trang trước và trang sau kể cả khi một nút đã bị vô hiệu hoá.
aid_use_when:
  - "Duyệt nhiều trang kết quả tìm kiếm trên desktop"
  - "Đổi số dòng mỗi trang ở cuối bảng quản trị"
  - "Nhập số trang để tới thẳng một phần của tập dữ liệu dài"
aid_dont:
  - text: "Chỉ cần một nút Xem thêm để mở rộng danh sách sản phẩm trên điện thoại"
    use: "button"
  - text: "Chuyển giữa các nhóm nội dung cùng cấp như Mô tả và Thông số"
    use: "tabs"
aid_keywords:
  - "phân trang"
  - "số trang"
  - "trang trước"
  - "trang sau"
  - "nhảy trang"
  - "nút chuyển trang"
  - "pagination"
  - "page number"
  - "page navigation"
aid_anatomy:
  - part: "Previous Button"
    desc: "Nút về trang trước, bị vô hiệu hoá ở trang đầu."
  - part: "Page Item"
    desc: "Nút tới một trang cụ thể. Trang hiện tại theo page được làm nổi bật."
  - part: "Dots"
    desc: "Dấu ba chấm do pageRange đưa vào để biểu thị đoạn số trang đã rút gọn."
  - part: "Next Button"
    desc: "Nút sang trang sau, bị vô hiệu hoá ở trang cuối."
  - part: "Page Size"
    desc: "Ô chọn số dòng mỗi trang trong theme inline, lấy lựa chọn từ pageSizeOptions."
  - part: "Page Input"
    desc: "Ô nhập số trang trong theme manually, cho phép tới thẳng trang cần xem."
  - part: "Result Range"
    desc: "Khoảng kết quả đang xem trong theme inline hoặc manually, tính từ page và pageSize. Hiện thêm tổng số kết quả khi có totalItems."
---
## Import
```tsx
import { Pagination, pageRange } from '@zen/foundation/pagination/Pagination';
```

## Token naming
| Phần | Token Figma | CSS var / class |
|---|---|---|
| Item chọn Primary | `Color/Background/Active/Neutral/Solid` + `Color/Content/Inverse/Strongest` | `zen-bg-selected-neutral_strong zen-object-inverse_strong` |
| Item chọn Secondary | `Color/Background/Active/Neutral/Subtle` + `Content/Neutral/Strongest` | `zen-bg-selected-neutral` |
| Item hover | `Color/Background/Neutral/Flat/Hover` | `hover:zen-bg-neutral_flat_hover` |
| Item size | Small 32 · XSmall 24, tròn | `size-8` · `size-6` `rounded-zen-pill` |
| Chữ | Inter Medium 14/20 | `text-zen-body_md font-zen-medium` |
| Mũi tên | `Button/Icon-Main` Tertiary XSmall | `IconButton level="tertiary" size="xs"` |
| Gap | trang 4 · cụm 16 | `gap-1` · `gap-4` |

## Variant (Figma: Theme)
| `variant` | Dùng khi |
|---|---|
| Primary | Danh sách sản phẩm, kết quả tìm kiếm (mặc định) |
| Secondary | Bảng dữ liệu trong card, nhẹ thị giác |
| Inline | Bảng admin: "1 - 50 / 100 kết quả" + số dòng/trang |
| Manually | Dữ liệu rất nhiều trang: nhập số trang |

## Animation
- Nền trang chọn **trượt** sang trang mới `450ms ease-zen-smooth`; số mới **pop**.
- Hover nền `200ms`, mũi tên nhấn co. Inline: dòng "1 - 50" fade khi đổi trang.

## Do / Don't
- **Do:** luôn hiện trang đầu + cuối, `…` ở giữa (`pageRange` xử lý, siblings = 1).
- **Do:** mobile e-commerce ưu tiên "Xem thêm" / cuộn vô hạn; Pagination cho desktop & bảng.
- **Don't:** disable mà ẩn mũi tên — giữ vị trí, chỉ disabled.

## A11y
`<nav aria-label="Phân trang">`, trang hiện tại `aria-current="page"`.

## @Demo UI Demo
Danh sách 12 trang — bấm số hoặc mũi tên để thấy nền trượt.

## @Themes Biến thể · Variant
`variant`: `primary` · `secondary` · `inline` · `manually`.
