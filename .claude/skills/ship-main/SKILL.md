---
name: ship-main
description: Đưa việc đang làm lên main rồi push — push main = deploy production nếu repo nối Vercel. Chạy được ở checkout main lẫn worktree. Dùng khi user gõ /ship-main hoặc nói "push", "push main", "ship", "deploy", "commit và push", "merge vào main rồi push". KHÔNG tự chạy khi user chưa bảo push.
---

# /ship-main — commit → lên main → push (2026-11-25, back-port từ DMX-AI-UI)

> User chốt 2026-11-25: 1 lệnh cho cả vòng; chạy được ở cả checkout main lẫn worktree; **push xong là thôi, KHÔNG chờ deploy**.
> Repo chưa có remote `origin` (template / repo mới) → script dừng ngay, không đụng gì.

## Các bước
1. `git status --short` — còn file sửa thì **commit trước**:
   - Message tiếng Việt theo khuôn repo: `<Vùng> QC yyyy-mm-dd: <điểm chính · cách nhau bằng ·>` (vd `Thanh toán QC 2026-11-25: …`),
     việc không phải QC thì mô tả ngắn. Dòng cuối là dòng `Co-Authored-By` theo hướng dẫn attribution của phiên
   - `git add` **theo tên file**. Ở checkout main KHÔNG `git add -A` — file untracked không thuộc việc này không được đụng
   - User chỉ bảo "push" mà còn file sửa không rõ của việc nào → liệt kê, hỏi 1 câu
2. Chạy `bash scripts/ship-main.sh` — script tự: kiểm sạch → theo kịp origin → (worktree) rebase lên main nếu main đã đi tiếp → fast-forward main → push
3. Gặp dòng `DỪNG:`
   - **Repo chưa có remote** → báo user 1 dòng; KHÔNG tự thêm remote
   - **Checkout main có file sửa dở** → việc của phiên khác: báo tên file, hỏi user. KHÔNG stash / commit / checkout hộ
   - **Rebase xung đột** (script đã abort) → `git rebase main`, gộp từng chỗ: giữ cả 2 phía khi bổ sung cho nhau, comment `QC yyyy-mm-dd`
     mới hơn thắng, KHÔNG regress quyết định QC/PO; giữ đủ `data-id` (grep trước/sau) → `git rebase --continue` → chạy lại script.
     Không chắc phía nào đúng → hỏi user đúng chỗ đó
   - **main rẽ nhánh với origin/main** → hỏi user
4. Báo 1–2 dòng: hash + các commit vừa lên. Không mở trang deploy, không chờ deploy
