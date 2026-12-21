<!-- 2026-12-13 — Tạo (plan-modules P1). 2026-12-13 — P7: đủ định nghĩa 7 tầng · cây quyết định · luật import · chuẩn 1 component. 2026-12-14 — plan-zen Z1–Z2: ZEN Kaiz cùng 7 tầng -->

# modules/design-system/ — Design System

Component, token, tài liệu và **toàn bộ ảnh** của repo. Xem trên tab **Design System** (dropdown thư viện góc trên phải: ĐMX mặc định).

> Cả 2 DS cùng khung 7 tầng: ĐMX (plan-modules P7–P14) · ZEN Kaiz (plan-zen Z2, 2026-12-14). Định nghĩa §A–§D dưới đây áp cho cả hai.

## Chứa gì

```text
modules/design-system/
├── libraries.json     danh sách thư viện ở dropdown: ĐMX (mặc định) · ZEN Kaiz · iOS
├── ds-dmx/            DS thật của ĐMX — 7 tầng (xem ds-dmx/README.md)
│   ├── tokens/        T1 Token
│   ├── foundation/    T2 Foundation
│   ├── recipes/       T3 Recipe — ui/ · structure/
│   ├── snowflake/     T4 Snowflake — theo ngữ cảnh
│   ├── templates/     T5 Template
│   ├── data/          content thật dùng cho docs + màn
│   ├── docs/          trang docs chung + bảng example sinh tự động
│   └── assets/        ẢNH MẶC ĐỊNH: store/ (kho băm, /assets/…) · shots/ · brands/ · media/
└── zen-kaiz/          DS dựng khung workspace — sở hữu ở đây (D3''), 7 tầng như ĐMX (xem zen-kaiz/README.md)
    ├── tokens/        T1 Token — tokens.css · zen-base.css
    ├── foundation/    T2 Foundation (30)
    ├── recipes/       T3 Recipe — ui/ (7) · structure/ (4)
    ├── snowflake/ · templates/   T4 · T5 (trống)
    ├── lib/           cn · motion · tones
    ├── docs/          trang Bắt đầu · Foundation (.md + examples/) · khung docs · data/*.generated.ts
    └── assets/        ảnh demo docs — URL /zen/…
```

T6 Screen và T7 Flow nằm ở `modules/prototype/` (Q4).

## Trên giao diện

- `/design-system/ds-dmx/<tầng>/<tên>` — tab DS › ĐMX: mục lục 7 tầng + trang component khung docs ZEN (3 tab), demo ĐMX trong iframe `/ds/dmx-preview/…`
- `/design-system/ds-dmx/introduction` — Giới thiệu + cách dùng với AI · `/design-system/ds-dmx/tokens` — bảng token · `/design-system/ds-dmx/llms.txt` — chỉ mục cho AI
- `/ds/dmx/…` — link cũ, chuyển hướng về `/design-system/ds-dmx/…`
- `/design-system/zen-kaiz/<trang>` — tài liệu ZEN (khung workspace)
- `/design-system/asset` — lưới icon · ảnh · font theo DS, bấm ô để chép
- `/ds-preview/<thư viện>/<trang>` — khung preview component ZEN (nhúng trong trang tài liệu)
- `/ds-assets/<ds>/<đường dẫn>` — 1 ảnh trong `<ds>/assets/` (`/zen/…` = `/ds-assets/zen-kaiz/…`)

## Lệnh

- `node modules/design-system/scripts/assets-add.mjs <file|thư mục>` — thêm ảnh vào kho (webp 3 cỡ, SVG giữ nguyên) → in link để dán
- `node modules/design-system/scripts/gen-ds-registry.mjs` — sinh lại bảng example + demo / props ĐMX, registry docs ZEN sau khi sửa `examples.tsx`, sửa prop component ĐMX, sửa `doc.md` ZEN
- `node modules/design-system/scripts/ds-tiers-check.mjs` — soát luật tầng ĐMX + ZEN (import · `doc.md` · examples · registry) — cũng chạy trong `ws_check`
- `node modules/design-system/scripts/img-webp.mjs --check` — soát luật ảnh
- `node modules/design-system/scripts/ds-guide-check.mjs` — soát hướng dẫn AID (khoá `aid_*` trong `doc.md` ZEN)

