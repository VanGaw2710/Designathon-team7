<!-- 2026-12-17 — Tạo. Bộ luật cổng cho khâu 1 + khâu 4 (gia-dinh-workflow-e2e.md §3). Skill handoff-check áp file này — sửa luật ở đây, không sửa trong skill. -->

# Luật cổng bàn giao

2 cổng. Mỗi luật: **khi nào** → **phát hiện gì** · mức (`chan` = chặn chuyển tay · `nhac` = cho qua kèm nhắc) · **vai** phải làm.
Một cổng **Chặn** khi còn ≥ 1 phát hiện `chan` đang mở. Hết → **Qua** (còn `nhac` thì "Qua, có nhắc").

Nguồn ở mỗi mốc (`replay/<NN>-…/`): `brd.md` (nguồn chuẩn nghiệp vụ) · `mo-ta-cho-ba.md` (bản rút gọn cho BA, có thể chưa có) · `no-ky-thuat.md` (bảng nợ).
**BRD là chuẩn** khi mâu thuẫn (quyết định PO 15/09) — luật nào cũng sửa phía bản khác theo BRD, không ngược lại.

## Cổng k1 — Khâu 1 → 2 · Nguồn sự thật → dựng

| Mã | Khi nào | Phát hiện | Mức | Vai |
|---|---|---|---|---|
| K1-1 | Một yêu cầu mới / đổi trong BRD không ghi ai chốt, ngày nào, hay căn cứ tài liệu nào | `[Không nguồn]` — chưa được dựng | chan | PO |
| K1-2 | 2 chỗ trong nguồn nói khác nhau về cùng 1 thứ (BRD ↔ bản cho BA ↔ bảng nợ, hoặc 2 mục trong BRD) | Mâu thuẫn — nêu 2 câu, 2 vị trí | chan | PO |
| K1-3 | Cùng 1 quyết định đổi chiều ≥ 2 lần trong cửa sổ chạy lại (so các mốc trước) | Quyết định chưa ổn định — hỏi ai là người chốt cuối và vì sao đổi | chan | PO |
| K1-4 | Giả định dựa vào hệ thống / bên ngoài chưa có bằng chứng đã thử (kênh gửi tin, tổng đài, CRM nhận được…) | Giả định rủi ro — ghi **cách kiểm rẻ nhất** | nhac | PO |

## Cổng k4 — Khâu 4 · Bàn giao BA

| Mã | Khi nào | Phát hiện | Mức | Vai |
|---|---|---|---|---|
| K4-0 | Mốc chưa có `mo-ta-cho-ba.md` | Chưa có bản cho BA — cổng chưa mở được | chan | PO |
| K4-1 | BRD đổi ở mốc này mà phần tương ứng trong bản cho BA không đổi theo, hoặc bản cho BA ghi khác BRD | Bản cho BA lệch BRD — sửa bản BA theo BRD | chan | PO |
| K4-2 | Mục nợ còn mở trong `no-ky-thuat.md` không có người / vai nhận | Nợ chưa có owner | chan | PO |
| K4-3 | Thay đổi chạm hệ thống ngoài (CRM · tổng đài OTP / SMS · GTM / GA4 · CMS · Pháp chế) mà không có dòng xác nhận vai phụ trách đã biết / đã duyệt | Cần xác nhận của vai đó | chan | vai phụ trách (BA CRM · BA Web · Pháp chế · …) |
| K4-4 | BRD còn câu hỏi mở đánh dấu chặn phát hành | Câu chặn phát hành còn mở | chan | vai được giao câu đó |
| K4-5 | Thay đổi chỉ là câu chữ / hiển thị, không đổi nghiệp vụ, không chạm hệ thống ngoài | Cho qua — BA đọc lại đoạn đổi | nhac | BA Web |

## Đóng phát hiện
- Mốc sau có bằng chứng đã xử lý (BRD / bản BA sửa, có dòng xác nhận, nợ có owner…) → `trang_thai: xong` + `dong_moc`. Không xoá phát hiện — để thấy cổng chặn bao lâu
- Không tìm thấy bằng chứng → giữ `mo`, KHÔNG đoán là đã xong
