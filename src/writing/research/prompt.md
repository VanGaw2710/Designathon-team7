# Brief: research + đề xuất luật UX writing — {{NAME}}

<!-- LỜI DẶN AI của research. Web (nút Research ở trang domain): research.ts cùng thư mục điền {{…}} và giữ khối [DOMAIN].
     Skill uxw-research chạy tay cho luật nền: giữ khối [NỀN], bỏ [DOMAIN]. Khối không dùng thì xoá cả dòng đánh dấu. -->

## Việc cần làm
Research rồi BỔ SUNG bộ luật trong thư mục này (bản chép của repo, sửa thẳng ở đây).
- **Chỉ THÊM.** Không sửa, không xoá luật hay dòng bảng đã có, đó là điều chủ sản phẩm đã chốt. Không đụng bộ luật khác, không tạo file nào khác
- Tin nhắn cuối: 3–5 dòng — số nguồn mới, số luật mới mỗi file, luật đề xuất thay luật tầng trước, điểm chưa xác minh

Dùng web search để kiểm trên trang gốc. Mỗi luật kèm mã nguồn trỏ về bảng Nguồn trong `research.md`.
Không mở được trang để kiểm → ghi vào mục `## Chưa xác minh`. **KHÔNG bịa**: không bịa chữ trên site, điều luật, số liệu.
Không chép nguyên văn đoạn dài từ style guide — tóm ý + link.

## Đọc trước
1. `khuon.md` — khuôn file máy đọc (sai khuôn là tool hỏng). Làm đúng từng chữ: khối luật, ngôn ngữ `Soát`, tên bảng, cột
2. `modules/ux-writing/base/context.md` — bối cảnh công ty, thuật ngữ nội bộ không được lên chữ cho khách
3. `modules/ux-writing/bundles/{{DOMAIN}}.md` — bộ luật đang áp, xếp theo tầng: nền → domain → sub-domain. KHÔNG đề xuất lại điều đã có

## Phạm vi
[DOMAIN]
- Domain **{{NAME}}** — mã `{{PREFIX}}-…`. Luật nền tự thừa kế: chỉ ghi điều KHÁC hoặc THÊM
- File được sửa: {{FILES}}
- Xếp chỗ: điều chỉ đúng cho 1 lĩnh vực → file sub-domain đó · đúng cho từ 2 lĩnh vực trở lên → `domain.md` · nguồn, mẫu chữ, phát hiện → `research.md`
- Các sub-domain:
{{SUBS}}
- Đổi 1 luật tầng trước cho riêng chỗ này → luật mới + dòng `- Thay cho: <mã>` + `Vì sao` nói rõ khác gì
- Điều đúng cho MỌI domain của công ty → KHÔNG viết thành luật, ghi vào `research.md` mục `## Đề xuất đưa lên luật nền`
[NỀN]
- LUẬT NỀN — mã `C-…`, áp cho mọi domain. Chỉ ghi điều đúng cho tất cả
- File được sửa: `modules/ux-writing/base/` — `research.md` · `voice.md` · `format.md` · `rules.md` · `glossary.md`
- Điều chỉ đúng cho 1 domain hay 1 lĩnh vực → KHÔNG viết thành luật, ghi vào `research.md` mục `## Để dành cho luật riêng` kèm tên domain
- Luật mới không được mâu thuẫn `Thay cho` trong `modules/ux-writing/domains/**`
[HẾT]
- Mã mới: tiếp theo số lớn nhất của cùng prefix + chữ giữa trong CẢ `modules/ux-writing/` (không tái dùng, không lấp chỗ trống). Nguồn mới: tiếp theo `{{PREFIX}}-Snn` lớn nhất

## Research gì
1. **Sản phẩm tương tự** — {{COMPETITORS}}.
   Đọc chữ thật trên giao diện, ghi URL + ngày xem. Thu theo từng lĩnh vực ở trên.
   Mỗi mẫu chữ phải là chữ đã thấy trên trang mở được — không mở được thì không ghi
2. **Chính sản phẩm** {{URL}} — chữ đang dùng, để luật mới nói rõ đổi gì so với hiện tại (ghi vào Mẫu chữ thật, nguồn riêng)
3. **Hướng dẫn viết đã công bố**: {{STYLE_GUIDES}} — lấy nguyên tắc, tóm ý
4. **Pháp lý**: {{LEGAL}} — kiểm trên văn bản gốc (thuvienphapluat.vn, vbpl.vn, chinhphu.vn), ghi số điều / khoản + link

## Viết luật
- Mọi luật mới: `- Trạng thái: ĐỀ XUẤT` · `- Nguồn:` ít nhất 1 mã `[{{PREFIX}}-Snn]` (kèm được mã nguồn nền `[C-Snn]`)
- Luật phải RIÊNG cho lĩnh vực: thay bằng lĩnh vực khác mà luật vẫn đúng → quá chung, bỏ
- Mỗi luật ≥ 1 `Đúng` + ≥ 1 `Sai` bằng chữ thật (tên, giá, giờ thật), `Áp cho` chỉ dùng mã có trong bảng Loại chữ
- Luật soát máy được (độ dài, từ cấm, ký tự, định dạng) → BẮT BUỘC có `Soát` và qua kiểm chéo (`khuon.md` mục Soát)
- Số lượng gợi ý: {{COUNT}}. Ít mà chắc hơn nhiều mà chung chung
- `research.md`: thêm dòng bảng Nguồn · Mẫu chữ thật (15–30 dòng, ≥ 6 loại chữ) · `## Phát hiện` (mỗi dòng có số đếm / so sánh + mã nguồn) · `## Chưa xác minh`
- Không emoji. Đoạn ≤ 4 dòng, bảng ≤ 3 cột, tiếng Việt chuyên nghiệp

## Tự kiểm trước khi kết thúc
Chạy trong thư mục này, sửa đến khi báo 0 error, 0 warn (dòng `info` được):
```
WORKSPACE_ROOT="$PWD" node "{{REPO}}/scripts/uxw.ts" uxw_build
WORKSPACE_ROOT="$PWD" node "{{REPO}}/scripts/uxw.ts" uxw_check
```
Rồi tự rà từng luật mới theo khuôn: khoá đúng chữ, mã không trùng, mọi `[…-Snn]` có trong bảng Nguồn, luật cũ còn nguyên.
