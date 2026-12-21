---
name: component-research
description: Research 1 UI component cụ thể (button, text field, badge, accordion, empty state...) — tìm SONG SONG trên Mobbin (search_screens, screen thật từ app production) và component.gallery (naming/aliases/variants/states/docs từ design system thật), kèm tóm tắt guideline UX/UI từ các link resources component.gallery gắn sẵn — rồi lưu vào tab Research của workspace (modules/research/items/<slug>.json), output là 1 trang report tổng hợp 4 câu hỏi designer + gallery ảnh. Dùng khi user yêu cầu tìm/research 1 component UI cụ thể trên Mobbin/component.gallery.
template: workspace@0.7
---

# Research 1 Component UI → tab Research

Research 1 component luôn gồm **2 việc làm song song, không phân chính/phụ**:
- **Mobbin** (`search_screens`, tên tool dạng `mcp__mobbin__*`) → screen thật trong context app production.
- **component.gallery** (`modules/research/scripts/component-gallery.mjs`) → naming/aliases/variants (tech)/states (features)/docs từ design system thật.

Không bên nào là fallback hay điều kiện của bên kia. Mobbin không có kết quả tốt → vẫn lấy component.gallery bình thường, và ngược lại. Thiếu 1 bên chỉ đơn giản là research đó không có phần đó, không phải lỗi cần xử lý. (Chỉ nói về kết quả search trống / lạc đề — còn Mobbin chưa authorize hoặc lỗi kết nối thì **dừng** theo «Trước khi chạy».)

Trước khi làm từ Bước 2 trở đi, đọc `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md` — có schema/quy ước chung (viết `modules/research/items/<slug>.json`, ảnh qua kho ảnh, `ws_check` & báo cáo). Các bước dưới đây chỉ nêu phần **khác biệt riêng cho Component**.

## Trước khi chạy

Kiểm session đã có tool Mobbin chưa (`search_flows` / `search_screens` — tên dạng `mcp__mobbin__*` hoặc `mcp__<id connector>__*`). Chưa có, hoặc Mobbin báo cần authenticate → **dừng**, báo user: "Mobbin chưa authorize — chạy `/mcp` để đăng nhập". **Không** search web thay thế, không trả lời từ trí nhớ. Lỗi giữa chừng (Mobbin lỗi, tải ảnh hỏng, `ws_check` báo lỗi) → đưa nguyên văn lỗi, nói đã xong tới bước nào, đề xuất cách xử lý. Phần tự bổ sung ngoài Mobbin (suy luận, kiến thức sẵn) → ghi rõ "ngoài data".

## Bước 1a — Search trên Mobbin

- `mcp__mobbin__search_screens` → `category: "component"`.
- Search cả `ios` lẫn `web` nếu user không chỉ định platform. Nếu user nêu tên app cụ thể, đưa vào query; nếu kết quả trả về app khác, search lại riêng cho từng app.
- Xem ảnh trả về để đánh giá đúng nội dung — không mô tả chỉ dựa trên metadata. Loại bỏ kết quả lạc đề.
- **Tải ngay mọi ảnh Mobbin chọn dùng về `modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/`** rồi `assets-add` để lấy link `/assets/…` trước khi viết data — link ảnh Mobbin hết ~4 tuần là 410 (cơ chế + lệnh xem mục «Ảnh» trong `_shared/RESEARCH-CONVENTIONS.md`). Riêng ảnh component.gallery giữ hotlink.

## Bước 1b — Search trên component.gallery (song song với 1a)

1. **Luôn tra bằng `find`, không đoán slug.** Site gộp nhiều tên vào một trang (Chip nằm trong Badge, Snackbar trong Toast, Stepper trong Progress indicator), gõ slug "chip" sẽ không thấy gì. Chạy từ thư mục gốc repo (cache nằm ở `.cache/component-gallery/`, đã gitignore — không bao giờ commit):
   ```bash
   node modules/research/scripts/component-gallery.mjs find <tên>
   ```
   Lệnh dò tên chính + tên gọi khác ở trang danh sách, rồi tên trong ví dụ của các trang đã cache; tự fetch (có cache) trang khớp và ghi kết quả vào `.cache/component-gallery/_find-<tên>.json`. Không thấy thì chạy lại với `--all` (tải đủ 60 trang một lần, ~2 phút) để dò tên trong ví dụ của mọi trang. Không tự thêm `--force` trừ khi user yêu cầu làm mới data.
2. Đọc `_find-<tên>.json`, mỗi trang khớp có `matchedBy`:
   - `tên chính` → trang là đúng component này, dùng cả trang như bình thường (`.cache/component-gallery/<slug>.json`).
   - `tên gọi khác` / `tên trong ví dụ` (có `warning`) → **trang gộp**. Chỉ dùng `matchedExamples` (ví dụ có tên khớp). Không lấy `prose`, `usage-guidelines`, `resources`, `featureFacets` của trang đó làm chuẩn cho component này: chúng viết cho tên chính (vd guideline Badge nói về badge tĩnh, áp cho chip bấm được sẽ sai). Ghi rõ trong `report.note` là dữ liệu lấy từ trang gộp nào.
