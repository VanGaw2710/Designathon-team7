# Bộ PRD KINTRA · Phần chung (đọc trước mọi PRD luồng)

## 0. Đọc trước khi vào nội dung

**Bộ tài liệu này giải quyết vấn đề gì:** cho người code biết mỗi màn của KINTRA phải có thông tin gì và chạy đúng ra sao, để AI QC mở prototype và chấm từng màn đạt hay chưa.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Web app KINTRA (prototype Next.js trong `viecnhanh-prototype/`, theo nhánh `main`)
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối để chấm.

**Vì sao có bộ này:** Sau buổi team chốt sơ đồ (Đối tượng · Business · Platform), file `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` liệt kê tính năng và các màn còn thiếu. Bộ PRD này biến danh sách đó thành yêu cầu kiểm được, cho cả màn đã có lẫn màn mới.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc (trong file này) | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §1, §2, §4, §6 | §5, §10, §11 | Chọn luồng, mở PRD của luồng đó, dựng theo §5 và §6 của PRD |
| AI QC | §1, §2, §4, §5 | §3, §8, §10, §11 | Chạy QC theo §5. Áp luật chung ở §4 cho mọi màn |
| Không cần đọc: designer, giám khảo | — | — | Đọc file brainstorm ở trên |

**Đọc xong thì làm được gì:** biết luồng nào nằm ở file nào, màn nào thuộc luồng nào, luật nào áp cho mọi màn, và cách chạy một lượt QC.

**Phần chưa quyết (chung cho cả bộ):** xem §9. Không tự suy diễn phần này, hỏi PO.

---

## 1. Bộ tài liệu gồm gì

| Luồng | File | Màn trong luồng |
|---|---|---|
| L1 · Người lao động vào app và dựng hồ sơ | [L1-vao-app-dung-ho-so.md](L1-vao-app-dung-ho-so.md) | N01–N05 |
| L2 · Tìm việc và ứng tuyển | [L2-tim-viec-ung-tuyen.md](L2-tim-viec-ung-tuyen.md) | N06–N10 |
| L3 · Theo dõi kết quả, nhận việc, ứng lương | [L3-theo-doi-nhan-viec-ung-luong.md](L3-theo-doi-nhan-viec-ung-luong.md) | N11–N14, H09 |
| L4 · Nâng hồ sơ, học và gói Plus | [L4-nang-ho-so-hoc-plus.md](L4-nang-ho-so-hoc-plus.md) | N15–N18 |
| L5 · HR đăng ký và xác minh công ty | [L5-hr-dang-ky.md](L5-hr-dang-ky.md) | H01 |
| L6 · HR đăng tin bằng AI và quản lý tin | [L6-hr-dang-tin.md](L6-hr-dang-tin.md) | H02, H03 |
| L7 · HR xử lý hồ sơ trong 24 giờ | [L7-hr-xu-ly-ho-so.md](L7-hr-xu-ly-ho-so.md) | H04–H06 |
| L8 · HR mua gói Tuyển nhanh, đẩy tin, thanh toán | [L8-hr-goi-day-tin.md](L8-hr-goi-day-tin.md) | H07, H08 |

---

## 2. Danh mục màn (27 màn và khối)

Mã màn: **N** là màn của người lao động, **H** là màn của HR. "Mức của màn" cho biết màn đó bắt buộc phải có hay chỉ nên có (xem §6).

