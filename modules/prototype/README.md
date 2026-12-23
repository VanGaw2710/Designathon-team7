<!-- 2026-12-13 — Tạo (plan-modules P1) · 2026-12-14 P13: màn TSX (screens/) + luồng mẫu mua-hang-mau-dmx -->

# modules/prototype/ — nơi dựng prototype

Mọi màn và luồng của dự án: file demo, khai báo luồng, ghi chú thiết kế, ảnh chụp tổng quan.
Đây là tầng 6 (Screen) và tầng 7 (Flow) của Design System 7 tầng. Xem trên tab **Flow viewer**.

> Ảnh Tổng quan luồng (`shots/`) nằm ở kho ảnh Design System: `modules/design-system/ds-dmx/assets/shots/<luồng>/`.

## Chứa gì

```text
modules/prototype/
├── flows/<luồng>/
│   ├── flow.md          khai luồng: title · group · source · docs · states[] (id · title · path · breakpoints)
│   │                    thân file = "Thông tin luồng" (panel phải ở Flow viewer)
│   └── notes/<màn>.json ghi chú thiết kế (mode Note)
├── flows/TEMPLATE.md    khung flow.md cho luồng mới (không hiện trên Flow viewer)
├── demos/<thư mục>/     prototype .html / .css / .js — mở qua /proto/… — KIỂU CŨ, giữ nguyên, KHÔNG thêm màn mới
├── screens/<tên>/       màn TSX dựng từ ds-dmx (P13) — kiểu chuẩn cho mọi màn mới
│   ├── index.tsx        'use client' · export default màn ({ state, query }) — import @dmx/foundation · recipes/ui · snowflake · templates · data
│   └── screen.md        kịch bản màn (khung dưới) — dữ liệu cho mode Dev / bàn giao (backlog B1)
└── .claude/skills/      flow-shots · image-gen
```

## Định dạng `flow.md`

```yaml
---
title: Thanh toán                    # tên luồng (side panel + breadcrumb)
group: Mua hàng                      # tuỳ chọn — gom luồng thành nhóm ở side panel
source: modules/prototype/demos/thanh-toan   # thư mục prototype trong repo, hoặc URL ngoài (chỉ xem)
docs: [prd, sas]                     # id trong context/library.md → "Tài liệu liên quan"
focus: [checkout-main]               # tuỳ chọn — data-id vùng chụp ảnh Tổng quan; không khai = cả trang
hidden: true                         # tuỳ chọn — ẩn khỏi side panel
last: true                           # tuỳ chọn — luôn xếp cuối
states:
  - id: chon-phuong-thuc
    title: "Chọn phương thức thanh toán"     # "Nhóm · màn" → gom màn theo nhóm con
    path: "modules/prototype/demos/thanh-toan/chon-phuong-thuc.html"   # cho phép ?query #hash
    breakpoints: [375, 1440]         # số đầu = khổ mặc định
    focus: []                        # tuỳ chọn — ghi đè focus của luồng
    desc: "AI kiểm tra chuyến, giải thích cước. Không chủ động nhắc CSKH."   # tuỳ chọn — mô tả bước (thẻ Mô tả bước)
    branch: "Khách chọn gì"          # tuỳ chọn — câu hỏi tại điểm rẽ (màn đi ra ≥ 2 hướng)
    figma: "1661:21836"              # tuỳ chọn — node Figma tham chiếu
---
## Luồng này là gì
## Mục tiêu
## Bối cảnh · yêu cầu
## Đi tiếp                           # tuỳ chọn — đường đi giữa các màn, KHÔNG hiện ở Thông tin luồng
- chon-phuong-thuc → xac-nhan
- xac-nhan → thanh-cong · Thanh toán được
- xac-nhan → that-bai · Ngân hàng từ chối · @btn-dat-hang
- that-bai → gio-hang/mac-dinh · Quay lại giỏ     ← màn ở luồng khác = <luồng>/<màn>
```

Thân file = panel "Thông tin luồng" (trừ mục `## Đi tiếp`).

