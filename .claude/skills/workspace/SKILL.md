---
name: workspace
description: Thao tác nội dung workspace dự án (`context/` + `modules/`) — thêm / sửa / xoá mục timeline, thêm tài liệu vào library, thêm màn (state) vào flow kèm file prototype khung, soát token / hardcode màu của 1 màn, kiểm lỗi toàn bộ nội dung sau khi sửa tay. Dùng khi user nói "thêm màn", "cập nhật timeline", "đổi trạng thái màn", "thêm tài liệu", "soát hardcode", "kiểm workspace", hoặc khi vừa dựng xong 1 prototype trong modules/prototype/demos/.
template: workspace@0.7
---

# Skill `workspace` — thao tác nội dung qua 1 lớp store duy nhất

> Đi kèm template workspace (`workspace-setup` chép nguyên thư mục này sang repo dự án). Sửa ở repo dự án → back-port về `~/Workspace setup`.
> Định dạng file: README của thư mục chứa nó (`context/README.md` · `modules/<module>/README.md`) · luật lớp store: `.claude/rules/store.md`.
> Đường dẫn nội dung gom ở `src/lib/store/root.ts`.

## 1. Gọi bằng gì

Cùng 7 tool, 2 đường — đều đi qua `src/lib/store/mutations.ts` (cùng lớp với UI), ghi xong **đọc lại kiểm**, sai thì trả file cũ:

| Đường | Khi nào | Cách gọi |
|---|---|---|
| MCP `workspace` | Đã nạp (`.mcp.json` ở gốc repo, user duyệt 1 lần) | tool `mcp__workspace__ws_*` |
| CLI | MCP chưa nạp / chạy tay | `node scripts/ws.ts <tool> '<json>'` (không tham số = liệt kê) |

Cần Node ≥ 22.18 (chạy thẳng `.ts`). Không cần dev server.

| Tool | Làm gì |
|---|---|
| `ws_overview` | Toàn cảnh: dự án · library · timeline (kèm `index`) · flow/state (kèm link xem). **Gọi trước khi ghi** |
| `ws_timeline` | `add` (item) · `update` (index + screen hiện tại + field muốn đổi) · `remove` (index + screen) |
| `ws_library_add` | Thêm tài liệu: id a-z0-9-, title, href (URL / đường dẫn trong repo), type PRD·SAS·Note·BRD·Research·Repo·Khác (PRD/SAS/Note = 3 cột icon ở Timeline) |
| `ws_doc_save` | Ghi phần thân 1 tài liệu `.md` của library (giữ nguyên frontmatter, chỉ file trong `context/` · `modules/`, trừ `context/source-of-truth/`). `base` = thân lúc bắt đầu sửa → file đã đổi thì từ chối. Đề xuất sửa từ drawer tài liệu (hộp thư `/qc`) thì áp bằng `node scripts/qc.ts apply <id>` |
| `ws_flow_state_add` | Thêm màn vào flow (flow chưa có thì tạo — truyền `flowTitle`). Bỏ trống path → tạo `modules/prototype/demos/{flow}/{id}.html` khung. Kèm được `desc` · `branch` · `next` |
| `ws_flow_step` | Mô tả bước của màn đã có: `desc` (bước làm gì / cố ý không làm gì) · `branch` (câu hỏi tại điểm rẽ) · `figma` · `next` = thay đường đi ra ở mục `## Đi tiếp` (`"màn đích · nhãn · @data-id"`, luồng khác = `luồng/màn`) |
| `ws_screen_add` | Tạo màn TSX đúng khuôn (P13): `name` · `title` · `template` (home · listing · pdp · cart · checkout · order `-template`) · `states[]` · tuỳ chọn `flow` (+ `flowTitle` · `group`) → mỗi trạng thái 1 màn của luồng. **Màn mới luôn dùng tool này**, không tạo HTML ở `demos/` |
| `ws_lint_state` | Soát tĩnh: token `--*` của prototype + mọi mã màu → khớp token hay hardcode |
| `ws_note` | Ghi chú mode Note (rule thiết kế gắn element) của 1 state: `list` · `add` (title + sel) · `update` (id + field) · `remove` (id). 4 mục: ctx · why · layout · states, refs = id library |
| `ws_check` | Kiểm mọi file: `error` (UI sẽ lỗi) · `warn` (nên sửa). **Gọi sau mọi lần sửa file bằng tay** |