| Mã | Màn | Đường dẫn (route) | Luồng | Tình trạng | Mức của màn |
|---|---|---|---|---|---|
| N01 | Đăng nhập | `/worker` | L1 | Có sẵn | MUST |
| N02 | Onboarding 3 câu + quét thẻ cư trú | `/worker/onboarding` | L1 | Có sẵn | MUST |
| N03 | AI dựng hồ sơ | `/worker/analyzing` | L1 | Có sẵn, sửa nhẹ | MUST |
| N04 | Bản đồ cơ hội (khối) | trong N03 và đầu N06 | L1 | Mới | SHOULD |
| N05 | Hồ sơ của tôi | `/worker/profile` | L1 | Có sẵn, sửa nhẹ | MUST |
| N06 | Danh sách việc | `/worker/jobs` | L2 | Có sẵn, sửa nhẹ | MUST |
| N07 | Chi tiết việc | `/worker/jobs/[id]` | L2 | Có sẵn, sửa nhẹ | MUST |
| N08 | Gửi hồ sơ (bảng xác nhận + câu hỏi thêm) | trong N07 | L2 | Có sẵn | MUST |
| N09 | Hỏi trợ lý AI | `/worker/ask` | L2 | Có sẵn | SHOULD |
| N10 | Hỏi senpai (bảng trượt) | trong N07 | L2 | Có sẵn | SHOULD |
| N11 | Hồ sơ đã gửi | `/worker/applications` | L3 | Có sẵn | MUST |
| N12 | Kênh Zalo OA | `/zalo-oa` | L3 | Có sẵn | SHOULD |
| N13 | Học an toàn | `/worker/safety` | L3 | Có sẵn | SHOULD |
| N14 | Ví ứng lương | `/worker/wallet` | L3 | Có sẵn, thêm đường vào | SHOULD |
| H09 | Xác nhận ca (HR) | `/hr/attendance` | L3 | Mới | SHOULD |
| N15 | Nâng hồ sơ | `/worker/improve?job=<id>` | L4 | Có sẵn, sửa nhẹ | MUST |
| N16 | Học & ôn thi | `/worker/learn?cert=<id>` | L4 | Mới | SHOULD |
| N17 | Gói Plus | `/worker/plus` | L4 | Mới | SHOULD |
| N18 | Gợi ý Plus (bảng trượt dùng chung) | trong N05, N14, N16 (chỉ mở khi bấm) | L4 | Mới | SHOULD |
| H01 | Đăng ký HR | `/hr/signup` | L5 | Mới | MUST |
| H02 | Tin tuyển dụng | `/hr/jobs` | L6 | Mới | MUST |
| H03 | Đăng tin bằng AI | `/hr/jobs/new`, `/hr/jobs/[id]/edit` | L6 | Mới | MUST |
| H04 | Tổng quan HR | `/hr` | L7 | Có sẵn, sửa nhẹ | MUST |
| H05 | Hồ sơ theo tin | `/hr/jobs/[id]` | L7 | Mới | MUST |
| H06 | Chi tiết ứng viên | `/hr/candidates/[id]` | L7 | Có sẵn, sửa nhẹ | MUST |
| H07 | Gói & thanh toán | `/hr/plan` | L8 | Mới | SHOULD |
| H08 | Đẩy tin (bảng trượt) | trong H02, H03, H07 | L8 | Mới | SHOULD |

**Ngoài phạm vi:** `/hub` (trang giới thiệu bài thi), `/` (trang chuyển hướng), bảng Demo.

---

## 3. Bối cảnh và người dùng

### 3.1 Hai người dùng

| | Người lao động | HR nhà máy |
|---|---|---|
| Người mẫu trong prototype | Nguyễn Tuấn Anh, 26 tuổi, thợ tiện CNC, Kỹ năng đặc định 1, đang ở Aichi | Sato, HR của nhà máy mới ở Toyota |
| Thiết bị | Điện thoại, lúc nghỉ giữa ca hoặc sau ca | Máy tính ở văn phòng |
| Ngôn ngữ | Tiếng Việt (có thêm Anh, Nhật) | Tiếng Nhật (có thêm Anh) |
| Đang làm gì để tìm việc / tìm người | Hỏi bạn bè, nhóm Facebook / LINE, Hello Work | Thuê agency, trả thêm 25–35% trên mỗi giờ lương |
| Cần gì | Việc đúng visa, đúng tay nghề, lương thực nhận rõ, có kết quả nhanh | 300 người trong tuần đầu, hồ sơ đã kiểm visa, quyết định trong 24 giờ |

### 3.2 Sáu phát hiện từ báo cáo Milestone 1 (dùng làm "vì sao" trong mọi PRD)

| Mã | Phát hiện |
|---|---|
| PH0 | Đổi việc mất khoảng 2 tháng không có lương, phải quẹt thẻ hoặc vay bạn |
| PH1 | Nhà máy ở Aichi thiếu người (1,5–2 chỗ cho 1 người tìm việc), đang trả agency 25–35% |
| PH2 | Muốn đi làm trong 48 giờ thì nút thắt là visa, không phải ghép người với việc |
| PH3 | Đăng ký bằng tin nhắn tự do thì thiếu dữ liệu có cấu trúc mà HR Nhật cần |
| PH4 | Không học an toàn và không đọc được biển báo nên người mới hay nghỉ ngay tuần đầu |
| PH5 | Ứng lương phải là ứng phần lương đã làm. Nếu làm như cho vay thì phạm luật cho vay |

