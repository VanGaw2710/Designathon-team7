---
paths:
  - "modules/ux-writing/**"
  - "src/writing/**"
  - "src/components/writing/**"
  - "src/app/(workspace)/writing/**"
  - "src/app/api/writing/**"
  - "src/lib/store/transaction.ts"
  - "modules/ux-writing/scripts/uxw.ts"
---

# Platform UX writing — nạp khi Claude đọc / sửa kho luật, máy hoặc màn hình UX Writing

> Module UX Writing — phần KHUNG của template từ 2026-12-16 (user chốt: máy + màn + kho luật đều chung, sửa thì back-port). Bản đồ cho người: `README.md` (cả repo) · `modules/ux-writing/README.md` (kho luật) · `src/writing/README.md` (máy).
> Máy đọc kho luật bằng `src/writing/core/` — sai khuôn là tool hỏng. Sửa file luật xong LUÔN chạy `node modules/ux-writing/scripts/uxw.ts uxw_check` (0 error) rồi `uxw_build`.
> Sửa màn hình (`src/components/writing/**`) → đọc `.claude/rules/ui.md` trước: token ZEN, `data-id`, không emoji, verify 1440 + 1280 áp nguyên.

## Cây thư mục — `scope` = địa chỉ 1 bộ luật
| Scope | File | Mã luật mới |
|---|---|---|
| `base` — luật nền, mọi domain nhận | `base/{context,voice,format,rules,glossary,research}.md` | `C-…` |
| `<domain>` — nền của 1 domain | `domains/<domain>/domain.md` + `research.md` (tuỳ chọn) | `prefix` ở đầu `domain.md` |
| `<domain>/<sub>` — 1 lĩnh vực | `domains/<domain>/sub-domains/<sub>.md` | prefix của domain, chung 1 dãy số |
- 1 **module** = 1 thư mục `domains/<domain>/` = domain + các sub-domain của nó
- `templates/{domain,sub-domain,research}.md` — khuôn trống, máy chép khi Tạo mới (`{{…}}` máy điền)
- `bundles/<base|domain>.md` — FILE SINH (`uxw_build`), KHÔNG sửa tay
- Chọn tầng: đúng cho mọi sản phẩm → nền · đúng cho mọi lĩnh vực của domain → domain · chỉ đúng cho 1 lĩnh vực → sub-domain. Tầng dưới chỉ ghi điều KHÁC hoặc THÊM
- Chữ tiếng Việt lưu dạng NFC. Ghi chú hướng dẫn đặt trong `<!-- -->` (máy bỏ qua, bản gộp không hiện)

## Đầu file + mục bắt buộc
- `domain.md`: frontmatter `name` · `prefix` (2–6 chữ in hoa / số, không trùng, khác `C`) · `url` (tuỳ chọn). Mục: Phạm vi (bắt buộc) · Bối cảnh · Giọng nền · Giọng theo tình huống · Luật · Thuật ngữ
- `<sub>.md`: frontmatter `name` · `keywords: [từ, cụm từ]`. Mục: Phạm vi (bắt buộc) · Giọng theo tình huống · Luật · Thuật ngữ
- `keywords` + mọi từ trong bảng Thuật ngữ = dấu hiệu để máy tự nhận 1 câu thuộc sub-domain này (khớp nguyên từ). Đừng ghi từ quá chung ("sản phẩm", "mua") — câu nào cũng dính

## Mã
| Mã | Loại | Nền để ở |
|---|---|---|
| `<P>-V<NN>` | luật giọng — sắc thái, ít soát được bằng máy | `voice.md` |
| `<P>-F<NN>` | luật định dạng — hình thức đo được: độ dài, số, tiền, ngày, hoa thường, dấu câu | `format.md` |
| `<P>-R<NN>` | luật viết — từ / cụm phải dùng hoặc cấm (kể cả xưng hô), pháp lý, logic câu | `rules.md` |
| `<P>-S<NN>` | nguồn | `research.md` |
- Domain, sub-domain: V / F / R nằm chung mục `## Luật` của 1 file
- Máy cấp số (số lớn nhất + 1, tính cả kho). KHÔNG đổi mã luật đã có, KHÔNG dùng lại mã đã xoá
- Chuyển luật giữa các tầng = cắt dán nguyên khối, giữ mã → trong domain vẫn có luật mã `C-…`