## 2. Quy trình hay gặp

**Thêm 1 màn mới** (user: "thêm màn OTP vào flow đăng nhập") — màn TSX dựng từ DS ĐMX (P13)
1. `ws_overview` → xem flow đã có chưa, id đang dùng
2. Chọn Template gần nhất (home · listing · pdp · cart · checkout · order) — không có Template hợp → hỏi user, KHÔNG tự dựng giao diện trong màn
3. `ws_screen_add` `{name, title, template, states?, flow, flowTitle?, group?}` → `modules/prototype/screens/{name}/` + route `/s/{name}` + màn trong flow
4. Sửa `index.tsx`: `ACTIVE` (vùng mở theo kịch bản), `next()` (href → `/s/<màn kế>`), prop theo trạng thái. Điền đủ 6 mục `screen.md`
5. `npx tsc --noEmit` · `node modules/design-system/scripts/ds-tiers-check.mjs` · `ws_check`
6. `ws_timeline` add `{month: tháng hiện tại, screen: title, status: "doing", docs: […]}`
7. Báo user link `view` (port lấy từ `package.json`)

Màn HTML ở `demos/` (`ws_flow_state_add` không khai `path`) là **kiểu cũ** — chỉ sửa màn HTML đã có, không tạo mới. `ws_lint_state` chỉ dùng cho màn HTML.

**Đổi trạng thái màn** — `ws_overview` lấy `index` + `screen` → `ws_timeline` update `{status, link?}`.
`status: "done"` thì nên kèm `link` (`/flow/{flow}/{state}` — tool chặn link tới state không có).

**Thêm tài liệu** — `ws_library_add`, rồi gắn vào mục timeline liên quan bằng `ws_timeline` update `docs`.

**Sửa file bằng tay** (nhiều mục / nội dung dài như Context dự án trong `context/project.md`) — sửa thẳng file được, xong **bắt buộc** `ws_check`.

**Viết thông tin luồng** (panel phải "Thông tin luồng" ở Flow viewer) — thân `flow.md` theo khung `modules/prototype/flows/TEMPLATE.md`:
`## Luồng này là gì` (1–3 câu) · `## Mục tiêu` (gạch đầu dòng) · `## Bối cảnh · yêu cầu` + `docs: [id]` ở frontmatter (id trong `library.md`).
Mục thêm (vd `## Cách xem`) hiện sau 3 mục khung. Luồng mới tạo bằng `ws_flow_state_add` đã có sẵn khung — `ws_check` nhắc mục còn trống.

## 3. Luật

- Không có tool cho việc đó → sửa file trực tiếp theo định dạng trong README module, rồi `ws_check`. KHÔNG viết `fs` ghi `context/` · `modules/` ở chỗ khác
- Data mới ghi rõ **DỰNG** hay **THẬT** + ngày (chú thích `#` đầu frontmatter hoặc trong file prototype)
- Prototype nằm trong `modules/prototype/demos/` của chính repo — KHÔNG trỏ thư mục repo khác (lên live sẽ trống). URL ngoài chỉ xem, không inspect
- Tool báo lỗi → đọc thông báo, sửa đầu vào, gọi lại. KHÔNG sửa tay để lách kiểm tra
- `ws_lint_state` là soát tĩnh (cả file CSS, chỉ màu). Cần chính xác theo element (typography, spacing) → mở `/flow/{flow}/{state}` mode **Dev selection**
- Ghi từ UI (nút Thêm mục / sửa ở Timeline) chỉ có ở `next dev` — cùng lớp store, nên sửa bằng tool hay bằng UI đều ra cùng định dạng file