---

## 4. Luật chung (áp cho mọi màn, AI QC luôn kiểm)

Luật chung có mã **LC**. Vi phạm một luật chung thì màn đó **chưa đạt**, dù mọi dòng khác đều đạt.

| Mã | Luật | Cách kiểm |
|---|---|---|
| LC-01 | **Visa.** Người đã có hồ sơ không thấy tin sai visa trong danh sách việc. Mở thẳng link một tin sai visa thì thấy lý do và không có nút gửi hồ sơ. HR không thấy hồ sơ của người sai visa. | Sửa hồ sơ sang visa Kỹ sư, rồi mở N06, N07 và H04 |
| LC-02 | **Miễn phí cho người lao động.** Xem việc, AI chấm, ứng tuyển, theo dõi hồ sơ, hỏi AI, hỏi senpai, học an toàn, báo việc qua Zalo luôn miễn phí. Không màn nào khoá những phần này sau gói trả phí. Gói Plus không xuất hiện trong bước gửi hồ sơ (N08) và không có quyền lợi kiểu "ưu tiên hồ sơ". | Đi hết N01–N14 khi chưa có Plus |
| LC-03 | **Tin Tài trợ.** Chỉ lên đầu trong nhóm cùng mức phù hợp. Luôn có nhãn "Tài trợ" ở cả 3 ngôn ngữ. Không bao giờ hiện cho người sai visa. | Đẩy một tin ở mức "Có thể phù hợp", rồi xem N06 |
| LC-04 | **Số dự đoán phải ghi rõ.** Lương thực nhận, ngày bắt đầu sớm nhất, dự báo số ứng viên, khoản tiết kiệm so với agency luôn có chữ "ước tính" hoặc "dự kiến" ngay cạnh. | Tìm chữ đó cạnh mỗi con số |
| LC-05 | **Giấy tờ riêng tư.** Trước khi được nhận việc, app không có ô nhập số My Number hay số tài khoản ngân hàng. HR thấy tư cách lưu trú và trạng thái "đã kiểm", không thấy số thẻ cư trú. Số tài khoản luôn bị che (ví dụ ••4821). | N08, H06, N14 |
| LC-06 | **Ứng lương.** Chỉ tính trên ca đã được nhà máy xác nhận, tối đa 50%, phí chuyển cố định, không lãi suất, luôn có câu "không phải khoản vay". | N14 |
| LC-07 | **24 giờ.** Mỗi hồ sơ có hạn 24 giờ để HR trả lời (chỉnh được tốc độ thời gian trong bảng Demo). Quá hạn thì hồ sơ tự đóng, người lao động thấy trạng thái quá hạn và 3 việc khác. Tạm dừng tin không xoá hạn của các hồ sơ đang chờ. | Tăng tốc thời gian trong bảng Demo |
| LC-08 | **Ngôn ngữ.** Màn người lao động đủ tiếng Việt, Anh, Nhật. Màn HR đủ tiếng Nhật, Anh. Đổi ngôn ngữ thì mọi dòng thông tin bắt buộc vẫn hiện, và không sót chữ của ngôn ngữ khác. Được giữ: tên riêng, chữ Nhật trên biển báo, tên giấy tờ Nhật có kèm nghĩa. Ngoại lệ: N12 (Zalo OA) chỉ có tiếng Việt và Anh, theo thiết kế của kênh này. | Đổi "Ngôn ngữ Worker" / "Ngôn ngữ HR" trong bảng Demo |
| LC-09 | **Không lôi kéo bằng quà.** Tin tuyển và mọi màn trước khi được nhận không có câu kiểu "ứng tuyển được tặng Plus / quà / tiền". Plus do nhà máy tặng chỉ hiện ra sau khi người lao động đã được nhận. | N06, N07, N08 |
| LC-10 | **Người lao động không thấy điểm %.** Người lao động chỉ thấy mức bằng chữ (Rất phù hợp · Có thể phù hợp · Chưa phù hợp) kèm lý do ✓ ✗. HR thấy mức phù hợp và phần phân tích điểm. | N03, N06, N07, N15 |
| LC-11 | **Lý do từ chối.** HR chọn lý do trong danh sách có sẵn, lời lẽ nhẹ nhàng. Người lao động thấy đúng lý do đó, kèm gợi ý. | Từ chối ở H06, rồi xem N11 |
| LC-12 | **Dữ liệu giả lập phải ghi rõ.** Chỗ nào giả lập (mã QR, ví mẫu, nơi học, giá gói, tra cứu số pháp nhân, thanh toán) phải có chữ "minh hoạ", "bản demo" hoặc "mô phỏng". | Mọi màn mới |

