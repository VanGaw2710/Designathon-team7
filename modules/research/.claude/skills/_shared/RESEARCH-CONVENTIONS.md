# Quy ước chung: research UI (Mobbin / component.gallery / web MWG)

File này **không phải 1 skill** (không có frontmatter `name`/`description`) — không tự invoke, chỉ đọc khi một skill khác (`component-research`, `flow-research`, `flow-review`, `mwg-baseline`, `ux-eval`) trỏ bạn tới đây. Mục đích: gom phần dùng chung để không lặp và không lệch quy ước theo thời gian.

## Nguồn sự thật và trang hiển thị

- **Nguồn sự thật** = `modules/research/items/<slug>.json` (1 file / 1 mục research).
- **Trang hiển thị** = tab **Research** của workspace, tự render từ JSON: `http://localhost:<port>/research/<slug>` (`<port>` lấy từ script `dev` trong `package.json`, template mặc định 4190). Không có file HTML sinh ra, không có `index.html`, không phải đăng ký ở đâu: tab đọc thẳng thư mục `modules/research/items/`.
- Ghi data không cần chạy dev server. Chỉ cần server khi muốn xem trang.
- Sửa data sau này = sửa JSON, tải lại trang.

## Trước khi chạy: kiểm tool Mobbin (áp cho skill dùng Mobbin)

Skill nào cần Mobbin (`component-research`, `flow-research`, `ux-eval` khi cần ref ngoài) phải kiểm trước: session đã có tool Mobbin chưa — `search_flows` / `search_screens`, tên dạng `mcp__mobbin__*` hoặc `mcp__<id connector>__*`.

- Chưa có tool, hoặc Mobbin báo cần authenticate → **dừng**, báo user: "Mobbin chưa authorize — chạy `/mcp` để đăng nhập". **Không** chuyển sang search web thay thế, không trả lời từ trí nhớ.
- Lỗi giữa chừng (Mobbin lỗi, tải ảnh hỏng, script crawl lỗi, `ws_check` báo lỗi) → đưa **nguyên văn lỗi**, nói đã làm xong tới bước nào, đề xuất cách xử lý. Không tự đổi cách làm.
- Riêng component.gallery không có component đó thì không phải lỗi (xem `component-research`).
- Phần nào tự bổ sung ngoài Mobbin (suy luận, kiến thức sẵn) → ghi rõ là **"ngoài data"**, không trộn với dẫn chứng có ảnh.

## 5 loại mục (`category`)

| `category` | Là gì | Nguồn / tool | Prefix title | Skill |
|---|---|---|---|---|
| `component` | 1 component UI (badge, dropdown…) | Mobbin `search_screens` + component.gallery | `UI Refs:` | `component-research` |
| `flow` | Hành trình nhiều bước, mỗi flow 1 section `layout: "flow"` | Mobbin `search_flows` | `Flow Refs:` | `flow-research` |
| `screen` | 1 màn hoặc 1 trạng thái (home, loading, empty, lỗi…), gom theo kiểu màn, `layout: "grid"` | Mobbin `search_screens` | `Screen Refs:` | `flow-research` (chế độ màn) |
| `baseline` | Hiện trạng UI của TGDĐ / ĐMX / TopZone và đối thủ VN (CellphoneS, FPT Shop) — mốc để so | Crawl web thật | `Hiện trạng:` | `mwg-baseline` |
| `report` | Báo cáo thuần chữ + bảng (research tài liệu, đề xuất hệ thống — vd thang chữ). Không có ảnh: `sections: []`, thân markdown ở file `items/<slug>.md`, JSON ghi `"doc": "<slug>.md"` (thêm 2026-12-20) | Web / tài liệu DS | `Báo cáo:` | (viết tay hoặc Codex) |
| `case` | 1 bài toán thiết kế: gom hiện trạng + đối thủ + ref Mobbin, đánh giá từng ảnh theo rule NN/g, ra đề xuất cho designer. Ảnh có `id` R1…, khối `brief` + `evaluation` | Ảnh các mục khác + Mobbin | `Case:` | `ux-eval` |

Đánh giá UX (khối `review`) không phải loại riêng — gắn thêm vào mục `flow`/`screen` đã có, skill `flow-review`.