---

## §A — Định nghĩa 7 tầng

Mỗi tầng: là gì · ví dụ ĐMX · điều kiện đặt (phải đủ) · không được · thư mục + alias. Nguồn: ảnh "Cấu trúc AI Design System" (AID1 Lesson 7) + Q3 · Q4 user chốt 2026-12-13.

**ZEN Kaiz** (plan-zen Z2) dùng đúng định nghĩa này: thay `ds-dmx/` bằng `zen-kaiz/`, alias `@dmx/…` bằng `@zen/…`. Khác: `zen-kaiz/lib/` (cn · motion · tones) đứng ngang Token;
T6 Screen · T7 Flow của ZEN = chính các trang app workspace; `doc.md` ZEN có thêm khoá trang docs + `aid_*` (`zen-kaiz/README.md`).

### T1 · Token
- **Là gì:** giá trị thiết kế có tên — màu, khoảng cách, chữ, bo góc, đổ bóng, chuyển động, z-index, breakpoint. Không phải component
- **3 lớp:** primitive (giá trị thô, vd thang màu Tailwind) → theme (mỗi brand / chế độ sáng–tối 1 mode; hiện chỉ ĐMX) →
  semantic (tên theo vai trò: `bg` · `object` · `border` · `text` · `space` · `radius` · `shadow` · `motion` · `font`)
- **Nhóm utility:** đủ thang màu 50–700, cho AI vẽ khi không có màu global / brand phù hợp (tên cụ thể chốt ở backlog B2)
- **Trang tài liệu token** (Màu · Chữ · Khoảng cách · Đổ bóng) thuộc tầng này (Q3)
- **Điều kiện đặt:** là 1 giá trị đơn, có tên, dùng lại ≥ 2 chỗ hoặc là quyết định thương hiệu
- **Không được:** chứa logic; tham chiếu component
- **Luật dùng:** component chỉ dùng **semantic**; không dùng primitive, không hex / px. Dùng utility phải ghi lý do trong doc của component
- **Ai sửa:** tạm không khoá — 1 người sửa (Q2). Đổi giá trị màu là việc riêng (B2), hỏi trước
- **Thư mục:** `ds-dmx/tokens/` · alias `@dmx/tokens`

### T2 · Foundation (= "Design system base" trong ảnh — Q3)
- **Là gì:** component gốc + quy tắc nền **không đổi theo brand**
- **Ví dụ:** Button · IconButton · Badge · Icon · TextField · Checkbox · Radio · Switch · Tabs · Dialog · BottomSheet · Tooltip · Skeleton;
  quy tắc lưới, hệ icon, chuyển động, a11y
- **Điều kiện đặt (đủ cả 4):**
  1. không biết brand — đổi brand chỉ cần đổi mode theme của token
  2. không mang nghiệp vụ, không chữ nghiệp vụ ("Mua ngay", giá…)
  3. API theo prop chuẩn: `variant` · `size` · `tone` · trạng thái
  4. chỉ dùng semantic token
- **Không được:** logo, ảnh, data thật; import tầng trên
- **Thư mục:** `ds-dmx/foundation/<tên>/` · `@dmx/foundation/<tên>`

### T3a · Recipe — UI component
- **Là gì:** component gốc **đã gắn vai trò + option chọn sẵn**
- **Ví dụ:** `BuyButton` (Button primary lớn + icon giỏ) · `DeliveryBadge` (Badge + icon xe) · `PriceTag` · `PromoChip`
- **Điều kiện đặt:**
  1. dựng từ Foundation
  2. tên nói vai trò
  3. dùng được ở nhiều ngữ cảnh, không gắn 1 màn
  4. **bày đủ mọi trường hợp** trong `examples.tsx`: ma trận variant × size × trạng thái × có / không icon…
- **Không được:** data thật cụ thể (tên SP thật); khung nhiều slot (→ Structure)
- **Thư mục:** `ds-dmx/recipes/ui/<tên>/` · `@dmx/recipes/ui/<tên>`