---

## 5. Cách AI QC chạy

### 5.1 Chuẩn bị
1. Lấy nhánh `main` mới nhất. Bộ PRD viết theo bản này (thương hiệu KINTRA, có xem việc không cần đăng nhập).
2. Chạy prototype bằng cấu hình `viecnhanh` trong `.claude/launch.json` (cổng 6868), hoặc lệnh `npm --prefix viecnhanh-prototype run dev -- -p 6868`.
3. Mở bảng Demo bằng phím **Shift + D**. Trước mỗi luồng, bấm reset dữ liệu demo.
4. Khi cần một người lao động đã có hồ sơ, bấm nạp hồ sơ mẫu Tuấn Anh trong bảng Demo.
5. Kiểm màn người lao động ở bề ngang điện thoại (375 px) **và** máy tính. Kiểm màn HR ở máy tính.
6. Dùng bảng Demo để dựng các trạng thái khó: tốc độ thời gian (cho quá hạn 24 giờ), quyết định của HR, ngưỡng "Rất phù hợp", trạng thái đối tác ứng lương (Bình thường / Tạm lỗi), ngôn ngữ của người lao động và của HR.

### 5.2 Dữ liệu mẫu và kết quả đúng phải thấy

| Dữ liệu | Giá trị | Kết quả đúng |
|---|---|---|
| Hồ sơ mẫu Tuấn Anh | Kỹ năng đặc định 1 · sản xuất công nghiệp, tiện CNC 3 năm, chưa có chứng chỉ, tiếng Nhật N4, đi làm được sau 30 ngày, ở Chiryu, sẵn sàng ở ký túc xá | — |
| Tin `mikawa-cnc` | Mikawa Precision · Vận hành máy tiện CNC · Toyota · ¥1.480/giờ · xoay ca · tăng ca 20 giờ/tháng · ký túc xá ¥22.000/tháng · thưởng chuyên cần ¥15.000 · cần 300 người · thử việc 3 tháng có gia hạn · nhà máy mới · đã xác minh | Với Tuấn Anh: **Rất phù hợp** |
| Tin `kariya-mill` | Kariya Parts Lab · Gia công phay CNC · Kariya · ¥1.450/giờ · ca ngày · tăng ca 25 giờ/tháng · không có ký túc xá · cần 12 người · đã xác minh | Với Tuấn Anh: **chưa tới** Rất phù hợp |
| Ứng viên `a-c3` (phía HR) | Hồ sơ đang chờ, sắp hết hạn 24 giờ | Có đếm ngược thời gian còn lại |

### 5.3 Với mỗi màn
1. Mở màn theo mục "Cách mở để kiểm" của màn đó, ở §6 trong PRD của luồng.
2. Màn mới chưa có route thì ghi **"Chưa có màn"**, bỏ qua các mã của màn đó và chuyển sang màn kế. Màn mức SHOULD hoặc COULD chưa dựng thì không đánh trượt cả luồng.
3. Kiểm từng dòng thông tin (mã dạng `N07.3`): dòng đó có hiện không, và có đúng luật ở cột "Luật / AC liên quan" không.
4. Dựng lần lượt từng trạng thái trong mục "Trạng thái phải có", kiểm lại các dòng liên quan.
5. Chạy các AC có nhắc tới màn này trong §5 của PRD.
6. Kiểm các luật chung (LC) mà cột "Cách kiểm" ở §4 có nhắc tới màn này.
7. Đổi ngôn ngữ (LC-08) và kiểm lại các dòng có mức MUST.

