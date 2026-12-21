---
name: uxw-create
description: Tạo mới cho bộ luật UX writing — domain mới (vd Tài chính) kèm các sub-domain, sub-domain mới trong domain có sẵn (vd Returns của E-commerce), hoặc thêm luật cho phần đang có; và duyệt luật ĐỀ XUẤT. Agent tự soạn sẵn luật cụ thể từ vài dòng mô tả rồi để user chọn, KHÔNG bắt user trả lời bộ câu hỏi dài. Trigger khi user nói "tạo mới", "tạo domain", "thêm domain", "thêm sub-domain", "thêm lĩnh vực", "thêm luật cho X", "bộ luật cho X", "duyệt luật", "duyệt luật nền", hoặc gõ /uxw-create.
---

# uxw-create — tạo domain, sub-domain, luật · duyệt luật

> Nguyên tắc: user chỉ nói **tên + vài dòng**, phần còn lại agent soạn sẵn để user **bỏ bớt**, không phải nghĩ ra. Hỏi tối đa 1 lượt ≤ 3 câu, và chỉ hỏi điều không suy được.
> Mô hình 3 tầng, khuôn file: `.claude/rules/writing.md` · tool: `node modules/ux-writing/scripts/uxw.ts <tool> '<json>'`.
> Làm trên web dễ tick hơn: tab UX Writing → **Tạo mới** (`/writing/create`, chạy ở `npm run dev`) — cùng lời dặn AI, cùng máy lọc, cùng cách ghi với skill này. User chưa mở web hoặc muốn làm trong chat thì theo các bước dưới.

## 0. Chọn việc
Chạy `uxw_domains` trước để biết đang có gì.
| User muốn | Làm |
|---|---|
| Domain mới | A (kèm các sub-domain) |
| Sub-domain mới · thêm luật cho phần đang có | A, bỏ phần dựng khung domain |
| Duyệt luật | B |
| Chuyển luật giữa các tầng | C |
| Muốn luật có nguồn kiểm được (đối thủ, pháp lý) | skill `uxw-research`, chạy sau A |

## A. Tạo mới
1. **Gom cái đã có, không hỏi:** lời user · link site (đọc chữ thật bằng Browser pane `get_page_text`) · copy hoặc tài liệu user dán · `modules/ux-writing/base/context.md` (bối cảnh công ty)
2. **Dựng khung** theo `src/writing/create/prompt-outline.md`: domain gồm những sub-domain nào, mỗi phần lo chữ gì, từ khoá tự nhận, 5–8 điều phải giải quyết. Đưa user bảng `Sub-domain · Lo chữ gì` để thêm / bớt
3. **Viết luật** cho từng phần theo `src/writing/create/prompt-part.md` (mục "Luật tốt trông thế nào" + "Đi tìm luật ở đâu"). Đọc luật đang áp trước: `uxw_context '{"domain":"<slug>","subs":["<sub>"]}'` (domain mới: `uxw_context '{}'`)
   - Thử từng luật: đổi sang lĩnh vực khác mà vẫn đúng → quá chung, bỏ
   - Không chép lại luật tầng trên. Làm KHÁC tầng trên → `replaces` + `why` nói khác gì
   - Điều đúng cho từ 2 sub-domain trở lên → để ở nền domain (`base`), không lặp ở từng sub-domain
4. **Cho user chọn:** mỗi phần 1 bảng `Luật · Đúng · Sai` (PHẢI trước, NÊN sau), đánh số. Hỏi 1 câu: giữ hết, hay bỏ / sửa số nào. Điều agent phải giả định (chính sách, con số, tên gọi) → liệt kê riêng để user xác nhận
5. **Ghi** phần user đã đồng ý — gói JSON vào file tạm cho khỏi vướng dấu nháy:
   ```bash
   node modules/ux-writing/scripts/uxw.ts uxw_create "$(cat <file json>)"
   ```
   Thêm vào domain có sẵn: `{"domain":"ecommerce","subs":[{"name":"Returns","scope":"…","keywords":["…"],"rules":[…],"glossary":[…],"tones":[…]}]}` · thêm luật cho sub-domain đang có: `{"domain":"ecommerce","subs":[{"slug":"payments","rules":[…]}]}` · domain mới: `{"create":{"name":"…","prefix":"…","scope":"…","context":"…"},"base":{"voice":["…"],"rules":[…]},"subs":[…]}`
   - 1 luật: `{"file":"rules|format|voice","title":"…","level":"PHẢI|NÊN","applies":["button"],"why":"…","good":["…"],"bad":["…"],"checks":["cấm \"…\""],"replaces":[]}`
   - Máy cấp mã, lọc phần sai (trả `dropped`), báo luật vướng nhau (`warnings`), ghi 1 lần — hỏng thì trả mọi file cũ. Domain mới tự thêm vào tab Tổng quan + timeline
   - `source` bỏ trống = "Chủ SP chốt <ngày>". Luật agent tự đề xuất mà user chỉ gật → ghi `"source":"AI gợi ý <ngày>, chủ SP chọn"`
6. `uxw_check` (0 error) → báo: đã thêm gì ở phần nào (số luật, mã), `dropped` / `warnings`, điều còn phải xác nhận. Luật ở trạng thái ĐỀ XUẤT vẫn áp ngay; hỏi "Duyệt luôn?" → B

## B. Duyệt luật
1. Lấy luật ĐỀ XUẤT: `uxw_context` của phần cần duyệt (luật chưa duyệt có ghi rõ). Duyệt luật nền → mở đầu bằng các điểm chờ chốt trong memory `uxw-shared-approval-open-points`
2. Tóm theo phần, mỗi luật 1 dòng lời thường + 1 ví dụ Đúng / Sai. Hỏi mỗi phần 1 câu: duyệt hết · duyệt trừ vài mã · để sau
3. Luật user sửa → sửa đúng file, nối `· Chủ SP chốt <ngày>` vào `Nguồn` · luật user bỏ → xoá khối (để ĐỀ XUẤT thì vẫn bị soát, nói rõ cho user)
4. `uxw_approve '{"ids":[…]}'` · cả phần: `'{"scope":"ecommerce/payments","all":true}'` (scope là domain = cả các sub-domain) — CHỈ mã user đã đồng ý
5. Domain duyệt hết → timeline "Bộ luật <tên>" sang `done` (`node scripts/ws.ts ws_timeline`, index lấy từ `ws_overview`)

## C. Chuyển luật giữa các tầng
Luật chỉ đúng cho 1 lĩnh vực mà nằm ở nền domain, hoặc 2 sub-domain có luật giống nhau → nói user, đồng ý thì cắt dán nguyên khối sang file đích, **giữ mã**. Thuật ngữ, dòng giọng cũng vậy. Xong chạy `uxw_check` → `uxw_build`

## Không được
- KHÔNG bắt user điền bộ câu hỏi · KHÔNG đưa gợi ý kiểu "giữ như luật nền" (thừa kế là mặc định, không cần chọn)
- KHÔNG bịa chính sách, con số, điều luật — chưa chắc thì liệt kê để user xác nhận
- KHÔNG gọi `uxw_create` khi user chưa xem luật · KHÔNG gọi `uxw_approve` cho mã user chưa đồng ý
- KHÔNG tự viết khối luật tay vào file (trừ chuyển / sửa luật đang có) · KHÔNG sửa `bundles/`