## Schema `modules/research/items/<slug>.json` (khung chung — skill gọi bạn tới đây sẽ nói field riêng)

```json
{
  "slug": "<slug>",
  "date": "<YYYY-MM-DD hôm nay>",
  "category": "component" | "flow" | "screen" | "baseline" | "case",
  "tags": ["<chủ đề>", "..."],
  "title": "UI Refs: <Tên>" | "Flow Refs: <Tên>" | "Screen Refs: <Tên>" | "Hiện trạng: <Tên>" | "Case: <Tên>",
  "subtitle": "Nguồn: ... — <mô tả ngắn>. Bấm ảnh để copy, bấm link để xem bản gốc.",
  "sections": [
    {
      "name": "<tên section>",
      "layout": "flow" | "grid",
      "items": [
        { "app": "...", "platform": "ios|web|cg", "step": 1, "image": "/assets/<hash>-<cỡ>.webp", "sourceImage": "<URL ảnh gốc Mobbin>", "url": "<source_url>" }
      ]
    }
  ]
}
```

Quy tắc chung:
- `slug`: kebab-case ngắn gọn; tên file = `<slug>.json`.
- `tags`: 1–4 chủ đề tiếng Việt viết thường, **dùng lại tag đã có** trước khi đặt tag mới — liệt kê tag đang dùng bằng `grep -h '"tags"' modules/research/items/*.json` hoặc xem cột lọc tag ở tab Research. Vd `ai`, `tìm kiếm`, `bản đồ`, `ô sản phẩm`, `menu`.
- Mỗi nguồn (Mobbin / component.gallery / web MWG) luôn nằm trong section riêng — **không trộn items khác nguồn vào cùng 1 section**.
- **Ảnh Mobbin BẮT BUỘC tải về repo** (link short `mobbin.com/api/mcp/short/…` hết ~4 tuần là 410 Gone — cả kho cũ từng chết ảnh vì hotlink). Xem mục «Ảnh» dưới đây.
- `platform` phải khớp đúng nguồn: `ios`/`web` = Mobbin, `cg` = component.gallery, `tgdd`/`dmx`/`tz` = web MWG, `cps`/`fpt` = CellphoneS / FPT Shop (crawl, ảnh tự chụp), `ir` = trang Quan hệ nhà đầu tư / dịch vụ cổ đông — IR của doanh nghiệp niêm yết, cổng đại lý đăng ký (registrar), cổng ĐHĐCĐ trực tuyến, trang app IR trên store (ảnh tự chụp bằng playwright-core, `url` = trang gốc).
- URL nguồn (`url` = `mobbin_url` / docs gốc design system) giữ nguyên — link trang không hết hạn, chỉ ảnh mới hết hạn.
- Field riêng theo loại research: `component-research` có thêm `report` + `sources` + `taxonomy`; `flow-review` thêm `review`; `ux-eval` thêm `brief` + `evaluation`. Schema chi tiết nằm trong skill tương ứng.

## Ảnh — tải về repo (BẮT BUỘC với Mobbin)

Link ảnh Mobbin từ MCP là **link tạm, hết ~4 tuần trả 410 Gone** → lúc research, tải ảnh về ngay. Ảnh đi qua kho ảnh của workspace (`modules/design-system/scripts/assets-add.mjs`), không để thẳng trong `modules/research/items/`.

1. Tải vào chỗ chờ (đã gitignore), theo thứ tự section → item:
   ```bash
   mkdir -p modules/design-system/ds-dmx/assets/store/inbox/research/<slug>
   curl -sL -o modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/01.webp "<image_url>"
   ```
2. **Verify**: `file modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/*.webp` — mọi file phải là `Web/P` hoặc image, dung lượng > 0. File nào là text/HTML (410, lỗi) → search lại lấy ảnh khác hoặc bỏ item, không để ảnh chết vào data.
3. Đưa vào kho ảnh:
   ```bash
   node modules/design-system/scripts/assets-add.mjs modules/design-system/ds-dmx/assets/store/inbox/research/<slug> --base modules/design-system/ds-dmx/assets/store/inbox
   ```
   Script in mỗi dòng `<link>\t<from>` — `<link>` dạng `/assets/<hash>-<cỡ>.webp`, `<from>` = `research/<slug>/NN.webp`. Ảnh trùng nội dung → cùng 1 link (bình thường).