### 5.4 Cách chấm
- Mỗi mã nhận một trong 4 kết quả: **Đạt** · **Thiếu** (không thấy) · **Sai** (có nhưng sai luật hoặc sai dữ liệu) · **Không kiểm được** (ghi lý do, ví dụ thiếu dữ liệu demo).
- Mức của một dòng tính trong phạm vi màn của nó. Màn đã dựng thì các dòng MUST của màn phải đạt hết.
- Một màn **đạt** khi mọi dòng MUST và mọi AC mức MUST có nhắc tới màn đều Đạt, và không vi phạm luật chung nào. Dòng SHOULD hoặc COULD thiếu thì ghi chú, không đánh trượt.
- Không tự suy diễn: điểm nào nằm trong "Phần chưa quyết" của PRD thì ghi **"Bỏ qua · chưa quyết"**.
- Màn có thêm thông tin ngoài danh sách thì không tính là lỗi, trừ khi thông tin đó vi phạm luật chung.

### 5.5 Mẫu báo cáo

```
# QC <mã màn> · <tên màn> · <ngày> · nhánh <tên nhánh> @ <mã commit>
Kết luận: Đạt / Chưa đạt
Ngôn ngữ đã kiểm: VI / EN / JA
| Mã | Kết quả | Bằng chứng (chữ thấy trên màn, hoặc tên ảnh chụp) | Ghi chú |
|---|---|---|---|
| N07.1 | Đạt | "Vận hành máy tiện CNC · Mikawa Precision" | |
| N07.5 | Thiếu | Không thấy lý do ✓ ✗ ở trạng thái khách | Vi phạm L2-R04.b |
| LC-04 | Sai | Lương thực nhận không có chữ "ước tính" | |
Cần sửa (MUST trước, rồi tới SHOULD):
1. ...
```

---

## 6. Quy ước viết trong bộ PRD