3. Nếu `find` (cả `--all`) không thấy, bỏ qua bước này — chỉ dùng kết quả Mobbin, không phải lỗi.
4. Với trang đúng component (`tên chính`), đọc `.cache/component-gallery/<slug>.json`, lấy:
   - `aliases`, `nameDistribution` → các tên gọi khác của component này ở các design system khác nhau.
   - `techFacets`, `featureFacets` → biến thể tech/tính năng phổ biến (thống kê chéo nhiều design system, không phải props/states của 1 bản cụ thể).
   - `examples[]` có `screenshot` → dùng làm 1 section ảnh riêng (xem Bước 2).
   - `prose` — object `{ <sectionId>: <nội dung text> }`. Section quan trọng nhất: `usage-guidelines` (best practice) và `resources` (link docs/guideline ngoài, có cả với component không có bài viết sâu vd modal/badge/text-input/empty-state); ngoài ra có thể có `description`, `interactivity`, `styling`, `markup`, `footnotes`. Khi có nội dung: dùng làm đầu vào cho `report` (Bước 2) — **trích dẫn ngắn + luôn dẫn nguồn**, không copy nguyên đoạn dài (site không có LICENSE, chỉ dùng nội bộ làm tham chiếu).

### Bước 1b-2 — Tóm tắt guideline UX/UI từ resources (làm nếu `prose.resources` có link)

Đây là nguồn chính cho purpose/states/best-practice của report. **Chỉ chạy khi cache CHƯA có field `resourceSummaries`** (đã tóm rồi thì đọc lại, không fetch lại).

Trang gộp không có `resources` dành riêng cho component này → thay bằng docs gốc của các DS trong `matchedExamples` (field `url`), hỏi đúng 4 mục như dưới.

1. Chọn **6 link** từ `prose.resources` (hoặc `matchedExamples` nếu trang gộp), cần tối thiểu **3 link đọc được**:
   - Ưu tiên nguồn UX guideline: Balsamiq, Nielsen Norman Group, Open UI, UI Playbook, blog cá nhân của expert UX (vd adrianroselli.com, daverupert.com).
   - Bỏ link thư viện code (uiverse.io…), link dev/caniuse/css-tricks, Medium (thường 403).
2. WebFetch từng link với prompt chuẩn (thay `<tên component>`):
   > Bài viết về component `<tên>`. Tóm tắt bằng tiếng Việt theo đúng 4 mục: 1) Dùng để làm gì (purpose/use cases); 2) Khác gì so với component liên quan nếu bài có nhắc; 3) Liệt kê các state đúng tên từng state; 4) Best practice quan trọng nhất (3-6 gạch đầu dòng, cả về label/placeholder nếu bài nhắc). Mục nào không đề cập thì ghi rõ "không đề cập".
3. Link lỗi (404, 403, timeout, trang chỉ có khung JS không ra nội dung) → lấy link kế tiếp, và **ghi từng link chết** vào `report.note` + field `deadLinks` trong cache. Link rot trên component.gallery khá nhiều (thử chip: 2/5 link 404). Hết link mà chưa đủ 3 nguồn đọc được thì vẫn viết report, ghi rõ thiếu nguồn.
4. **Ghi kết quả vào cache** để lần sau không fetch lại — thêm field vào `.cache/component-gallery/<slug>.json`:
   ```json
   "resourceSummaries": [
     { "url": "https://balsamiq.com/...", "title": "Text Input Guidelines — Balsamiq",
       "summary": "…4 mục tiếng Việt đã tóm, giữ nguyên link ảnh nếu WebFetch trả về…" }
   ],
   "deadLinks": [{ "url": "https://…", "reason": "404" }]
   ```

## Bước 2 — Viết `modules/research/items/<slug>.json`

Dùng schema chung (`_shared/RESEARCH-CONVENTIONS.md`), `category: "component"`, thêm `tags`. Riêng cho Component:

- **Section Mobbin**: nhóm theo chủ đề/pattern, `layout: "grid"` (mặc định), `platform: "ios"|"web"`, không có `step`, `image` = link kho ảnh `/assets/<hash>-<cỡ>.webp` (từ `assets-add`), `sourceImage` = URL gốc từ MCP, `url` = `mobbin_url` của từng screen.
- **Section component.gallery** (nếu có data ở Bước 1b): section riêng, không trộn với Mobbin — `name: "Component Gallery — cách các design system khác gọi/thiết kế <tên>"`, `layout: "grid"`, mỗi item `platform: "cg"`, `app` = `designSystem`, `image` = `screenshot`, `url` = `url` (docs gốc design system). Chọn lọc examples nổi tiếng (Material, Carbon, GOV.UK, Polaris…) thay vì nhét cả 100 — toàn bộ đã có tại `sourceUrl`.
- **`taxonomy`** (nếu có data component.gallery): thêm field top-level ngang hàng `sections`:
  ```json
  "taxonomy": {
    "source": "component.gallery",
    "sourceUrl": "https://component.gallery/components/<slug>/",
    "aliases": ["Tag", "Label", "Chip"],
    "nameDistribution": { "Badge": 45, "Tag": 32 },
    "techFacets": { "React": 78, "Vue": 11 },
    "featureFacets": { "Code examples": 106, "Accessibility": 27 }
  }
  ```
  Field này **chưa có UI hiển thị riêng** trong trang research — phần hiển thị nằm trong `report.naming` (xem dưới), `taxonomy` chỉ lưu data thô đầy đủ.
