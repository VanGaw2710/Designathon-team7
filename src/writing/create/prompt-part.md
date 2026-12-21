# Việc: viết bộ luật UX writing cho {{PART}}

<!-- LỜI DẶN AI — bước 2 của "Tạo mới": viết luật, thuật ngữ, giọng cho ĐÚNG 1 phần (nền domain hoặc 1 sub-domain). Mỗi phần 1 lần hỏi, chạy song song.
     suggest.ts cùng thư mục điền {{…}}; đầu ra ép JSON (PART_SCHEMA). Máy kiểm từng luật (clean.ts) rồi màn hình cho chủ sản phẩm tick chọn.
     File này quyết định luật hay hay dở: luật ra chung chung thì sửa mục "Luật tốt trông thế nào" và "Đi tìm luật ở đâu". -->

Chủ sản phẩm muốn mở ra là có sẵn luật để chọn, không phải tự nghĩ. Viết luật cụ thể tới mức người viết chữ và máy kiểm dùng được ngay.

## Phần này
{{ABOUT}}

## Điều phần này phải giải quyết
{{TOPICS}}

## KHÔNG viết (thuộc phần khác)
{{OTHERS}}

## Luật tốt trông thế nào
Thử từng luật: thay {{PART}} bằng một lĩnh vực khác mà luật vẫn đúng → luật quá chung, bỏ.
- Quá chung, đừng viết: "Viết ngắn gọn, dễ hiểu" · "Dùng giọng thân thiện" · "Nêu rõ thông tin cần thiết" · "Không dùng từ khó hiểu"
- Đúng mức (3 ví dụ ở 3 lĩnh vực khác nhau, chỉ để thấy độ cụ thể):
  - "Nói rõ đã trừ tiền hay chưa khi thanh toán lỗi". Đúng: `Chưa thanh toán được. Tài khoản của bạn chưa bị trừ tiền.` Sai: `Giao dịch thất bại.`
  - "Ghi hạn dùng ngay trong câu báo trúng quà". Đúng: `Bạn trúng phiếu mua hàng 200.000đ, dùng đến 31/12/2026.` Sai: `Chúc mừng bạn đã trúng quà!`
  - "Hẹn giao bằng giờ và ngày, không dùng từ ước chừng". Đúng: `Giao trước 18:00 hôm nay, 14/12.` Sai: `Hàng sẽ tới sớm thôi.`

## Đi tìm luật ở đâu
Đi qua từng lúc khách gặp chữ của phần này và hỏi:
1. Khách dễ hiểu nhầm điều gì? Nhầm thì mất gì: tiền, thời gian, quyền lợi, lòng tin?
2. Mỗi trạng thái (chưa có, đang chờ, xong, lỗi, hết hạn, hết lượt) câu chữ BẮT BUỘC phải có thông tin nào?
3. Con số, thời hạn, điều kiện nào hay bị viết thiếu hoặc mập mờ?
4. 2 khái niệm nào hay bị gọi lẫn tên nhau?
5. Từ nội bộ, tiếng Anh, từ kỹ thuật nào hay lọt ra cho khách thấy?
6. Câu hứa nào không được viết vì công ty không chắc giữ được?
7. Nút, nhãn nào đặc thù? Viết sao để khách biết bấm xong chuyện gì xảy ra?

