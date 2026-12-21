---
ten: File Upload
tang: recipe-ui
vai_tro: Chọn file bằng nút hoặc kéo thả, kiểm định dạng, dung lượng, số file, rồi hiện danh sách file đang tải, xong, lỗi kèm Thử lại và Xoá.
muc: nhap
slug: file-upload
level: Organism
group: Components
order: 115
figma: PRO Uploader (khoá) — dựng mới bằng token ZEN, ghép Button · IconButton · ProgressBar (plan-zen Z6)
status: DỰNG
keywords: tải file lên, kéo thả file, đính kèm, chọn tệp, tiến độ tải, file upload, dropzone, uploader, attachment
nguon: plan-zen Z6 lô 2 (2026-12-14) — research-zen-gap P1
aid_type: main
aid_summary: "File Upload: chọn hoặc kéo thả file, kiểm điều kiện, theo dõi tiến độ tải và xử lý lỗi."
aid_usage: Cha giữ items và tự upload, onAdd nhận các file đã qua kiểm accept, maxSize, maxFiles để thêm vào items với status uploading. Cập nhật progress, chuyển status sang done hoặc error kèm lý do, truyền onRetry và onRemove để hiện nút Thử lại và Xoá. Chỗ chật dùng variant button.
aid_use_when:
  - "Tải PRD, biên bản, ảnh vào tài liệu dự án"
  - "Đính kèm ảnh chụp màn hình vào ghi chú QC"
  - "Chọn 1 ảnh bìa cho dự án"
aid_dont:
  - text: "Dán link tài liệu đã có trên mạng"
    use: "input"
  - text: "Chỉ báo tiến độ một tác vụ không phải file"
    use: "progress"
aid_keywords:
  - "tải file lên"
  - "kéo thả file"
  - "đính kèm"
  - "file upload"
  - "dropzone"
  - "uploader"
aid_anatomy:
  - part: "Dropzone"
    desc: "Vùng viền đứt, đổi nền Accent Subtle và icon nhấc lên khi kéo file vào."
  - part: "Browse Button"
    desc: "Nút Chọn file mở hộp chọn của hệ điều hành."
  - part: "Hint"
    desc: "Định dạng, dung lượng, số file tối đa, tự ghi từ accept, maxSize, maxFiles."
  - part: "File Row"
    desc: "Icon trạng thái, tên file cắt bớt, dung lượng, thanh tiến độ hoặc lý do lỗi, nút Thử lại và Xoá."
---
## Import
```tsx
import { FileUpload, formatBytes, type UploadItem } from '@zen/recipes/ui/file-upload/FileUpload';
```

## Anatomy
`Dropzone` (hoặc nút gọn) › icon · chữ · `Hint` · `Browse Button`. `File Row` × n (`aria-live="polite"`).

## Luồng dữ liệu
1. Người dùng chọn / thả → kiểm `accept` · `maxSize` · `maxFiles`
2. File hợp lệ → `onAdd(files)` — cha thêm `{ id, name, size, status: 'uploading', progress: 0 }` vào `items`, tự upload
3. Cha cập nhật `progress` → `done` hoặc `error` + `error: 'lý do'`
4. File bị từ chối hiện luôn (lỗi đỏ, chỉ có Xoá) — component tự giữ, không vào `items`

## Trạng thái hàng
| status | Icon | Thân | Nút |
|---|---|---|---|
| uploading | file | ProgressBar (không `progress` = chạy vô định) | Huỷ tải (onRemove) |
| done | check xanh | — | Xoá |
| error | cảnh báo đỏ, nền `bg-negative-flat` | lý do | Thử lại (onRetry) · Xoá |

## Token naming
| Phần | Class |
|---|---|
| Dropzone | `border-2 border-dashed zen-border-neutral_subtle zen-bg-neutral_flat rounded-zen-md` |
| Dropzone khi kéo vào | `zen-border-brand-primary zen-bg-brand-primary_subtle` |
| File Row | `zen-border-neutral_pale zen-bg-layer-2` · lỗi `zen-border-error_subtle zen-bg-error_flat` |

## Do / Don't
- **Do:** ghi rõ giới hạn trong hint trước khi người dùng chọn.
- **Don't:** dùng cho ảnh của repo — ảnh vào kho DS qua `modules/design-system/scripts/assets-add.mjs`.

## @Demo UI Demo
Kéo thả hoặc Chọn file; tên file có "loi" sẽ lỗi ở 60% → Thử lại.

## @States Biến thể · Trạng thái hàng
Đang tải có % · không rõ % · xong · lỗi + Thử lại.

## @Variants Biến thể · Nút gọn · 1 file · Disabled
