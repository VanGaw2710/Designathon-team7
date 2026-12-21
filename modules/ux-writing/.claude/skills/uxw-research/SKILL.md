---
name: uxw-research
description: Research sản phẩm tương tự + hướng dẫn viết đã công bố + pháp lý để ĐỀ XUẤT luật UX writing có nguồn cho 1 domain (kèm các sub-domain của nó) hoặc cho luật nền — giao Codex chạy nền, Claude soát nguồn, kiểm khuôn bằng máy rồi nhập vào modules/ux-writing/. Trigger khi user nói "research luật viết", "research đối thủ cho X", "học cách viết của CellphoneS / Apple…", "đề xuất thêm luật có nguồn", "kiểm pháp lý cho chữ", "làm mới luật nền", hoặc gõ /uxw-research.
---

# uxw-research — research → luật ĐỀ XUẤT có nguồn

> Khác `uxw-create`: create để AI đề xuất theo thông lệ ngành (nhanh, chưa kiểm nguồn) · research lên mạng đọc trang thật, mỗi luật kèm link kiểm được (10–20 phút).
> Research chuyên sâu giao Codex (luật ở `~/.claude/CLAUDE.md`): model `gpt-6.2-sol`, effort `medium` — luôn ghi rõ, không dựa mặc định.
> Codex sửa trên BẢN CHÉP của `modules/ux-writing/` trong thư mục chạy và tự kiểm bằng chính tool `uxw_check` → chỉ nhận phần THÊM.
> Trên web: trang bộ luật của domain → **Research** chạy đúng việc này cho domain (`src/writing/research/research.ts`), máy kiểm rồi tự nhập, KHÔNG có bước kiểm nguồn độc lập (§4.4). Skill này dùng khi cần kiểm nguồn kỹ, hoặc research cho luật nền.
> Lời dặn AI dùng chung: `src/writing/research/prompt.md`.

## 1. Chốt phạm vi (không hỏi lại điều đã rõ)
| Cần | Lấy từ |
|---|---|
| Bộ luật đích: `<domain>` (kèm mọi sub-domain) hoặc `base` | lời user · `node modules/ux-writing/scripts/uxw.ts uxw_domains` |
| Domain lo mảng gì, ai dùng | `modules/ux-writing/domains/<domain>/domain.md` — Phạm vi · Bối cảnh. Chưa có domain → `/uxw-create` trước |
| Đối thủ / sản phẩm nên học | lời user — không nói thì tự chọn 4–6 cái, báo 1 dòng |
| Trọng tâm (sub-domain, loại chữ) | lời user — không nói thì mọi sub-domain đang có |

## 2. Dựng thư mục chạy
```bash
RUN="$HOME/codex-runs/$(date +%Y%m%d-%H%M)-uxw-research-<domain | base>"
mkdir -p "$RUN/modules" "$RUN/context" && cp -R modules/ux-writing "$RUN/modules/" && cp context/library.md "$RUN/context/"
cp .claude/rules/writing.md "$RUN/khuon.md"
```
- Chép `src/writing/research/prompt.md` → `$RUN/brief.md`, điền mọi `{{…}}`, giữ đúng 1 khối: `[DOMAIN]` hoặc `[NỀN]` (xoá khối kia + các dòng đánh dấu). Soát: `grep -n "{{\|^\[" "$RUN/brief.md"` phải rỗng
- Domain chưa có `research.md` → chép `modules/ux-writing/templates/research.md` vào `$RUN/modules/ux-writing/domains/<domain>/research.md`, điền tên + prefix + ngày

## 3. Chạy Codex nền
```bash
codex exec -m gpt-6.2-sol -c model_reasoning_effort="medium" --skip-git-repo-check -C "$RUN" -s workspace-write -o "$RUN/result.md" "Đọc brief.md trong thư mục này và làm đúng theo. Có web search — dùng để kiểm trên trang gốc." < /dev/null > "$RUN/run.log" 2>&1
```
- Bash `run_in_background: true` — 10–20 phút. Báo user 1 dòng, làm tiếp việc khác. KHÔNG poll
- Lỗi `rmcp … AuthRequired` (figma) trong run.log là bình thường — bỏ qua

## 4. Nhận kết quả — soát trước khi nhập
1. Đọc `$RUN/result.md`. Codex tự kiểm: `WORKSPACE_ROOT="$RUN" node modules/ux-writing/scripts/uxw.ts uxw_check` (chạy từ repo) → phải 0 error
2. Chỉ THÊM, không sửa điều đã chốt: `diff -ru modules/ux-writing/<base | domains/<domain>> "$RUN/modules/ux-writing/<…>" | grep '^-[^-]'` → rỗng.
   Có dòng bị sửa / xoá → khôi phục dòng gốc trong bản của RUN, không nhập phần sửa đó
3. Mọi luật mới `Trạng thái: ĐỀ XUẤT` · mã mới không trùng / không tái dùng · Nguồn trỏ bảng Nguồn · luật nằm đúng tầng (chỉ đúng cho 1 lĩnh vực → sub-domain)
4. Kiểm nguồn độc lập — Agent `web-fetch`, model `haiku`, chạy nền: ≥ 3 dòng Mẫu chữ thật (mỗi đối thủ 1) + MỌI điều luật dẫn văn bản pháp lý.
   Brief cho agent: URL + chữ cần thấy → VERIFIED / NOT FOUND / PAGE NOT READABLE + trích ngắn. Không khớp → sửa trong research.md: mẫu thành "(chưa xác minh)" hoặc bỏ; luật chỉ dựa nguồn hỏng → bỏ luật
5. Đọc lướt nội dung luật: mâu thuẫn chỉ thị tổ chức / `modules/ux-writing/base/context.md` (thuật ngữ nội bộ, ngành hàng của từng thương hiệu) → sửa, ghi lại trong báo cáo

## 5. Nhập
```bash
cp -R "$RUN"/modules/ux-writing/domains/<domain>/. modules/ux-writing/domains/<domain>/   # luật nền: cp "$RUN"/modules/ux-writing/base/*.md modules/ux-writing/base/
node modules/ux-writing/scripts/uxw.ts uxw_check   # 0 error — warn thì xử lý
node modules/ux-writing/scripts/uxw.ts uxw_build
```
Luật nền đổi → `uxw_check` soát lại luôn `Thay cho` của mọi domain.

## 6. Báo cáo + duyệt
- Bảng ≤ 3 cột: Phần · số luật / dòng mới · ghi chú (luật thay luật tầng trên, mẫu chưa xác minh)
- 3–5 phát hiện đáng chú ý nhất (có số) + điểm cần chủ SP chốt (vd 2 cách xưng hô đang lẫn)
- Hỏi "Duyệt ngay?" → skill `uxw-create` mục B
- research.md có "Đề xuất đưa lên luật nền" → hỏi user, đồng ý thì ghi bằng `uxw_rule_add` scope `base`

## Không được
- KHÔNG để Codex ghi thẳng vào repo · KHÔNG nhập khi `uxw_check` của RUN còn error
- KHÔNG đổi `Trạng thái` sang ÁP DỤNG ở bước này — duyệt là việc của chủ SP
- KHÔNG giữ mẫu chữ / điều luật đã kiểm mà không thấy — "(chưa xác minh)" hoặc bỏ
