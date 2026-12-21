---
name: uxw-write
description: Viết hoặc soát UX writing (microcopy — nút, nhãn, lỗi, toast, trạng thái trống, khuyến mãi, push / SMS / email…) theo bộ luật của domain + sub-domain — nạp đúng luật bằng uxw_context, viết, soát máy bằng uxw_lint, trả bảng kèm mã luật; góp ý của user biến thành luật mới có nguồn. Trigger khi user nói "viết copy", "viết chữ cho màn / nút / popup…", "đặt tên nút", "viết thông báo lỗi", "soát chữ", "review copy", "chữ này ổn chưa", đưa Figma / ảnh màn / prototype kèm yêu cầu về chữ, hoặc gõ /uxw-write.
---

# uxw-write — viết / soát chữ theo luật, không theo cảm tính

> Luật nằm ở `modules/ux-writing/` (khuôn: `.claude/rules/writing.md`), xếp 3 tầng: nền → domain → sub-domain. KHÔNG đọc rải từng file — gọi `uxw_context`, nó gộp đúng các tầng, đúng thứ tự ưu tiên.
> Tool: `node modules/ux-writing/scripts/uxw.ts <tool> '<json>'`.
> User muốn tự làm trên web: tab UX Writing → **Sửa chữ** (`/writing/lint`, chạy ở `npm run dev`) — dán chữ → Sửa theo luật (AI viết lại + chỉ lỗi kèm mã) → góp ý → Sửa lại / Ghi thành luật.
> Lời dặn AI của trang đó: `src/writing/rewrite/prompt-fix.md` (sửa chữ) · `prompt-rule.md` (góp ý → 1 luật). Sửa 2 file = đổi cách web chạy, giữ nguyên biến `{{…}}`.

## 1. Xác định 4 thứ
| Cần | Cách |
|---|---|
| Domain | lời user · tên site trong ảnh. TGDĐ, ĐMX, TopZone bán hàng → `ecommerce`. Không rõ → `uxw_domains` rồi hỏi 1 câu |
| Sub-domain (`subs`) | chữ thuộc lĩnh vực nào: khuyến mãi, thanh toán, giao nhận… — so với phạm vi từng sub-domain mà `uxw_context` liệt kê. Màn lẫn nhiều lĩnh vực thì khai nhiều |
| Loại chữ | mã trong bảng Loại chữ (`button`, `title`, `error`, `toast`, `empty`, `promo`…) — suy từ vị trí trên màn |
| Bối cảnh màn | Figma → MCP figma (`get_design_context` / `get_screenshot`) · prototype `modules/prototype/demos/` · ảnh · PRD — đọc đúng cái user đưa |

Chưa có domain cho mảng này → nói rõ "chỉ có luật nền", bỏ `domain`, vẫn viết được; khuyên chạy `/uxw-create` sau.

## 2. Nạp luật
```bash
node modules/ux-writing/scripts/uxw.ts uxw_context '{"domain":"ecommerce"}'   # chưa rõ sub-domain: nền + domain + danh sách sub-domain kèm phạm vi
node modules/ux-writing/scripts/uxw.ts uxw_context '{"domain":"ecommerce","subs":["payments"],"types":["button","error"]}'
node modules/ux-writing/scripts/uxw.ts uxw_context '{"types":["button","toast"]}'   # chưa có domain: chỉ luật nền
```
- Ra bộ luật xếp theo tầng, đã lọc theo loại chữ: phạm vi · giọng · luật · thuật ngữ · luật tầng trên bị thay · nguồn
- Đọc hết trước khi viết. Luật ghi "ĐỀ XUẤT — chưa duyệt" vẫn theo, nhưng đánh dấu ở bảng kết quả

## 3. Viết
- Mỗi vị trí 1 phương án chính; thêm 1 phương án phụ chỉ khi có đánh đổi thật (ngắn hơn / rõ hơn) — nói đánh đổi gì
- Dữ liệu thật: tên máy, dung lượng, giá đúng định dạng. Chuỗi động ghi biến `{ten_sp}` trong bảng, nhưng soát bằng giá trị dài nhất có thật
- Thứ tự ưu tiên khi luật vướng nhau: luật có `Thay cho` > luật bị thay (sub-domain > domain > nền) · PHẢI > NÊN · còn vướng → hỏi user, ghi kết quả thành luật (mục 6)

