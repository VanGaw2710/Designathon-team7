<!-- 2026-12-13 — Tạo (plan-modules P1, khung trống). 2026-12-16 — Thành module thật: platform UX writing từ repo ux-writing đưa vào khung (user chốt). -->

# modules/ux-writing/ — kho luật viết chữ + platform UX writing

Agent nhận task về chữ không cần dặn lại sản phẩm, giọng, định dạng: đọc đúng bộ luật rồi soát bằng máy.

**Luật xếp 3 tầng:** **nền** (`base/`, mọi domain) → **domain** (`domains/<domain>/domain.md`, có luật nền riêng) → **sub-domain** (`domains/<domain>/sub-domains/<tên>.md`, 1 lĩnh vực / file).
1 module luật = 1 thư mục `domains/<domain>/` (domain + các sub-domain của nó). Tầng dưới chỉ ghi điều KHÁC hoặc THÊM, thắng tầng trên bằng `Thay cho`.

**Năng lực** (tab UX Writing `/writing`, AI + ghi chỉ ở `next dev`):
máy kiểm (soát câu chữ + soát kho luật, không AI) · Sửa chữ `/writing/lint` (AI chấm + viết lại, góp ý → luật) ·
Tạo mới `/writing/create` (ghi vài dòng → AI dựng nháp domain / sub-domain / luật → user tick → lưu ĐỀ XUẤT; KHÔNG gọi là onboarding, KHÔNG bắt điền form dài) ·
Research (AI lên mạng → luật đề xuất có nguồn) · xem + duyệt `/writing/rules/<scope>`.

## Nhận task về chữ — dùng skill nào, gọi tool nào
| Task | Skill | File · tool |
|---|---|---|
| Viết / soát copy (nút, lỗi, toast, khuyến mãi, push…) | `uxw-write` | `uxw_context` (domain + `subs`) → viết → `uxw_lint` (bắt buộc) |
| Chủ SP góp ý đáng giữ khi sửa chữ | `uxw-write` | đọc lại luật cho chủ SP → đồng ý → `uxw_rule_add` (máy cấp mã, kiểm, sinh lại bản gộp) |
| Thêm domain · sub-domain · thêm luật · duyệt luật | `uxw-create` | soạn luật → chủ SP duyệt nội dung → `uxw_create` · duyệt: `uxw_approve` — chỉ mã user đồng ý |
| Research đối thủ / pháp lý / làm mới luật | `uxw-research` | Codex chạy nền (`gpt-6.2-sol`, effort `medium`) → soát → nhập → `uxw_check` |
| Hỏi "luật nào áp cho X, vì sao" | — | `uxw_context '{"domain":"<slug>","subs":["<sub>"]}'` hoặc `bundles/<domain>.md` |
| Sửa khuôn file luật · máy · màn hình | — | `.claude/rules/writing.md` (tự nạp) · `src/writing/README.md` |

- Tool: `node modules/ux-writing/scripts/uxw.ts <tool> '<json>'` — chạy không tham số để xem danh sách + cách gọi (`uxw_check` lỗi → exit 2)
- Sửa bất kỳ file nào trong `modules/ux-writing/` → `uxw_check` (0 error) rồi `uxw_build` trước khi báo xong
- Code của module nằm ngoài thư mục này: máy `src/writing/` · màn `src/components/writing/` · trang `src/app/(workspace)/writing/` · `src/app/api/writing/` · `src/lib/store/transaction.ts` · `modules/ux-writing/scripts/uxw.ts`
- Nháp Tạo mới + nhật ký Research: `.uxw-jobs/` (không commit — xoá không mất luật)

## Không được làm
- KHÔNG sửa tay `bundles/` (file máy sinh) · KHÔNG đổi / tái dùng mã luật — bỏ luật thì xoá khối, không đánh lại số
- KHÔNG đưa copy cho user khi chưa qua `uxw_lint`
- KHÔNG tự duyệt luật (`uxw_approve`) hay tự đổi luật cho chữ mình viết qua soát — luật đổi do chủ sản phẩm chốt
- Chữ của 1 màn cụ thể vẫn nằm trong file màn ở `modules/prototype/` — module này giữ LUẬT, không giữ copy từng màn