- **Mức ưu tiên:** [MUST] bắt buộc (tính năng Chính) · [SHOULD] nên có (tính năng Phụ) · [COULD] có thì tốt · [WON'T] không làm lần này.
- **Mã:**
  - L là luồng: L1 đến L8.
  - R là yêu cầu: L2-R03 là yêu cầu số 3 của luồng 2.
  - AC (tiêu chí nghiệm thu) được ghi bằng chữ cái: L2-R03.b là AC thứ 2 của yêu cầu đó.
  - N, H là màn. N07.3 là dòng thông tin số 3 của màn N07.
  - LC là luật chung, PH là phát hiện từ Milestone 1.
- **AC** luôn viết dạng "Khi … thì …", và phải kiểm được bằng mắt trên prototype.
- **Không viết** (luật của PO):
  - bố cục, màu, kiểu chữ, hiệu ứng (UI/UX, để Figma lo);
  - SEO;
  - đo lường (metric, KPI, analytics, event tracking).

  Vì vậy so với mẫu PRD gốc: bỏ các mục "Success metrics", "UX & Design", "Performance", "Analytics". Mục "Phát hành" chỉ ghi "không áp dụng". Mục §6 của mỗi PRD đổi thành **"Thông tin bắt buộc trên từng màn"**: chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào.
- **Màn đã có:** PRD ghi cái màn **cần** có. Chỗ nào màn hiện tại còn thiếu thì AI QC báo ra. Đó là việc cần sửa ở màn, không phải lỗi của PRD.

---

## 7. Thuật ngữ

| Từ | Nghĩa trong bộ PRD này |
|---|---|
| Mức phù hợp | AI chấm hồ sơ với một tin. **Rất phù hợp** khi điểm ≥ ngưỡng. Prototype đang để mặc định 80, đổi được trong bảng Demo ("Ngưỡng “Rất phù hợp”"); Milestone 2 và Zalo OA dùng 85. Chưa chốt (Q7). **Có thể phù hợp** khi điểm ≥ ngưỡng − 20. Thấp hơn, hoặc trượt cổng visa, là **Chưa phù hợp**. Người lao động chỉ thấy chữ (LC-10). Code: `fitOf` trong `lib/scoring.ts` |
| Cổng visa | Bước kiểm tư cách lưu trú có được làm ngành của tin hay không. Trượt cổng thì luôn "Chưa phù hợp" và không ứng tuyển được. Code: `visaGate` |
| Lương thực nhận | Lương mỗi tháng **ước tính** sau khi trừ thuế, bảo hiểm, ký túc xá. Code: `takeHome` trong `lib/pay.ts` |
| Bắt đầu sớm nhất | Ngày **dự kiến** sớm nhất được đi làm, có tính thủ tục đổi tư cách lưu trú (khoảng 45 + 7 ngày). Code: `earliestStart`, `legalPath` trong `lib/start.ts` |
| Senpai | Người Việt đang làm ở chính nhà máy đó, đã xác minh chấm công, trả lời câu hỏi của người đang tìm việc (người hỏi được ẩn danh) |
| Thẻ cư trú (在留カード) | Thẻ người nước ngoài ở Nhật. Trên thẻ có ghi tư cách lưu trú và hạn thẻ |
| Tư cách lưu trú (在留資格) | Loại visa, quyết định người đó được làm ngành nào |
| Kỹ năng đặc định (特定技能) | Loại visa lao động có tay nghề, gồm số 1 và số 2, mỗi loại gắn với một ngành |
| My Number | Mã số cá nhân ở Nhật |
| Số pháp nhân (法人番号) | Mã 13 chữ số của công ty do Cục Thuế Nhật cấp, ai cũng tra được |
| 求人票 (kyujinhyo) | Phiếu tuyển dụng theo mẫu của Hello Work |
| 履歴書 (rirekisho) | CV theo mẫu Nhật |
| Zalo OA | Tài khoản chính thức của KINTRA trên Zalo, dùng để báo tin cho người lao động |
| Ứng lương | Nhận trước một phần lương của những ca đã làm. Không phải khoản vay |
| Gói Plus | Gói AI trả phí cho người lao động. Chỉ bán học và giấy tờ, không bán việc giới thiệu việc làm |
| Gói Tuyển nhanh | Gói trả theo tháng của HR: đẩy tin, gửi lời mời qua Zalo, nhãn Tuyển gấp, tặng Plus |
| Tin Tài trợ | Tin mà HR trả tiền để đẩy lên đầu nhóm cùng mức phù hợp |
| Bảng Demo | Bảng điều khiển của prototype, mở bằng Shift + D |

---

## 8. Quyết định đã chốt (2026-12-20) và phương án đã loại

### 8.1 Đã chốt
| Điểm | Quyết định |
|---|---|
| Hai gói trả phí | Cộng thêm vào phí giới thiệu (nhà máy trả theo người được nhận) và phí ứng lương, không thay |
| Tính năng cũ | Giữ cả 4: quét thẻ cư trú, học an toàn, ứng lương, báo việc qua Zalo |
| Gói Plus bán gì | Chỉ học và giấy tờ: ôn thi chứng chỉ, CV tiếng Nhật, luyện nói phỏng vấn, soi phiếu lương, trợ lý giấy tờ |
| Tin Tài trợ xếp ở đâu | Đầu nhóm cùng mức phù hợp, luôn có nhãn, không hiện cho người sai visa |
| Ai trả tiền Plus | Nhà máy tặng là chính (gói Tuyển nhanh kèm 3 tháng Plus cho người được nhận). Người lao động vẫn tự mua được |
| Màn Chuẩn bị ngày 1 | **Không làm.** Học an toàn vẫn mở từ thẻ trạng thái ở N11. Ví ứng lương có đường vào mới ở N05 |
| Màn HR Xác nhận ca | Giữ, mức SHOULD, nằm trong L3 |
| Ngôn ngữ | Màn mới đủ ngôn ngữ như màn cũ: người lao động Việt / Anh / Nhật, HR Nhật / Anh |
| Người đọc | Người code prototype và AI QC. AI QC kiểm trên prototype đang chạy |

### 8.2 Phương án đã loại
| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Thu tiền cho AI chấm mức phù hợp | Luật Nhật cấm thu tiền người tìm việc cho việc giới thiệu việc làm | Khi có ý kiến luật sư Nhật nói khác |
| Tin Tài trợ luôn đứng đầu cả danh sách | Người lao động gặp việc kém hợp trước, mất lời hứa "AI chấm công bằng" | — |
| Người lao động tự mua Plus là chính | Đúng lúc đổi việc họ có khoảng 2 tháng không lương (PH0) | Khi phỏng vấn cho thấy người lao động sẵn sàng trả |
| Màn Chuẩn bị ngày 1 | PO chọn giữ như cũ | Khi demo cần nối "được nhận → ngày đầu" rõ hơn |
| Chỉ bắt buộc một ngôn ngữ chính | PO chọn đủ ngôn ngữ như màn cũ | — |

---

## 9. Phần chưa quyết (chung)

| # | Điểm còn treo | Người quyết | Hạn |
|---|---|---|---|
| Q1 | Giá gói Plus và gói Tuyển nhanh | PO team 7 | Chưa có |
| Q2 | Số lượt gửi lời mời Zalo mỗi tháng của gói Tuyển nhanh | PO team 7 | Chưa có |
| Q3 | Lời mời Zalo từ gói Tuyển nhanh có tính vào giới hạn 3 gợi ý / tuần của Zalo OA không | PO team 7 | Chưa có |
| Q4 | Kiểm luật Nhật: gói Plus, việc nhà máy tặng Plus, nhãn Tài trợ, bảng phí và chính sách hoàn phí phải công bố cho HR | Người hiểu luật Nhật (chưa có) | Chưa có |
| Q5 | Ai xác minh công ty và duyệt tin, mất bao lâu (prototype giả lập 2 phút) | PO team 7 | Chưa có |
| Q6 | Chữ chính thức cho nhãn "Tài trợ" bằng tiếng Nhật và tiếng Anh | PO team 7 | Chưa có |
| Q7 | Ngưỡng "Rất phù hợp" là 80 (mặc định đang có trong prototype) hay 85 (Milestone 2, Zalo OA). Trong lúc chờ, QC dùng mặc định của prototype | PO team 7 | Chưa có |

→ AI QC gặp những điểm này thì ghi "Bỏ qua · chưa quyết". Người code không tự chọn, hỏi PO.

---

## 10. Danh sách PO soát nhanh (dùng cho từng PRD trước khi duyệt)

- [ ] §0 có đủ: trạng thái, yêu cầu gốc, bảng ai đọc phần nào, phần chưa quyết
- [ ] Bảng ai đọc phần nào khớp với người thật sẽ nhận PRD
- [ ] Tóm tắt 30 giây đủ rõ để người không đọc hết vẫn hiểu
- [ ] Phần vấn đề gắn với hành vi thật (từ Milestone 1), không phải ý kiến
- [ ] Mỗi yêu cầu có AC kiểm được trên prototype
- [ ] Mỗi màn có "Cách mở để kiểm", bảng thông tin bắt buộc, danh sách trạng thái
- [ ] Phần ngoài phạm vi ghi rõ
- [ ] Phụ thuộc (file code, luồng khác) đã ghi
- [ ] Câu hỏi mở có người quyết
- [ ] Không có phần UI/UX, SEO, đo lường

---

## 11. Tóm tắt trước khi viết (PO đã xác nhận ngày 2026-12-20)

- **Hiểu yêu cầu là:** một bộ PRD cho từng luồng của KINTRA. Mỗi PRD có yêu cầu, AC và danh sách thông tin bắt buộc của từng màn, để người code dựng màn và AI QC mở prototype kiểm màn đủ chưa.
- **Nền tảng:** web app KINTRA. Người lao động dùng điện thoại (tiếng Việt), HR dùng máy tính (tiếng Nhật). Viết theo prototype nhánh `main`.
- **Phạm vi:** 8 luồng, 27 màn và khối, cả màn đã có lẫn màn mới.
- **Ngoài phạm vi:** UI/UX, SEO, đo lường. Màn cho đội vận hành KINTRA. Thanh toán thật, AI thật.
- **Đã chốt:** xem §8.1.
- **Xong khi:** mỗi màn có bảng thông tin bắt buộc kèm cách mở trên prototype, mỗi yêu cầu có AC kiểm được, và AI QC làm theo §5 thì ra được báo cáo đạt / chưa đạt theo từng mã.
- **Giả định:** file ở `docs/prd/`, trạng thái Bản nháp. Chính = MUST, Phụ = SHOULD, Để sau = WON'T. Màn cũ ghi cái cần có, AI QC báo chỗ thiếu. AC dựa trên chữ và hành vi nhìn thấy (prototype chưa gắn `data-id`). Giá gói, thời gian duyệt tin, phần luật ghi "chưa có", không bịa.

---

## 12. Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |
| 0.1 | 2026-12-21 | Soát chéo cả bộ: thêm Q7 (ngưỡng 80 hay 85), ngoại lệ ngôn ngữ cho N12, sửa chỗ mở N18 | Claude, theo yêu cầu của PO team 7 |
