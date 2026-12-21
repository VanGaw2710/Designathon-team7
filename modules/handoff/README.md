<!-- 2026-12-17 — Tạo (bài cuối khoá, hướng C lai Drive) -->

# modules/handoff/ — cổng bàn giao BA / PM / PO

Giữ **cổng kiểm** trước mỗi lần chuyển tay. BA / PM viết tài liệu trên Google Docs / Sheets như thường lệ → kéo về `context/` (skill `context-sync`)
→ skill `handoff-check` đối chiếu theo `rules.md`, ghi phát hiện vào `gates.md` → tab **Tổng quan › Cổng bàn giao** hiện cổng nào đang chặn, việc của vai nào.

Bản demo chạy lại lịch sử LDP B2B Laptop 16/09 → 30/09/2026 (9 mốc, `replay/`) thay cho tài liệu kéo từ Drive.

## Chứa gì

| File | Là gì |
|---|---|
| `rules.md` | Bộ luật 2 cổng: k1 (khâu 1 → 2) · k4 (bàn giao BA) — mã luật, khi nào, mức, vai |
| `gates.md` | Kết quả mới nhất — skill ghi, UI đọc |
| `replay/<NN>-<ngày>-<commit>/` | Ảnh chụp tài liệu LDP ở từng mốc (đã che tên người + ID GTM / GA4 / Ads): `moc.md` · `brd.md` · `mo-ta-cho-ba.md` (từ mốc 03) · `no-ky-thuat.md` |
| `.claude/skills/handoff-check/` | Skill chạy 1 mốc |

## Định dạng `gates.md` (frontmatter, giá trị luôn là chuỗi)

```yaml
---
moc: 04                      # mốc đang xem
ngay: 2026-09-23 09:25
thay_doi: Xác thực SĐT: thêm bước OTP qua SMS…
cap_nhat: 2026-12-17 23:10   # lúc skill chạy
cong:
  - id: k1
    ten: Khâu 1 → 2 · Nguồn sự thật
  - id: k4
    ten: Khâu 4 · Bàn giao BA
items:
  - id: F04-1                # F<mốc>-<số>
    cong: k4
    luat: K4-3               # mã trong rules.md
    muc: chan                # chan · nhac
    vai: BA CRM
    tieu_de: Payload CRM thêm trường xác thực OTP — BA CRM chưa xác nhận
    viec: Câu hỏi / việc cần làm, 1 câu
    bang_chung: brd.md §8.2 · mo-ta-cho-ba.md §4.3
    trang_thai: mo           # mo · xong
    tu_moc: 04
    dong_moc:                # mốc đóng, khi xong
---
```

- Trạng thái cổng **không lưu** — UI tính: còn phát hiện `chan` đang `mo` → Chặn
- Chạy mốc N giữ phát hiện các mốc trước, chỉ thêm mới / đóng

## Lệnh
- Chạy 1 mốc: nhờ Claude "chạy mốc 04" (skill `handoff-check`)
- Xem: `npm run dev` → `/overview`