**Đồ thị luồng** (plan-flow-graph, `src/lib/flow-graph.ts`): mỗi dòng `## Đi tiếp` = 1 đường `màn → màn đích · nhãn · @data-id chỗ bấm`.
Chỗ bấm mang data-id khác nhau theo khổ màn → `@a|b` (lấy bản đang hiện trọn trong khung). Bước trước của 1 màn = mọi đường trỏ vào nó (kể cả từ luồng khác) — không khai 2 chiều. Màn có ≥ 2 đường ra = điểm rẽ, ghi `branch` (câu hỏi).
Không có mục `## Đi tiếp` = chuỗi thẳng theo thứ tự `states`. ws_check: đích không có (lỗi) · màn không đường tới · điểm rẽ thiếu `branch` · `@data-id` không có trong màn HTML (nhắc).
Ghi bằng AI: `ws_flow_step` (desc · branch · figma · next) — luồng đang thẳng thì tự tạo mục, chép chuỗi thẳng cũ. Luồng mới: chép `flows/TEMPLATE.md`, hoặc nhờ AI (tool `ws_flow_state_add` tự tạo).

`path` của màn TSX = route `/s/<tên>` (+ `?state=<id trạng thái>`, `&id=…` khi màn nhận thêm query) — ws_check soát màn + trạng thái có thật.

## Màn TSX — `screens/<tên>/`

Màn = **Template + data chuẩn + vùng mở + nối màn kế**. Không chép tay giao diện, không tự định nghĩa component dùng lại (→ Snowflake).

- URL: `/s/<tên>?state=<id>` — route mỏng `src/app/(ds-dmx)/s/<tên>/page.tsx` SINH bởi `node modules/prototype/scripts/gen-screens.mjs` (KHÔNG sửa tay).
  Mỗi màn 1 route riêng → mỗi route chỉ nạp component màn đó dùng. Thêm / xoá / đổi `ten` của màn → chạy lại lệnh
- Chạy dưới root layout `(ds-dmx)`: token ĐMX, không CSS ZEN
- Luật import (máy kiểm `node modules/design-system/scripts/ds-tiers-check.mjs`, gắn `ws_check`): KHÔNG Recipe Structure · KHÔNG màn khác · KHÔNG ZEN · KHÔNG `@/…`
- Chuyển màn: Template gọi `onNavigate('#/pdp/<id>')` … → `next()` trong `index.tsx` đổi thành `/s/<màn kế>`; href không khớp = ở lại
- Vùng mở: `active={[id vùng]}` (bảng vùng: `ds-dmx/templates/_zone/zones.ts`) — vùng ngoài kịch bản đóng băng, vẫn thấy

```yaml
---
ten: Chi tiết tivi                  # tên màn — tiêu đề tab + mục lục DS › Screen
template: pdp-template              # thư mục trong ds-dmx/templates
data: [listing, index, home]        # file trong ds-dmx/data đang dùng
trang_thai:                         # phần tử đầu = mặc định (không ?state)
  - id: mac-dinh
    title: "Khách chưa đăng nhập"
  - id: da-dang-nhap
    title: "Đã đăng nhập"
---
## Mục tiêu          màn giải quyết gì · bước mấy / mấy của luồng nào
## Data chuẩn        lấy từ đâu trong @dmx/data, phần nào [Mock]
## Trạng thái màn    bảng trạng thái · URL · khác gì · vùng mở
## Tương tác         bảng Sự kiện · Kết quả · Màn kế
## Ngoại lệ          lỗi · rỗng · dữ liệu lạ · chỗ DS còn thiếu
## Nghiệm thu        tiêu chí kiểm cho QA / Dev
```

**Tạo màn mới — luôn bằng lệnh** (không chép tay): tool `ws_screen_add` (MCP) hoặc

```bash
node scripts/ws.ts ws_screen_add '{"name":"dmx-pdp-may-lanh","title":"Chi tiết máy lạnh","template":"pdp-template","states":[{"id":"mac-dinh","title":"Chưa đăng nhập"}],"flow":"mua-may-lanh","flowTitle":"Mua máy lạnh","group":"Mua hàng"}'
```

