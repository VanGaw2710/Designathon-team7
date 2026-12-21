---
paths:
  - "src/**"
  - "scripts/**"
template: workspace@0.7
---
<!-- 2026-12-13 — Tách từ content.md (plan-modules P2): phần lớp đọc ghi nội dung. Luật prototype → modules/prototype/CLAUDE.md · luật ảnh → modules/design-system/CLAUDE.md -->

# Lớp đọc ghi nội dung (`src/lib/store/`)

- Nội dung dự án nằm ở `context/` + `modules/` — **file là nguồn sự thật**. UI chỉ đọc / ghi qua `src/lib/store/`, KHÔNG `fs` rải rác trong component
- **Mọi đường dẫn nội dung khai ở `src/lib/store/root.ts`** — không tự ghép chuỗi `context/…` · `modules/…` ở nơi khác. Dời thư mục = sửa `root.ts`
  + 2 chỗ không import được nó: `outputFileTracingIncludes` (`next.config.ts`) và `@source not` (`src/app/globals.css`)
- Đọc file ở **Server Component / route handler**. Client component KHÔNG import `fs`, `root.ts` hay thẳng `*.json` / `*.md`
- Ghi từ UI **chỉ ở `next dev`** — production read-only. Vùng ghi được: `isEditable()` trong `root.ts` — `context/source-of-truth/` luôn chỉ đọc
- Mọi đường ghi (UI `/api/*` · MCP · CLI) đi qua `mutations.ts` → `write.ts` (ghi → đọc lại kiểm → lỗi trả file cũ).
  Thêm thao tác mới = thêm hàm ở `mutations.ts` + tool ở `scripts/ws-tools.ts`
- File trong `src/lib/store/` import nhau bằng đường dẫn tương đối **có đuôi `.ts`**, KHÔNG alias `@/` — Node chạy thẳng cho MCP / CLI
- Đổi schema 1 loại file → sửa cùng lúc phần định dạng trong `README.md` của module chứa file đó + câu kiểm ở `ws_check` (`mutations.ts`)
- Route mới đọc đĩa lúc chạy → khai file vào `outputFileTracingIncludes`, kẻo lên Vercel trả 500
- Sau khi sửa: `npx tsc --noEmit` · `node scripts/ws.ts ws_check`
- **Module tắt** (2026-12-16): `package.json` › `workspace.modulesOff` (`ds-dmx` · `research` · `product`) — đọc bằng `moduleOn()` ở `root.ts` (server / CLI).
  Code khung đọc file của module có thể tắt → hỏi `moduleOn` trước (trả rỗng / ẩn khối / `notFound()`), không để ENOENT. Client nhận cờ qua props từ server
  (vd `WorkspaceRail hidden`). Đường của từng module (cả khung chỉ module đó dùng) khai ở `MODULE_PATHS` trong `scripts/workspace-setup.mjs` — lệnh nâng không chép, repo còn thì gỡ