- **`report`** — block tổng hợp theo **4 câu hỏi designer**, là đầu ra chính của component research. tab Research tự render block này lên trên các section ảnh:
  ```json
  "report": {
    "tldr": "1 câu tổng quát về component (được phép <b>đậm</b>, <code>code</code>)",
    "purpose":       { "items": [{ "text": "…", "src": "Balsamiq" }] },
    "differences":   { "rows": [{ "name": "Text area", "use": "đoạn dài nhiều dòng", "src": "Balsamiq" }],
                       "note": "Select/Combobox: không bài nào so sánh — cần nguồn khác" },
    "states":        { "rows": [{ "name": "Focus", "desc": "…", "src": "Balsamiq · UI Playbook" }],
                       "note": "Gộp + chuẩn hoá tên state từ 2 nguồn" },
    "naming":        { "headline": "72 design system gọi component này bằng 14 tên",
                       "bars": [{ "name": "Input", "count": 26 }],
                       "camps": [{ "name": "“Text field”", "ds": "Material · Atlassian · Polaris" }],
                       "advice": "nên dùng tên nào vì sao" },
    "bestPractices": [{ "group": "Label & placeholder",
                        "items": [{ "text": "…", "src": "UI Playbook" }] }],
    "note": "gaps/thiếu nguồn gì, nguồn nào bị bỏ (403)…"
  }
  ```
  Quy tắc viết report:
  - **Mỗi fact phải có `src`** (tên nguồn: "Balsamiq", "UI Playbook", "component.gallery"…). Không có nguồn → không đưa vào, hoặc ghi rõ trong `note` là suy luận.
  - **States**: gộp chuẩn hoá từ nhiều nguồn (vd Balsamiq nói Normal/Focus/Disabled, UI Playbook nói đủ 6) thành 1 danh sách dùng tên tiếng Anh chuẩn (Default, Hover, Focus, Active, Error, Disabled, Read-only…).
  - **Naming**: `bars` = top phân bố tên từ `nameDistribution` (gộp biến thể viết hoa/thường rõ ràng, hàng cuối có thể là "còn lại N biến thể"); `camps` = synthesize nhóm design system theo tên họ gọi (đọc `examples[]`) — insight quan trọng nhất cho designer.
  - **Điểm trống ghi thật** "không đề cập" — không bịa.
  - `tldr` là chuỗi HTML duy nhất được viết tay (cho phép thẻ đơn giản); mọi text khác được escape bởi renderer.
- **`sources`** — footer nguồn & phương pháp:
  ```json
  "sources": [
    { "label": "component.gallery — <tên>", "url": "https://component.gallery/components/<slug>/", "note": "72 ví dụ, cache 2026-09-22" },
    { "label": "Balsamiq — Text Input Guidelines", "url": "https://…", "note": "tóm tắt bằng máy từ bài gốc (Tess Gadd)" }
  ]
  ```

## Bước 3–4 — Kiểm tra & báo cáo

Theo `_shared/RESEARCH-CONVENTIONS.md`. Riêng cho Component:
- Trang tự render từ JSON — `report` và `sources` tự hiển thị, không có HTML để sinh, không có `index.html` để đăng ký.
- Chạy `node scripts/ws.ts ws_check` (chỉ kiểm); còn lỗi `error` của file research thì sửa JSON rồi chạy lại. Tự kiểm thêm: `report` có đủ purpose/differences/states/naming (trừ khi component.gallery không có gì — khi đó vẫn giữ report với các mục có được + `note` giải thích), mọi `src` khớp tên nguồn trong `sources`.
- Báo cáo cuối: kèm đường xem `http://localhost:<port>/research/<slug>` (port ở script `dev` trong `package.json`); nêu `aliases`/`nameDistribution` (các tên gọi khác của component), tóm tắt `report.states` + `prose["usage-guidelines"]` nếu có, liệt kê nguồn từ `resourceSummaries` kèm `sourceUrl`.

## Lưu ý riêng

- component.gallery luôn gộp chung 1 entry với Mobbin cho cùng 1 component (không tách thành research/entry riêng).
- Repo gốc component.gallery không có LICENSE → chỉ dùng nội bộ để research, luôn giữ link `sourceUrl`/`url` về nguồn, screenshot chỉ hotlink chứ không mirror. Tương tự với các bài UX guideline: chỉ lưu **tóm tắt** + link gốc vào `resourceSummaries`, không copy nguyên văn.
- Không dùng `modules/research/scripts/component-gallery.mjs to-data` — lệnh demo (ghi ra `.cache/component-gallery/sample-output/`, không thuộc workflow). Skill chỉ dùng `fetch` + đọc thẳng `cache/<slug>.json`.
