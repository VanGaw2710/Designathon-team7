# Máy của platform UX Writing

Mọi logic nằm ở đây. Luật (dữ liệu) ở `modules/ux-writing/`, màn hình ở `src/components/writing/`. Bản đồ cả repo: [README.md](../../README.md).

## Mỗi ngăn làm 1 việc

| Ngăn | Để làm gì | Nhận vào → trả ra | Có AI | Có ghi file luật |
|---|---|---|---|---|
| `core/` | Đọc file luật, gộp nền + domain + sub-domain | tên bộ luật → bộ luật đã gộp | Không | Chỉ bản gộp |
| `lint/` | Máy kiểm. `lint.ts` soát câu chữ, `check.ts` soát chính kho luật | câu chữ → lỗi kèm mã luật | Không | Không |
| `edit/` | Cửa ghi duy nhất vào kho luật: cấp mã, bỏ phần sai, lỗi thì trả file cũ | luật nháp → luật có mã | Không | Có |
| `ai/` | Cổng gọi AI: chọn model, ép khuôn trả lời, chạy nền | lời dặn → JSON | Có | Không |
| `rewrite/` | AI chấm và viết lại. `feedback.ts` biến góp ý thành luật nháp | câu chữ → bản sửa + lỗi | Có | Không |
| `create/` | "Tạo mới": AI dựng khung, viết luật từng phần thành nháp. Người tick rồi mới lưu | vài dòng mô tả → nháp → luật | Có | Qua `edit/` |
| `research/` | AI lên mạng đọc trang gốc, đề xuất luật có nguồn | domain → luật có nguồn | Có | Qua `edit/`, chỉ thêm |
| `tools.ts` | Danh sách lệnh cho agent và `modules/ux-writing/scripts/uxw.ts` | | | |
| `view.ts` | Dữ liệu cho màn hình, chỉ đọc | | | |

Lời dặn AI (`prompt*.md`) nằm ngay trong ngăn dùng nó. Sửa file `.md` đó là đổi cách AI làm từ lần chạy sau, không phải sửa code.

## Ai được gọi ai

Chỉ gọi xuống, không gọi ngược:

```
tools.ts · view.ts · route.ts          cửa vào
      ↓
rewrite/ · create/ · research/         năng lực có AI
      ↓
ai/ · edit/ · lint/                    đồ dùng chung
      ↓
core/                                  nền, không biết ai ở trên
```

Nhờ vậy tối ưu 1 ngăn không lan sang ngăn khác. Vd đổi AI chỉ sửa `ai/engine.ts`; `lint/` không biết AI là gì nên chạy được cả ở bản production.

## Tối ưu chỗ nào thì mở file nào

| Muốn | File |
|---|---|
| Đổi cách xếp thư mục luật | `core/layout.ts`. Đây là file duy nhất biết luật nằm ở đâu |
| Đổi khuôn file luật | `core/parse.ts`, kèm `.claude/rules/writing.md` và `modules/ux-writing/templates/` |
| Thêm kiểu soát (vd đếm số câu) | `core/checks.ts` |
| Đổi cách tự nhận sub-domain | `detectSubs` trong `core/packs.ts` |
| Kho luật báo thêm loại lỗi | `lint/check.ts` |
| Đổi model, thời gian chờ, thêm máy AI khác | `ai/engine.ts` |
| AI viết lại hay hơn | `rewrite/prompt-fix.md` |
| Góp ý thành luật chuẩn hơn | `rewrite/prompt-rule.md` |
| AI chia sub-domain hợp hơn | `create/prompt-outline.md` |
| AI gợi ý luật sâu hơn | `create/prompt-part.md` |
| Máy bỏ bớt gợi ý kém | `create/clean.ts` |
| Research đúng nguồn hơn | `research/prompt.md` |

## Thêm 1 năng lực mới

1. Tạo ngăn `src/writing/<năng lực>/`: 1 file code, thêm `prompt.md` nếu cần AI (gọi qua `askJson` của `ai/`)
2. Cho agent dùng: thêm 1 mục trong `tools.ts`
3. Cho màn hình dùng: thêm 1 dòng vào bảng việc `DEV` trong `src/app/api/writing/route.ts`, 1 component trong `src/components/writing/`, 1 trang trong `src/app/(workspace)/writing/`
4. Ghi luật thì đi qua `edit/`, không tự ghi file

## Quy ước

- Node chạy thẳng file `.ts` (cho dòng lệnh) nên import bằng đường dẫn tương đối, có đuôi `.ts`, không dùng `@/`
- Component chỉ được `import type` từ đây. Các file này đọc đĩa, kéo giá trị sang trình duyệt là hỏng
- AI không chạm file luật: nó trả JSON, máy kiểm rồi mới ghi, và luôn ghi ở trạng thái ĐỀ XUẤT
- AI và việc ghi chỉ chạy ở `npm run dev`. Bản production chỉ xem và Soát nhanh
- Mỗi lần gọi AI để lại lời dặn + câu trả lời ở `~/codex-runs/`. AI trả sai thì mở ra xem