4. Trong `modules/research/items/<slug>.json`:
   - `image` = `<link>` vừa in ra (map theo tên file `NN.webp` ở cột `<from>`).
   - `sourceImage` = URL ảnh gốc trả về từ MCP (để dẫn nguồn / tìm lại).
   - `url` = `mobbin_url` của screen/flow (link trang, không hết hạn).
5. Ghi xong JSON → **xoá thư mục** `modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/` (ảnh đã nằm trong kho).
6. Ảnh component.gallery (`platform: "cg"`) **giữ hotlink** `screenshot` gốc — link ổn định, và etiquette crawl với site không LICENSE là không mirror.
7. Ảnh đã có trong kho (từ mục research khác) → **dùng lại `image` của mục đó**, không tải lại.

Script `modules/research/scripts/mwg-cards.mjs` / `mwg-pdp.mjs` tự làm bước 3–5 cho ảnh chụp web MWG.

## Khối `review` (đánh giá UX — skill `flow-review`)

Gắn vào `modules/research/items/<slug>.json` của mục `flow` hoặc `screen`, render TRÊN các section ảnh.

```json
"review": {
  "tldr": "1 đoạn HTML ngắn: mấy trường phái, điểm đáng học nhất, cần tránh gì",
  "goal":   { "intro": "…", "rows": [{ "flow": "<tên section>", "entry": "…", "exit": "…", "note": "…" }] },
  "camps":  { "items": [{ "name": "…", "apps": "…", "desc": "…", "tradeoff": "…" }] },
  "states": { "rows": [{ "state": "…", "desc": "…", "refs": [REF] }] },
  "good":   { "items": [{ "text": "…", "refs": [REF], "linkLabel": "NN/g — …", "linkUrl": "https://…" }] },
  "avoid":  { "items": [ …như good… ] },
  "ideas":  { "items": ["ý không có dẫn chứng trong ảnh"] },
  "note": "giới hạn của data"
}
```

- `REF` = `{ "section": "<tên section bỏ đuôi (N bước)>", "step": 2 }` hoặc `"steps": [1, 2]`. Mỗi ref render thành chip ảnh bấm được — ref sai tên section/step thì chip hiện «missing», `ws_check` sẽ báo.
- Ý `good`/`avoid` **bắt buộc có `refs`**. Ý không chỉ ra được ảnh nào → đưa vào `ideas`.
- Mục `screen` không có `step` → khi viết review cho mục `screen`, đánh `step` 1..N trong từng section trước để chip trỏ được.
- Mẫu đầy đủ: lấy 1 mục `flow` đã có `review` trong `modules/research/items/` (nếu thư mục còn trống thì làm theo schema trên).

## Kiểm tra & báo cáo

1. Chạy `node scripts/ws.ts ws_check` — kiểm toàn bộ `context/` + `modules/`, trong đó có file research: JSON hợp lệ, field bắt buộc, `category`/`platform` hợp lệ, ảnh tồn tại, chip `refs` trong review trỏ đúng ảnh, `evaluation.rulesUsed` khớp rule đã dùng. `ws_check` **chỉ kiểm, không sửa, không sinh HTML**. Còn lỗi mức `error` của file research → sửa JSON, chạy lại tới khi sạch. (Lỗi ở file ngoài `modules/research/items/` không thuộc việc của research — báo user.)
2. Báo cáo cho user: liệt kê file đã tạo/sửa, tóm tắt từng section (nguồn, số lượng, điểm đáng chú ý), kèm link gốc từng nguồn đã dùng và đường xem trang: `http://localhost:<port>/research/<slug>`.

## Lưu ý chung

- Ngôn ngữ nội dung (title, subtitle, section name, báo cáo): tiếng Việt, giữ nguyên tên app/component/flow gốc tiếng Anh.
- Nếu research trùng chủ đề với mục đã có trong `modules/research/items/`, hỏi user muốn cập nhật mục cũ hay tạo mới trước khi ghi đè.
- Kết quả lạc đề nhưng đáng tham khảo (app tương tự) → nhắc trong báo cáo, không tự ý thêm vào mục trừ khi user muốn.
- Pinterest đã ngừng dùng trong workflow này — không tự ý dùng lại.
