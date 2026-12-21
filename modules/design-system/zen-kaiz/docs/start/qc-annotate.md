---
name: QC Annotate
order: 3
description: Ghi chú QC ngay trên giao diện đang chạy — nhấn A, click element, gõ nội dung, xuất 1 file .md cho Claude Code sửa thẳng. Nhúng sẵn trong source, không cần cài extension.
keywords: qc annotate ghi chu review bug feedback markdown extension
---
## Nguồn
- **UI Annotate v2.7** — chạy sẵn khi `npm run dev`, ở mọi route (kể cả `src/app/(screens)/`). Cùng source với Chrome extension v2.7.
- Engine vanilla JS ở `public/ui-annotate/` (UI trong Shadow DOM, CSS của DS không đụng được):
  `store.js` (thay `chrome.storage` bằng `localStorage`, khoá `uia::*`) → `react-probe.js` (đọc tên React component) → `shared.js` (kho + sinh Markdown) → `content.js` (overlay).
- Nạp bởi `src/components/docs/UiAnnotate.tsx` trong `src/app/layout.tsx`.

## Bật / tắt
| Môi trường | Mặc định | Đổi |
|---|---|---|
| `next dev` | Bật | `NEXT_PUBLIC_UI_ANNOTATE=0` để tắt |
| `next build` / `start` | Tắt | `NEXT_PUBLIC_UI_ANNOTATE=1` để bật |
| Đang chạy | — | `Alt+Shift+H` ẩn/hiện công cụ (nhớ qua reload) |

> Đang cài bản extension v2.6 thì **tắt extension** khi QC trên localhost:6868 — chạy cả hai sẽ ra 2 nút tròn, 2 kho ghi chú riêng.

## Chrome extension v2.7 (cùng source)
- `npm run ext` đóng gói extension từ chính engine này → `dist/ui-annotate-extension-v2.7/` + `.zip` (hoặc `-- --out <thư mục>`).
- Phần riêng của extension ở `extension/`: `manifest.json` (version), `store-chrome.js` (chrome.storage thay localStorage), `background.js` (badge), `popup.*`, `icons/`, `README.md`.
- Sửa engine ở `public/ui-annotate/` → chạy lại `npm run ext` là extension có bản mới; tăng version trong `extension/manifest.json` + `public/ui-annotate/store.js`.

## Khác bản extension gốc v2.6
- Chỉ chạy trên origin của repo, không có popup / badge icon — mọi thao tác nằm trong panel.
- Lọc thêm wrapper nội bộ Next.js 15 (`SegmentViewNode`, `RedirectErrorBoundary`…) khỏi chuỗi `react`.
- Bỏ thuộc tính tạm `data-ui-annotate-probe` khỏi `attr` (bản gốc bị lọt khi lưu nhanh trong 300ms đầu).
- Giao diện overlay (nút tròn, panel, ô ghi chú, ghim, tooltip) theo **ZEN Kaiz** — palette token đã resolve đóng gói sẵn trong Shadow DOM nên chạy đúng cả trên site không có ZEN.
- **Light / Dark** riêng cho overlay: nút cạnh *Ẩn ghim* xoay vòng Tự động → Sáng → Tối (lưu khoá `uia::settings::theme`). Tự động = theo `data-theme` / class `dark` của trang, không có thì theo hệ điều hành.
- Bỏ **Tải .md** — chỉ còn Copy .md.
- **Xoá hết** xác nhận bằng 2 lần bấm ngay trên nút (bản gốc dùng `window.confirm()` — pane trình duyệt nhúng tự trả `false` nên không xoá được). Nút × ở tab Toàn site không còn kéo trang sang URL khác.
- React 19 bỏ `_debugSource` → không có dòng `file:`; dùng `react` + `data-id` để tìm file.

## @Start Bắt đầu nhanh
4 bước từ lúc thấy lỗi tới lúc có file cho AI. Nút **Bật chọn** / **Mở panel** bấm thay phím tắt.

## @Playground Khu thử
Màn hình mẫu (data DỰNG) để tập thao tác chọn và ghi chú. Mọi phần tử có `data-id` — file .md sẽ in ra để grep.

## @Shortcuts Phím tắt
Không cần nhớ: ô ghi chú có dấu `?` góc trái, rê chuột vào là hiện bảng này.

## @Output File .md xuất ra
Viết cho Claude Code đọc, không phải cho người: mỗi mục là 1 chỗ cần sửa, kèm đủ chìa khoá để tìm ra file component.

## @Handoff Đưa cho Claude Code sửa
Copy .md từ panel (tab **Toàn site**), dán sau prompt này.
