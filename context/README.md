<!-- 2026-12-13 — Tạo (plan-modules P1) -->

# context/ — thông tin dự án

Nơi chứa mọi thứ mô tả **dự án**: bối cảnh, mục tiêu, PRD, tài liệu tham khảo, bản gốc kéo từ cloud.
Các module (`modules/…`) đọc từ đây, không tự giữ bản tài liệu riêng.

## Chứa gì

```text
context/
├── project.md           bối cảnh · mục tiêu · phạm vi · người liên quan — tab Tổng quan › khối Context dự án
├── library.md           danh mục tài liệu — tab Tổng quan › khối Library (bấm 1 dòng = mở drawer tài liệu)
├── prd/                 PRD (.md)
├── other/               BRD · SAS · note · research văn bản · biên bản (.md / .csv)
└── source-of-truth/     bản gốc kéo từ cloud — CHỈ ĐỌC
    ├── google-docs/ · google-sheets/ · jira/ · confluence/ · slack/
    └── files/           file người dùng đưa (PDF, Word…)
```

## Định dạng 2 file gốc

`project.md` — frontmatter + thân markdown (thân = khối Context dự án):

```yaml
---
name: Tên dự án            # bắt buộc
owner: Chủ dự án
created: 2026-11-21        # YYYY-MM-DD
status: Đang thiết kế
repos: [workspace-setup]
---
```

`library.md` — chỉ frontmatter, danh sách `items:`:

```yaml
items:
  - id: prd                               # bắt buộc — timeline.md / flow.md / ghi chú trỏ bằng id này
    title: PRD — Luồng thanh toán         # bắt buộc
    href: context/prd/PRD-thanh-toan.md   # file .md trong repo (mở drawer) hoặc URL https://
    type: PRD                             # PRD · SAS · Note · BRD · Research · Repo · Khác
    date: 2026-11-18
    demo: /proto/thanh-toan/chon-phuong-thuc.html   # tuỳ chọn — hiện trong drawer
```

- Tài liệu `.md` được có `changelog:` ở frontmatter (danh sách `version` · `date` · `summary`, chỉ khi đổi lớn) và bảng `## Lịch sử thay đổi` cuối file
- Frontmatter là tập con YAML: giá trị luôn là chuỗi, không lồng object. Sai cú pháp → `ws_check` báo file + dòng

## Khối nguồn

Đầu mỗi file `.md` trong `prd/` · `other/` (khoá giống skill `gdrive-sync` đang ghi):

```yaml
---
title: PRD — Luồng thanh toán
type: PRD                 # PRD · BRD · SAS · Note · Research · Biên bản · Khác
ban_goc: context/source-of-truth/google-docs/prd-thanh-toan/prd-thanh-toan.goc.md   # tự viết trong repo → "viết tay"
nguon: https://docs.google.com/document/d/…    # link trên cloud, nếu có
dong_bo: 2026-12-13 10:30                       # lần chuyển / viết gần nhất
sha256_goc: …                                   # có bản gốc thì ghi
---
```

Sổ nguồn `source-of-truth/sources.json` — 1 mục / tài liệu kéo về (tool ghi, không sửa tay):

```json
{ "sources": [
  { "id": "prd-thanh-toan", "loai": "google-docs", "nguon": "https://docs.google.com/…",
    "ban_goc": "context/source-of-truth/google-docs/prd-thanh-toan/prd-thanh-toan.goc.md",
    "file_lam_viec": ["context/prd/prd-thanh-toan.md"], "dong_bo": "2026-12-13 10:30", "sha256_goc": "…" }
] }
```

- `loai`: `google-docs` · `google-sheets` · `jira` · `confluence` · `slack` · `files`. Mục Google có thêm khoá riêng của tool (`gid` · `out` · `work_sha` …)
- `ws_check` báo: tài liệu thiếu khối nguồn · `ban_goc` trỏ file không có · mục sổ lệch file trên đĩa · bản gốc không có mục trong sổ · file `.sync-*` chưa gộp

## Luồng kéo tài liệu — skill `context-sync`

1. Người dùng đưa link Google Docs / Sheets hoặc file `.docx` · `.xlsx` · `.pdf`
2. Bản gốc lưu nguyên trạng, chỉ đọc (chmod 444) vào `source-of-truth/<loai>/<slug>/`
3. File làm việc `.md` / `.csv` sinh vào `prd/` (PRD) hoặc `other/`, có khối nguồn; không chắc là PRD → Claude hỏi
4. Ghi mục `sources.json` + 1 dòng `library.md` → tab Tổng quan thấy ngay khi tải lại trang
5. Ảnh tách ra `<slug>_assets/` → agent `img-webp` đưa vào kho Design System, link đổi sang `/assets/…`
6. `ws_check` sạch là xong
7. Kéo lại: bản gốc không đổi (so `sha256_goc`) → dừng. Đổi → sinh lại file làm việc, Claude báo đoạn khác nhau.
   File làm việc đã sửa tay → bản mới ra `<tên>.sync-<ngày>.md` cạnh đó, Claude gộp rồi xoá

Jira · Confluence · Slack: chưa có converter (connector chưa xác thực) — làm khi có nguồn đầu tiên.

## Skill · lệnh

- `context-sync` (`context/.claude/skills/`) — kéo / kéo lại tài liệu, đủ các bước trên
- `gdrive-sync` (tầng máy) — tool kéo Google; repo này gọi với `--root context/source-of-truth … --out context/<prd|other>`
- `xlsx-to-md` (tầng máy) — chuyển bảng tính sang `.md` / `.csv`
- `node scripts/ws.ts ws_check` — soát nội dung, khối nguồn, link gãy