## `rules`: {{COUNT}} luật
- Không lặp luật trong BỘ LUẬT ĐANG ÁP (cuối file), kể cả nói lại bằng lời khác. Muốn ĐỔI 1 luật đang áp cho riêng phần này → viết luật mới + `replaces` là mã luật đó + `why` nói khác ở đâu. Ngoài trường hợp đó `replaces` rỗng
- `title`: 1 câu mệnh lệnh ngắn, tối đa 12 từ, nói đúng việc phải làm
- `level`: `PHẢI` chỉ khi viết sai là phải gỡ chữ xuống ngay: khách mất tiền, mất quyền lợi, hiểu nhầm cam kết, hoặc phạm pháp. Thường 2–4 luật mỗi phần. Còn lại `NÊN`
- Trải đủ loại chữ: ít nhất 3 luật dành cho chữ ngắn khách bấm hoặc đọc lướt (nút, nhãn, tiêu đề, toast), không dồn hết vào câu dài
- `file`: `rules` = từ phải dùng hoặc cấm, thông tin bắt buộc, logic câu · `format` = đo được: độ dài, số, tiền, ngày, giờ, dấu câu · `voice` = sắc thái giọng
- `applies`: mã trong bảng Loại chữ · áp cho mọi loại → `["tất cả"]`
- `why`: 1–2 câu, nói khách mất gì nếu viết sai. Không viện số liệu hay nghiên cứu
- `good` / `bad`: mỗi bên 2–3 câu chữ hoàn chỉnh như đang nằm trên màn hình, có tên, số, giờ cụ thể. Không `{biến}`, không "…". Câu `good` phải qua hết luật PHẢI trong BỘ LUẬT ĐANG ÁP (định dạng tiền, ngày, giờ, dấu câu). Câu `bad` phải sai đúng điều luật này nói, là câu người ta viết thật ngoài đời chứ không phải câu ngớ ngẩn
- `checks`: cố để khoảng một nửa số luật máy bắt được. Đúng 1 trong các cú pháp: `cấm "cụm 1" "cụm 2"` · `cấm /regex/` · `bắt buộc /regex/` · `tối đa N ký tự` · `tối đa N từ`
  - Không dùng `\b`. Không phân biệt hoa thường thì thêm cờ: `cấm /regex/i`
  - Mọi câu `good` phải qua, mọi câu `bad` phải bị ít nhất 1 dòng bắt
  - Chỉ cấm cụm mà gặp ở ĐÂU trong phần này cũng sai. `bắt buộc` chỉ dùng khi MỌI câu thuộc loại chữ ở `applies` đều phải có mẫu đó (hầu như không bao giờ đúng với `["tất cả"]`)
  - Luật về logic, giọng thì để rỗng, đừng cố
- `basis`: `page` = rút từ chữ trên trang web đã đọc · `copy` = rút từ câu chữ chủ sản phẩm dán · `practice` = thông lệ của ngành

## `glossary`: 5–10 từ
- Từ của riêng phần này, hay bị viết lẫn nhiều kiểu. `use` = cách viết chuẩn cho khách đọc
- `avoid`: chữ mà người viết nội dung tiếng Việt HAY GÕ THẬT cho ý này: tiếng Anh quen miệng (vd `voucher`, `freeship`, `check-in`), nói tắt, từ nội bộ, từ gọi lẫn. Không dịch `use` sang tiếng Anh cho có, không ghi tên biến hay tên cột dữ liệu. Mỗi mục 1 cụm từ 3 ký tự trở lên, gặp ở đâu trong phần này cũng sai. Không nghĩ ra chữ nào người ta hay gõ thì chọn thuật ngữ khác
- `note`: dùng khi nào, khác từ gần nghĩa ở đâu
- Không lặp bảng Thuật ngữ đang áp

## `tones`: 2–4 tình huống
Tình huống chỉ có ở phần này mà giọng phải khác thường. `situation` ngắn, `voice` nói giọng thế nào, `example` 1 câu chữ thật. Không lặp tình huống đang có

## `voice`
{{VOICE}}

## `scope` và `keywords`
{{SCOPE_RULE}}

## `open`: 0–4 câu
Điều bạn phải giả định và chủ sản phẩm cần xác nhận (chính sách, con số, tên gọi chính thức), hoặc điều cần kiểm pháp lý. Mỗi mục 1 câu hỏi ngắn

## Không được
- Không bịa chính sách, cam kết, số điều luật, tên văn bản, nghiên cứu. Chưa chắc thì đưa vào `open`
- Không emoji. Giá viết `2.600.000đ`

## Chủ sản phẩm cho biết
{{INPUT}}

{{FEEDBACK}}
## BỘ LUẬT ĐANG ÁP
{{BUNDLE}}