### T3b · Recipe — Structure component
- **Là gì:** **khung layout có slot**
- **Ví dụ:** vertical card · horizontal card · list row · section (tiêu đề + nội dung + xem thêm) · rail cuộn ngang · grid 2–5 cột · khung sheet
- **Điều kiện đặt:** chỉ sắp xếp slot (media · title · meta · price · actions…); không màu nghiệp vụ, không content; nhận slot qua props / children
- **Không được:** dùng thẳng lên Screen — Screen dùng qua Snowflake / Template
- **Thư mục:** `ds-dmx/recipes/structure/<tên>/` · `@dmx/recipes/structure/<tên>`

### T4 · Snowflake
- **Là gì:** component **gắn ngữ cảnh cụ thể**, mang **content thật**, biết dùng khi nào
- **Ngữ cảnh ĐMX** (= tên thư mục): product · buybox · promo · cart · checkout · order · listing · home · assistant · review · auth…
- **Điều kiện đặt (đủ cả 4):**
  1. thuộc đúng 1 context
  2. có data mẫu thật
  3. doc có "Khi nào dùng / Không dùng"
  4. dựng từ Recipe (UI + Structure) + Foundation
- **Được tạo thoải mái**, không cần duyệt, khi đủ 4 điều kiện — tạo mới để `muc: nhap` tới khi user chốt
- **Không được:** tạo token mới; sửa Recipe / Foundation cho vừa (→ ghi đề xuất); import vòng giữa các snowflake
- **Doc theo khung S1–S8** (phạm vi · cấu tạo · dữ liệu vào · trạng thái · sự kiện · bố cục & a11y · ca kiểm · phiên bản) — dùng lại khung `setup-snowflake`
- **Thư mục:** `ds-dmx/snowflake/<context>/<tên>/` · `@dmx/snowflake/<context>/<tên>`

### T5 · Template
- **Là gì:** **màn mẫu general có slot** — home · listing · pdp · cart · chat · menu · account
- **Điều kiện đặt:** bố cục cả màn dùng lại cho nhiều màn; vùng nội dung = slot; không kịch bản, không data chuẩn cố định (data mẫu chỉ để xem docs)
- **Dựng từ:** Structure + Snowflake + Recipe UI + Foundation
- **Thư mục:** `ds-dmx/templates/<tên>/` · `@dmx/templates/<tên>`

### T6 · Screen (Q4 = A)
- **Là gì:** **màn có kịch bản + data chuẩn** — 1 màn cụ thể ở 1 trạng thái (vd "PDP tivi — hết hàng")
- **Điều kiện đặt:** thuộc 1 kịch bản ghi ở `screen.md`; data lấy từ bộ data chuẩn; import thẳng Foundation · Recipe UI · Snowflake · Template
- **Không được:** import Structure trực tiếp; tự định nghĩa component dùng lại (→ hạ xuống Snowflake)
- **Thư mục:** `modules/prototype/screens/<tên>/` (dựng ở P13)

### T7 · Flow (Q4 = A)
- **Là gì:** **nhiều Screen nối theo 1 kịch bản** (vd mua hàng: home → listing → pdp → giỏ → thanh toán)
- **Điều kiện đặt:** ≥ 2 screen; kịch bản chuyển màn (hành động → màn kế, điều kiện rẽ nhánh) ghi ở `flow.md`
- **Hiển thị:** Flow viewer; mode Dev = bàn giao cho Dev (mở rộng ở B1)
- **Thư mục:** `modules/prototype/flows/<luồng>/` — nhóm luồng ghi bằng frontmatter (không thêm cấp thư mục → URL `/flow/<luồng>` giữ)

---

## §B — Cây quyết định đặt 1 component mới

Hỏi lần lượt, gặp "có" đầu tiên thì dừng:

