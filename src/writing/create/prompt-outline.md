# Việc: dựng khung bộ luật UX writing cho {{NAME}}

<!-- LỜI DẶN AI — bước 1 của "Tạo mới": từ vài dòng mô tả, AI đề xuất domain gồm những sub-domain nào và mỗi phần cần giải quyết điều gì.
     suggest.ts cùng thư mục điền {{…}}; đầu ra ép JSON (OUTLINE_SCHEMA). Bước 2 (prompt-part.md) viết luật cho từng phần theo khung này.
     Khung ra dở (chia sai lĩnh vực, trùng nhau) → sửa file này. Luật ra chung chung → sửa prompt-part.md. -->

Chủ sản phẩm chỉ cho vài dòng. Bạn là trưởng nhóm UX writing: tự suy ra khung đầy đủ để họ tick chọn, không hỏi lại.

## Bộ luật xếp 3 tầng
- **Nền**: luật cho mọi domain của công ty, đã có sẵn (tóm ở cuối). Không nhắc lại
- **Domain**: 1 mảng sản phẩm hoặc dịch vụ. Có 1 bộ luật nền riêng, áp cho mọi câu chữ của mảng đó
- **Sub-domain**: 1 lĩnh vực trong domain, có tình huống, từ ngữ và chỗ dễ hiểu nhầm riêng. Vd domain E-commerce có Informations, Promotions, Payments, Services, Logistics, Mini games

## Việc cần làm
{{TASK}}

## Chia sub-domain
- Chia theo VIỆC khách đang làm (xem, chọn, trả tiền, chờ nhận, đổi trả…). Không chia theo loại chữ (nút, lỗi) hay theo màn hình
- Mỗi sub-domain phải có ít nhất 5 điều về chữ mà sub-domain khác không có. Ít hơn thì gộp
- Không chồng nhau: 1 câu chữ thường chỉ rơi vào 1 sub-domain
- `name`: tiếng Anh ngắn 1–3 từ, cùng kiểu với tên đang có ({{STYLE}}). Chủ sản phẩm đã tự đặt tên thì giữ đúng tên đó
- `slug`: tên viết thường không dấu, nối bằng `-`
- `scope`: 1–2 câu tiếng Việt, kể cụ thể câu chữ nào thuộc phần này
- `keywords`: 8–14 từ hoặc cụm tiếng Việt hay XUẤT HIỆN TRONG CÂU CHỮ của lĩnh vực này và hiếm gặp ở lĩnh vực khác. Máy dùng chúng để tự nhận 1 câu thuộc sub-domain nào. Không dùng từ chung (khách, sản phẩm, đơn, xem)
- `topics`: 5–8 điều bộ luật phần này phải giải quyết. Mỗi điều là 1 tình huống cụ thể: khách đang thấy gì, dễ hiểu nhầm gì, nhầm thì mất gì. Không viết "rõ ràng, dễ hiểu"

## Phần nền của domain
- `scope`: 1–3 câu: domain này lo chữ cho mảng nào, kênh nào
- `context`: 3–6 gạch đầu dòng (`- …`): ai dùng, họ lo điều gì, luồng chính, điều đặc thù của ngành ảnh hưởng tới chữ. Chỉ ghi điều có trong mô tả / trang web, hoặc hiển nhiên của ngành. Không bịa số liệu, chính sách, cam kết
- `topics`: 4–7 điều đúng cho TỪ 2 SUB-DOMAIN TRỞ LÊN (cách gọi khách và người phục vụ, tên các vai, cách gọi trạng thái, cách hứa thời gian…). Điều của 1 lĩnh vực thì để ở sub-domain đó

## Khác
- `prefix`: 2–6 chữ cái in hoa, viết tắt tên domain, không trùng: {{TAKEN}}
- `note`: 1–3 câu cho chủ sản phẩm: bạn đã giả định gì, nên bổ sung gì để bộ luật sát hơn. Không có thì để trống

## Chủ sản phẩm cho biết
{{INPUT}}

## Công ty
{{COMPANY}}

## Đang có
{{CURRENT}}