→ `index.tsx` theo khuôn của Template (data chuẩn giống `examples.tsx` của Template) + `screen.md` 6 mục trống + route `/s/<tên>`; có `flow` thì mỗi trạng thái
thành 1 màn của luồng. Sau đó: điền `screen.md` · chọn `ACTIVE` + `next()` · `npx tsc --noEmit` · `ws_check` (nhắc mục còn trống).
Khuôn: `src/lib/store/screen-scaffold.ts` — Template mới cần thêm khuôn (máy kiểm nhắc).

Luồng mẫu chuẩn (đã điền đủ, để tham khảo cách viết): `flows/mua-hang-mau-dmx/` — 4 màn `dmx-home` → `dmx-listing-tivi` → `dmx-pdp-tivi` → `dmx-cart`.

## App Việc Nhanh (HitoGo) — luồng thật của dự án

- Giao diện ở `viecnhanh-prototype/src` (Next app riêng, import alias `@vn/…`). Workspace phục vụ cùng origin qua route mỏng `src/app/(viecnhanh)/…`
  (chỉ `export { default } from '@vn/app/…'`) — sửa giao diện ở `viecnhanh-prototype/src`, KHÔNG ở route mỏng. Thêm trang mới → thêm route mỏng tương ứng
- `path` trong `flow.md` = route app + kịch bản dữ liệu: `?demo=<kịch bản>` (`guest` · `new` · `scanned` · `profile` · `sent` · `viewed` · `due` · `approved` · `offer` · `accepted` · `rejected` · `expired` — `SCENARIOS` trong `viecnhanh-prototype/src/lib/store.ts`)
  · `?sheet=` mở sẵn sheet (đăng nhập `zalo|line|phone` · JD `apply|path`) · HR `?mode=decline` · trạng thái màn `?state=loading|empty|offline|error` · danh sách việc `?view=map` · onboarding `?step=0..2` · Zalo OA `?scenario=…&to=…&rec=…`
- Trạng thái có sheet khai `focus: [sheet]` (sheet đang mở mang `data-id="sheet"`) — không khai thì ảnh Tổng quan mất sheet
- Đổi giao diện app → `node modules/prototype/scripts/flow-shots.ts <luồng> --force` (route app không có file để băm)

## Định dạng `notes/<màn>.json` (mode Note)

`{ "notes": [ { id (n1, n2…), title, sel (CSS selector trong prototype), tag, text, ctx, why, layout, states[], refs[] (id library.md), created, updated (YYYY-MM-DDTHH:mm) } ] }`
— JSON vì văn bản tự do. Ghi qua UI mode Note hoặc tool `ws_note`, không sửa tay khi dev đang mở màn đó.

## Trên giao diện

- `/flow/<luồng>` — Tổng quan bằng ảnh chụp; bấm đúp 1 ảnh để vào màn
- `/flow/<luồng>/<màn>` — 1 màn chạy thật, toolbar 4 mode: Default · Note · Comment · Dev selection

## Skill

| Skill | Ở đâu | Làm gì |
|---|---|---|
| `qc` | `.claude/skills/` gốc | Xử lý 1 lô ghi chú Comment (UI Annotate) — sửa, verify, commit |
| `ui-edit` | `.claude/skills/` gốc | Sửa nhỏ giao diện ở bất kỳ đâu — xác định file, giữ `data-id`, verify đúng khổ |
| `flow-shots` | module này | Chụp lại ảnh Tổng quan luồng |
| `image-gen` | module này | Tạo ảnh minh hoạ AI → kho ảnh |

## Lệnh

- `node scripts/ws.ts ws_screen_add '{…}'` — tạo màn TSX đúng khuôn (xem trên)
- `node modules/prototype/scripts/gen-screens.mjs` — sinh / dọn route `/s/<tên>` (sau khi xoá / đổi `ten` màn bằng tay)
- `node modules/prototype/scripts/flow-shots.ts [luồng] [--force]` — chụp ảnh Tổng quan (cần `npm run dev` ở 4190). Màn TSX: băm chỉ tính thư mục màn —
  sửa ds-dmx (Template / Snowflake / data) thì `--force`
- `node scripts/qc-verify.ts <url> --id <data-id>` — mở trang, đổi khổ, chụp, đọc console
- `node scripts/ws.ts ws_check` — soát `flow.md`, đường dẫn, ảnh cũ