1. Là 1 giá trị (màu, số, font), không phải UI? → **Token**
2. ≥ 2 màn nối theo kịch bản? → **Flow**
3. 1 màn có kịch bản + data chuẩn? → **Screen**
4. Bố cục cả màn dùng lại, vùng nội dung là slot? → **Template**
5. Gắn 1 ngữ cảnh nghiệp vụ, mang content thật? → **Snowflake/<context>**
6. Khung bố cục có slot, không màu nghiệp vụ, không content? → **Recipe Structure**
7. Component gốc đã gắn vai trò + preset, dùng ở nhiều ngữ cảnh? → **Recipe UI**
8. Không vai trò nghiệp vụ, không biết brand? → **Foundation**

Không trả lời được → hỏi user, ghi lý do chọn tầng vào `doc.md` (`ly_do_tang`).

---

## §C — Luật import

Một chiều từ dưới lên; cùng tầng import nhau được nhưng không vòng.

| Tầng | Được import | Cấm |
|---|---|---|
| Token | — | mọi thứ |
| Foundation | Token | Recipe trở lên · asset brand · data |
| Recipe UI · Structure | Token · Foundation · Recipe khác | Snowflake trở lên |
| Snowflake | Token · Foundation · Recipe · Snowflake khác | Template trở lên |
| Template | Token · Foundation · Recipe · Snowflake | Screen · Flow |
| Screen | Token · Foundation · Recipe UI · Snowflake · Template · data chuẩn | **Recipe Structure** · Screen khác |
| Flow | Screen (qua `flow.md`) | — |

Luật chung: ĐMX không import ZEN (`@zen/…`) và ngược lại · không import brand khác · khung app (`zen-kaiz/snowflake/workspace`, trước là `src/components/workspace`) không import ds-dmx
(trừ route docs / preview của DS: `src/app/(ds-dmx)/`). `data/` chỉ Snowflake · Template · Screen được dùng.

Máy kiểm: `node modules/design-system/scripts/ds-tiers-check.mjs` (lõi `src/lib/store/ds-tiers.ts`, chung với `ws_check`) — báo `file:dòng`.

---

## §D — Chuẩn 1 component

```text
<tầng>/<tên>/            vd ds-dmx/recipes/ui/delivery-badge/
├── index.ts             export công khai
├── <Tên>.tsx            code
├── examples.tsx         demo — Recipe UI phải bày đủ mọi trường hợp
└── doc.md               frontmatter + hướng dẫn
```

`doc.md` frontmatter (khoá bắt buộc: `ten` · `tang` · `vai_tro` · `muc`; `context` bắt buộc với snowflake):

```yaml
---
ten: DeliveryBadge
tang: recipe-ui          # foundation · recipe-ui · recipe-structure · snowflake · template
context:                 # chỉ snowflake — trùng tên thư mục context
vai_tro: Nhãn thời gian giao hàng
khi_dung: …
khong_dung: …
trang_thai: [mac-dinh, nhanh-2h, het-slot]
data_id: delivery-badge
muc: chot                # nhap · chot — snowflake tạo mới để nhap tới khi user chốt
ly_do_tang: …            # khi tầng không hiển nhiên
nguon: DMX-DS-new@<commit> molecules/DeliveryBadge   # chép từ đâu (Đợt B)
khong_data_ds: …        # chỉ khi cố ý không gắn data-ds (vd Icon: hàng trăm glyph) — ghi lý do
---
```

**`data-ds` — tên component trên DOM.** Gốc của mỗi component gắn `data-ds="<ten>"` (mọi nhánh `return`). Inspect của Flow viewer đếm "comp DS" và mode Dev
(backlog B1) tra ngược component → tầng → trang docs bằng thuộc tính này — chạy cả bản build (không dò React). Gốc là component khác (Snowflake bọc
`Section` / `BottomSheet`…) → truyền `dataDs="<ten>"`; component nền hay làm gốc (`Section` · `ProductGrid` · `HorizontalCard` · `TextField` ·
`BottomSheet` · `Popup` · `ResponsiveSheet`) nhận prop `dataDs`, mặc định tên mình. `ds-tiers-check` báo component thiếu.

`examples.tsx`: mỗi export (`export function Demo…`) = 1 khối trên trang docs, tên hiển thị = tên hàm bỏ `Demo`. Thêm / xoá file `examples.tsx`
→ chạy `node modules/design-system/scripts/gen-ds-registry.mjs` (máy kiểm báo khi bảng lệch).