## 4. Soát máy — BẮT BUỘC trước khi đưa user
```bash
node modules/ux-writing/scripts/uxw.ts uxw_lint '{"domain":"ecommerce","items":[{"type":"button","text":"Thêm vào giỏ"},{"type":"toast","text":"Đã thêm iPhone 16 vào giỏ hàng"}]}'
```
- `subs` bỏ trống → máy tự nhận từng câu thuộc sub-domain nào (xem `subs` trong kết quả, nhận sai thì truyền tay) · màn chỉ thuộc 1 lĩnh vực → truyền đúng `"subs"` đã dùng ở bước 2 · chưa có domain → bỏ `"domain"`
- Luôn ghi `type`: thiếu nó máy chỉ soát luật áp cho mọi loại chữ, luật riêng của nút / khuyến mãi bị bỏ qua
- `lỗi` (luật PHẢI) → sửa tới khi hết. `cảnh báo` (NÊN / thuật ngữ) → sửa, hoặc giữ kèm lý do ở cột Luật
- Máy chỉ bắt được luật có `Soát`. Luật giọng / logic (xưng hô đúng ngữ cảnh, nêu hậu quả trước khi xác nhận…) → tự rà từng luật trong context

## 5. Trả kết quả
Viết mới — bảng 3 cột:
| Vị trí | Copy | Luật |
|---|---|---|
| Nút chính PDP | Thêm vào giỏ | C-R08 · C-F07 |

Soát chữ có sẵn — bảng 3 cột, chỉ liệt kê dòng cần đổi (dòng đạt gom 1 câu "còn lại đạt"):
| Hiện tại | Đề xuất | Vì sao |
|---|---|---|
| Trả trước 0Đ | Trả trước 0đ | C-F01 — chữ đ thường, liền số |

Dưới bảng: luật ĐỀ XUẤT đã dựa vào (nếu có) · cảnh báo giữ lại + lý do · câu còn mở.

## 6. Góp ý của user → luật mới (đây là cách bộ luật hết "cảm tính")
User sửa chữ hoặc nói "đừng dùng X", "nút phải ngắn hơn", "phần thanh toán không nói vậy":
1. Đó là luật chưa có, hay luật có rồi mà mình viết sai? Sai thì nhận, sửa, không ghi luật
2. Luật mới → AskUserQuestion 1 câu: "Ghi thành luật?" — tầng hẹp nhất mà luật vẫn đúng để đầu, ghi (Recommended): "Sub-domain <tên>" (chỉ đúng cho lĩnh vực đó) · "Nền của domain <tên>" (đúng cho từ 2 lĩnh vực) · "Nền chung" (đúng cho mọi domain) · "Không, chỉ lần này"
3. Đọc lại nội dung luật cho user (tiêu đề · mức · áp cho · Đúng = chữ user chốt · Sai = chữ bị sửa · soát nếu máy bắt được · ngược luật tầng trên thì `replaces`) → user đồng ý → ghi bằng tool, KHÔNG tự viết khối tay:
   `node modules/ux-writing/scripts/uxw.ts uxw_rule_add '{"scope":"<base | <domain> | <domain>/<sub>>","file":"rules","title":"…","level":"NÊN","applies":["button"],"why":"…","good":["…"],"bad":["…"],"checks":["cấm \"…\""]}'`
   Máy cấp mã (không tái dùng), bỏ phần sai (trả `dropped`), báo `warnings` (vd "mâu thuẫn C-R08" = luật cũ đang ghi ngược — báo user, sửa / bỏ luật cũ trước hoặc dùng `replaces`), ghi ĐỀ XUẤT + sinh lại bản gộp
4. Báo 1 dòng "đã ghi <mã> vào <file>" + `dropped` / `warnings` nếu có. Luật ĐỀ XUẤT vẫn áp ngay; user nói duyệt luôn → `uxw_approve` đúng mã đó

## Không được
- KHÔNG viết khi chưa gọi `uxw_context` · KHÔNG đưa chữ chưa qua `uxw_lint`
- KHÔNG dùng thuật ngữ nội bộ (CTBH, PMH, BHMR, Precart, mã ngành CE / ICT / GD / PK) trong chữ cho khách
- KHÔNG sửa `bundles/` · KHÔNG tự đổi luật để chữ mình viết qua soát — luật đổi phải do user chốt (mục 6)
