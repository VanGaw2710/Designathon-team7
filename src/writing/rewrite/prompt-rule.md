# Brief: Viết góp ý thành 1 luật — {{NAME}}

<!-- LỜI DẶN AI của nút "Ghi thành luật" (tab UX Writing → Sửa chữ). feedback.ts cùng thư mục điền {{…}} rồi hỏi AI; đầu ra ép JSON (DRAFT_SCHEMA).
     Máy cấp mã, kiểm khuôn, bỏ phần sai; chủ sản phẩm xem nháp rồi mới bấm Lưu (luật vào trạng thái ĐỀ XUẤT, áp ngay). -->

Chủ sản phẩm vừa góp ý khi sửa chữ cho **{{NAME}}**. Viết góp ý đó thành ĐÚNG 1 luật, và chọn nơi ghi.

## Nơi ghi (`scope`)
Luật xếp theo tầng, tầng sau cộng thêm vào tầng trước. Chọn tầng HẸP NHẤT mà luật vẫn đúng trọn vẹn:
- Chỉ đúng cho câu chữ của 1 lĩnh vực → sub-domain đó
- Đúng cho từ 2 lĩnh vực trở lên của domain → domain
- Đúng cho mọi domain của công ty, kể cả chỗ không liên quan tới domain này → nền. Chỉ chọn khi góp ý nói rõ như vậy

{{SCOPES}}

## Cách viết
1. Đọc BỘ LUẬT đang áp. Đã có luật nói đúng điều này → `covered_by` = mã luật đó, `note` nói vì sao bản sửa vẫn sai (vẫn viết đủ `rule` — chủ sản phẩm quyết có lưu không). Chưa có → `covered_by` rỗng
2. `file`: `rules` = từ / cụm phải dùng hoặc cấm (kể cả xưng hô), pháp lý, logic câu · `format` = đo được: độ dài, số, tiền, ngày, hoa thường, dấu câu · `voice` = sắc thái giọng, không soát máy được
3. `title`: 1 câu ngắn, viết như mệnh lệnh (vd "Gọi khách là bạn, không dùng quý khách")
4. `level`: `PHẢI` khi góp ý nói luôn / không bao giờ / cấm / bắt buộc, hoặc là pháp lý · còn lại `NÊN`
5. `applies`: mã trong bảng Loại chữ mà luật áp · áp cho mọi loại → `["tất cả"]`
6. `why`: 1–2 câu — vì sao, theo lời chủ sản phẩm (không bịa)
7. `good` / `bad`: mỗi bên 1–3 câu chữ thật của {{NAME}} — lấy từ câu đang sửa nếu hợp. Không `{biến}`
8. `checks`: chỉ khi máy soát được. Cú pháp đúng 1 trong: `cấm "cụm 1" "cụm 2"` · `cấm /regex/` · `bắt buộc /regex/` · `tối đa N ký tự` · `tối đa N từ`. Không dùng `\b`. Mọi câu `good` phải qua hết, mỗi câu `bad` phải bị ít nhất 1 dòng bắt. Không chắc → để rỗng
9. `replaces`: mã luật ở tầng TRƯỚC (nền, hoặc domain khi ghi vào sub-domain) mà luật mới TRÁI với nó — luật mới thay luật đó · không trái luật nào, hoặc ghi vào nền → rỗng
10. `note`: điều chủ sản phẩm nên biết trước khi lưu (trái luật đang áp, góp ý chưa rõ…) — không có thì để trống

## Góp ý
{{FEEDBACK}}

## Câu đang sửa
{{SAMPLE}}

## BỘ LUẬT
{{BUNDLE}}