## Khối luật — dưới `## Luật`
```
### EC-R02 · Tiêu đề ngắn, viết như 1 mệnh lệnh
- Mức: PHẢI
- Áp cho: button, toast
- Vì sao: 1–2 câu
- Đúng: Đã thêm vào giỏ hàng
- Sai: Thêm giỏ hàng thành công!!!
- Soát: cấm /!{2,}/
- Nguồn: [EC-S03] · Chủ SP chốt 2026-12-12
- Trạng thái: ĐỀ XUẤT
- Thay cho: C-R07
```
- Heading `### <mã> · <tiêu đề>` (dấu `·`). Mỗi dòng `- Khoá: giá trị`, chỉ các khoá trên; không có dòng chữ tự do trong khối
- `Mức`: `PHẢI` (vi phạm = lỗi) · `NÊN` (vi phạm = cảnh báo, lệch được nếu có lý do)
- `Áp cho`: `tất cả` hoặc mã loại chữ cách dấu phẩy — mã lấy từ bảng `## Loại chữ` của `base/format.md` (domain / sub-domain thêm mã riêng bằng mục `## Loại chữ` trong file của mình)
- `Đúng` / `Sai`: lặp khoá được, mỗi ví dụ 1 dòng, dữ liệu thật (không `{biến}`)
- `Nguồn`: `[<P>-Snn]` trỏ bảng Nguồn của bất kỳ research.md · `Chủ SP chốt YYYY-MM-DD` · `AI gợi ý YYYY-MM-DD, …` (chưa kiểm nguồn). Thiếu nguồn → cảnh báo
- `Trạng thái`: `ĐỀ XUẤT` (chưa duyệt — vẫn áp) · `ÁP DỤNG YYYY-MM-DD` (đã duyệt, đổi bằng `uxw_approve`). Bỏ trống = ÁP DỤNG
- `Thay cho`: CHỈ ở domain / sub-domain — mã luật tầng trên bị thay (cách mấy mã bằng dấu phẩy). Sub-domain thay được cả luật nền lẫn luật domain, chỉ có hiệu lực với chữ của sub-domain đó.
  Muốn bỏ hẳn 1 luật tầng trên: viết luật "Không áp …" + `Thay cho`. 2 luật cùng tầng mâu thuẫn thì sửa / bỏ 1 trong 2

## Soát — máy chạy trên từng câu chữ (0..n dòng `- Soát:`)
- `cấm "cụm 1" "cụm 2"` — có cụm nào là vi phạm (không phân biệt hoa thường, khớp nguyên từ). Ưu tiên cho từ / cụm từ
- `cấm /regex/cờ` · `bắt buộc /regex/cờ` — regex JavaScript, máy tự thêm cờ `u`. KHÔNG dùng `\b` (hỏng với chữ có dấu) — khớp nguyên từ thì dùng `cấm "…"`
- `tối đa N ký tự` (tính cả dấu cách) · `tối đa N từ`
- Kiểm chéo (`uxw_check`): mọi `Đúng` phải qua hết soát, mỗi `Sai` phải bị ít nhất 1 soát bắt — luật giọng / logic không soát máy được thì bỏ `Soát`
- Câu soát không ghi loại chữ → máy chỉ chạy luật `Áp cho: tất cả`

## Bảng (cột cố định, đúng tên)
- `## Giọng theo tình huống`: `| Tình huống | Giọng | Ví dụ |` — trùng tên tình huống thì tầng dưới thay tầng trên
- `## Loại chữ`: `| Mã | Loại chữ | Ví dụ |`
- `## Thuật ngữ`: `| Dùng | Tránh | Ghi chú |` — `Tránh` cách dấu phẩy, máy so nguyên từ không phân biệt hoa thường (vi phạm = cảnh báo).
  Không ghi định dạng tiền / ngày hay cụm quá ngắn dễ khớp nhầm. Tầng dưới ghi 1 từ đang bị "Tránh" vào cột `Dùng` = tầng đó được dùng
- `research.md` `## Nguồn`: `| Mã | Nguồn | Link |` · `## Mẫu chữ thật`: `| Loại chữ | Chữ | Nguồn |`

## Thứ tự ưu tiên khi viết
1. Luật có `Thay cho` > luật bị thay (sub-domain > domain > nền) · 2. Luật tầng dưới cộng thêm vào tầng trên · 3. `PHẢI` > `NÊN` · 4. Mâu thuẫn còn lại → hỏi chủ SP, ghi kết quả thành luật (`uxw_rule_add` — chỉ khi chủ SP đã đồng ý nội dung)

## Sửa máy (`src/writing/**`)
- Chỉ gọi xuống: cửa vào (`tools.ts` · `view.ts` · `route.ts`) → `rewrite` · `create` · `research` → `ai` · `edit` · `lint` → `core`. KHÔNG import ngược
- Import đường dẫn tương đối có đuôi `.ts`, KHÔNG `@/` (Node chạy thẳng). Component chỉ `import type` từ đây
- Ghi kho luật CHỈ qua `edit/` · gọi AI CHỈ qua `ai/engine.ts` (`askJson`) — AI trả JSON, không chạm file
- Đổi đường dẫn file luật → chỉ sửa `core/layout.ts` · đổi khuôn → `core/parse.ts` + file này + `templates/`
- Lời dặn AI: `rewrite/prompt-fix.md` · `rewrite/prompt-rule.md` · `create/prompt-outline.md` · `create/prompt-part.md` · `research/prompt.md` — giữ nguyên biến `{{…}}`

## Không được
- KHÔNG sửa `bundles/` · KHÔNG đổi mã luật đã có — bỏ luật thì xoá khối, không đánh lại số
- KHÔNG bịa nguồn / mẫu chữ đối thủ — không kiểm được thì ghi "(chưa xác minh)" trong research.md
- KHÔNG chép luật tầng trên xuống tầng dưới (thừa kế tự động)
