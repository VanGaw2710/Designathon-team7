---
name: context-sync
description: Kéo / cập nhật tài liệu dự án vào context/ — nhận link Google Docs / Sheets hoặc file .docx · .xlsx · .pdf, lưu bản gốc chỉ đọc ở context/source-of-truth/, sinh file làm việc .md / .csv ở context/prd/ (PRD) hoặc context/other/, ghi khối nguồn + sổ sources.json + 1 dòng library.md, đưa ảnh vào kho Design System, chạy ws_check. Dùng khi user đưa link docs.google.com, đưa file .docx / .xlsx / .pdf, nói "kéo tài liệu", "sync tài liệu", "cập nhật PRD từ docs", "kéo lại PRD", "bản gốc đổi chưa".
---

# context-sync — tài liệu dự án vào `context/` (2026-12-13, plan-modules P6)

> Luật thư mục: `context/CLAUDE.md` · schema khối nguồn + sổ: `context/README.md` › Khối nguồn. Luật đổi thì sửa ở đó, không chép vào đây.
> Chạy mọi lệnh ở **gốc repo**.

## 1. Chọn đích + tool

| Đưa vào | Tool | Bản gốc ở `context/source-of-truth/` |
|---|---|---|
| Link Google Docs | `gsync.py add … --out` (skill tầng máy `gdrive-sync`) | `google-docs/<slug>/<slug>.goc.md` |
| Link Google Sheets | như trên | `google-sheets/<slug>/<slug>.goc.xlsx` |
| `.xlsx` | skill `xlsx-to-md` + `register.mjs` | `files/<slug>/<tên file>` |
| `.docx` | skill `docx` (đọc → viết `.md`) + `register.mjs` | như trên |
| `.pdf` | skill `pdf` (đọc → viết `.md`) + `register.mjs` | như trên |
| Jira · Confluence · Slack | **chưa có** — connector chưa xác thực (user chạy `/mcp`). Gặp nguồn đầu tiên → báo user, ghi backlog B3 | `jira/` · `confluence/` · `slack/` |

- **File làm việc:** PRD → `context/prd/`, còn lại → `context/other/`. **Không chắc có phải PRD → hỏi user**, không đoán
- `slug`: a-z0-9-, ngắn, theo tên tài liệu (vd. `prd-thanh-toan`); trùng `id` trong `sources.json` hoặc `library.md` → đổi tên
- `type`: PRD · BRD · SAS · Note · Research · Biên bản · Khác

## 2. Google Docs / Sheets

```bash
G=~/.claude/skills/gdrive-sync/scripts/gsync.py
python3 -I $G --root context/source-of-truth add "<link>" --name <slug> --out context/prd --type PRD   # hoặc --out context/other
```

Tool tự làm: bản gốc chmod 444 · file làm việc có khối nguồn · mục `sources.json` · ảnh Docs tách ra `<slug>_assets/` cạnh file làm việc.
Sheets ra thư mục `context/<prd|other>/<slug>/` (CSV mỗi tab + `<slug>.md` của xlsx-to-md).
Lỗi "trang đăng nhập" / HTTP 401–403 → nhờ user mở chia sẻ "Bất kỳ ai có link đều xem được" — KHÔNG tự đổi quyền chia sẻ.

## 3. File người dùng đưa (.xlsx · .docx · .pdf)

1. `node context/.claude/skills/context-sync/register.mjs status <file> --id <slug>` → `same` thì dừng, báo "bản gốc không đổi"
2. Chép bản gốc vào chỗ của nó TRƯỚC khi chuyển (để link nguồn trong file làm việc là đường trong repo):
   `mkdir -p context/source-of-truth/files/<slug> && cp <file> context/source-of-truth/files/<slug>/`
3. Chuyển từ bản đã chép:
   - `.xlsx` → `python3 -I ~/.claude/skills/xlsx-to-md/scripts/xlsx_to_md.py context/source-of-truth/files/<slug>/<file> --out context/<prd|other>/<slug> --name <slug>` — "Tự kiểm" phải `OK`
   - `.docx` / `.pdf` → đọc bằng skill `docx` / `pdf`, viết `context/<prd|other>/<slug>.md` giữ nguyên ý, đủ mục; ảnh xuất ra `<slug>_assets/` cạnh file
4. `node context/.claude/skills/context-sync/register.mjs add context/source-of-truth/files/<slug>/<file> --id <slug> --work <file làm việc> [--work …] --type <type> --title "<tên>"`
   → chmod 444 bản gốc · ghi khối nguồn · ghi mục `sources.json`

## 4. Sau khi có file làm việc (cả 2 nhánh)

1. **Library:** `node scripts/ws.ts ws_library_add '{"id":"<slug>","title":"<tên>","href":"<file làm việc .md>","type":"<type>"}'`
   (đã có mục cùng id → bỏ qua; `type` của library chỉ nhận PRD · SAS · Note · BRD · Research · Repo · Khác — Biên bản → Khác)
2. **Ảnh:** có thư mục `<slug>_assets/` chứa ảnh → gọi agent `img-webp` (Haiku) với `--scope <thư mục file làm việc>`.
   Ảnh vào kho DS, link trong file làm việc đổi sang `/assets/…`. Thư mục `_assets/` chỉ còn `_mo-ta-anh.md`
3. **Google:** sau bước ảnh chạy `python3 -I $G --root context/source-of-truth accept <slug>` — ghi nhận link ảnh mới là bản tool sinh,
   để lần kéo sau không tưởng file bị sửa tay
4. **Mô tả ảnh** (tool báo "N ảnh CHƯA có mô tả"): giao sub-agent `haiku` điền `_mo-ta-anh.md` theo skill `gdrive-sync` › Ảnh,
   rồi `pull <slug> --force` → lặp lại bước 2 · 3
5. `node scripts/ws.ts ws_check` — không còn lỗi khối nguồn / sổ nguồn / ảnh

## 5. Kéo lại

- Google: `python3 -I $G --root context/source-of-truth pull [<slug>]`
  - "gốc không đổi — bỏ qua" → dừng, báo user
  - gốc đổi → `git diff context/source-of-truth/` → tóm tắt cho user **đoạn nào khác** (mục / bảng / số liệu đổi), rồi làm lại mục 4
  - file làm việc đã bị sửa tay → tool để bản mới ở `<tên>.sync-<ngày>.md` cạnh đó → gộp phần gốc mới vào file làm việc
    (giữ phần người đã sửa), xoá file `.sync-*`, rồi `accept <slug>`. `ws_check` cảnh báo khi còn file `.sync-*`
- File: chạy lại mục 3 (bước 1 báo `same` thì dừng; `changed` → chép đè bản gốc bằng `register.mjs add`, chuyển lại, so với file làm việc cũ, báo đoạn khác nhau)

## 6. KHÔNG

- KHÔNG sửa tay file trong `context/source-of-truth/` (Edit / Write bị chặn ở `.claude/settings.json`; tool ghi bằng Bash)
- KHÔNG ghi gì lên Google / cloud — chỉ tải về
- KHÔNG chuyển ảnh bằng tay — chỉ agent `img-webp`
- Viết / soạn PRD: KHÔNG viết phần UI / UX, SEO, đo lường (`context/CLAUDE.md`)
