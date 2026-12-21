# PRD L4 · Nâng hồ sơ, học và gói Plus

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** người lao động chưa đủ mức Rất phù hợp biết chính xác cần bổ sung gì cho một việc. Còn thiếu thật (chưa có chứng chỉ, tiếng Nhật chưa đủ) thì có lối học. Phần học sâu và giấy tờ nằm trong gói Plus trả phí, nhưng không bao giờ chặn việc tìm việc và ứng tuyển.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn người lao động của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có dòng Business "Bán AI subscription cho NLĐ". Milestone 2 nói mức dưới 85% thì gợi ý nâng tay nghề. PO đã chốt (00-chung §8.1) 3 điều:
- Plus chỉ bán học và giấy tờ;
- nhà máy tặng Plus là chính;
- người lao động vẫn tự mua được.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Sửa N15; dựng mới N16, N17, N18 |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm N15–N18 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết N15–N18 phải có thông tin gì, Plus bán gì và không được bán gì, Plus được và không được xuất hiện ở đâu.

**Phần chưa quyết:**
- Giá gói Plus (00-chung Q1). Màn ghi "giá minh hoạ".
- Thời gian dùng thử Plus là bao nhiêu ngày (L4-Q1).
- Kiểm luật Nhật cho việc bán Plus cho người tìm việc và việc nhà máy tặng Plus (00-chung Q4).
- Nội dung học thật lấy từ đâu, ví dụ đối tác trường dạy lái xe nâng (L4-Q2).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-02: miễn phí cho người lao động
- LC-04: số dự đoán phải ghi rõ
- LC-08: ngôn ngữ
- LC-09: không lôi kéo bằng quà
- LC-10: người lao động không thấy điểm %
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

**N15 Nâng hồ sơ** liệt kê những gì còn thiếu cho đúng một việc. Người lao động chọn những gì đúng sự thật, xem ngay mức mới, rồi lưu để AI chấm lại.

Thứ chưa có thật (chứng chỉ, tiếng Nhật) dẫn sang **N16 Học & ôn thi**:
- miễn phí: mục tiêu, lộ trình, nơi thi, 1 câu mẫu;
- trong Plus: đề thi thử, ngân hàng câu hỏi.

**N17 Gói Plus** nói rõ Plus có gì và những gì luôn miễn phí. Gói có 4 trạng thái: chưa dùng, dùng thử, được nhà máy tặng, hết hạn.

**N18 Gợi ý Plus** chỉ mở khi người dùng bấm vào một mục "Có trong Plus". Không bao giờ xuất hiện khi tìm việc và gửi hồ sơ.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Prototype đã có N15: AI gợi ý bổ sung thông tin cho một việc và chấm lại. Nhưng nếu người lao động **thật sự chưa có** chứng chỉ thì N15 dừng ở đó, không có lối đi tiếp. Team muốn bán gói AI cho người lao động, nhưng luật Nhật cấm thu tiền người tìm việc cho việc giới thiệu việc làm. Vì vậy Plus chỉ được bán phần học và giấy tờ.

### 1.2 Vấn đề
> **Người lao động muốn với tới việc tốt hơn, nhưng không biết thiếu gì, học ở đâu, mất bao lâu. Vì vậy họ ứng tuyển khi chưa đủ tiêu chí rồi bị từ chối, hoặc bỏ cuộc.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Tin tuyển ghi yêu cầu nhưng không nói thiếu thì làm sao | Milestone 2 (luồng gợi ý nâng tay nghề) | Trung bình |
| 2 | Thông tin học chứng chỉ ở Aichi chủ yếu bằng tiếng Nhật | Giả thuyết | Thấp |
| 3 | Khoảng 2 tháng không lương lúc đổi việc khiến người lao động khó tự trả tiền học | Milestone 1, PH0 | Cao |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA:** có nguồn thu từ người lao động mà không thu phí giới thiệu. Nguồn thu chính đến từ nhà máy tặng Plus.
- **Cho người lao động:**
  - biết đúng thứ còn thiếu cho từng việc;
  - có lộ trình học bằng tiếng Việt;
  - không bao giờ phải trả tiền để được tìm việc hay ứng tuyển.

### 2.2 Ngoài phạm vi
- Thanh toán thật.
- Nội dung học thật: video, đề thi thật.
- Plus làm hồ sơ được ưu tiên hoặc xếp cao hơn. Đây là điều **cấm**, không phải để sau.
- HR bật Tặng Plus (thuộc L8). Luồng này chỉ hiển thị kết quả phía người lao động.

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | Người lao động đang ở mức "Có thể phù hợp" với việc mình muốn. Ví dụ Tuấn Anh với tin `kariya-mill` |
| Người dùng phụ | Người lao động vừa được nhận ở nhà máy có tặng Plus |
| Họ đang làm gì thay thế | Hỏi bạn bè, tự tìm trường học bằng tiếng Nhật, hoặc ứng tuyển bừa |
| Mức đau | Trung bình |

---

## 4. Hành trình

### 4.1 Hiện tại
Thấy yêu cầu trong tin → không biết mình thiếu bao nhiêu → ứng tuyển → bị từ chối → không biết làm gì tiếp.

### 4.2 Mong muốn
1. Ở N07, chưa tới Rất phù hợp, bấm "Cập nhật kinh nghiệm" để sang N15.
2. Ở N15 có 2 lối:
   - **Đã có thật:** chọn, rồi lưu. Lên Rất phù hợp thì quay lại N07 để ứng tuyển.
   - **Chưa có:** bấm "Xem cách học" để sang N16. Học miễn phí phần cơ bản. Phần sâu cần Plus: bấm vào thì mở N18, xem gói ở N17.
3. Khi được nhận ở nhà máy có tặng Plus, N17 tự chuyển sang "được nhà máy tặng".

### 4.3 Lối vào
- **N15:**
  - nút "Cập nhật kinh nghiệm" và khối "Lộ trình tay nghề" ở N07;
  - gợi ý ở N04;
  - hồ sơ bị từ chối ở N11;
  - link "6" trong bảng Demo.
- **N16:** từ N15 và N04.
- **N17:** từ N05 (mới) và N18.
- **N18:** khi bấm mục "Có trong Plus" ở N05, N14, N16.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: nâng hồ sơ cho một việc

**[MUST] L4-R01 · Gợi ý bổ sung cho đúng một việc (N15)**
- AC:
  - [ ] L4-R01.a Khi Tuấn Anh mở `/worker/improve?job=kariya-mill`, thì thấy tên việc đang nâng, mức hiện tại bằng chữ, và danh sách gợi ý ghi rõ "chỉ dành cho việc này".
  - [ ] L4-R01.b Khi xem một gợi ý, thì gợi ý có:
    - việc cần bổ sung: chứng chỉ (kèm tên tiếng Nhật), mức tiếng Nhật, hoặc kỹ năng và năm kinh nghiệm;
    - chi tiết cần làm, ví dụ chụp ảnh chứng chỉ;
    - gợi ý này có đưa lên Rất phù hợp không.
  - [ ] L4-R01.c Khi chọn một hoặc nhiều gợi ý, thì mức sau khi bổ sung đổi ngay, trước khi lưu. Có 3 trường hợp: đã lên Rất phù hợp; đã tăng nhưng cần thêm mục; chưa đổi.
  - [ ] L4-R01.d Khi ở N15, thì luôn có lời nhắc chỉ chọn thông tin đúng sự thật, và HR sẽ kiểm tra chứng chỉ, tay nghề khi phỏng vấn.
  - [ ] L4-R01.e Khi hồ sơ đã đủ cho việc này, thì thấy câu báo và lối xem các việc khác.
  - [ ] L4-R01.f Khi xem N15, thì không có điểm % nào.
- Phụ thuộc: L1-R06.
- Ghi chú cho người code: `suggestImprovements(profile, job, weights)` (`lib/scoring.ts`) trả về danh sách gợi ý, mỗi gợi ý có cách áp vào hồ sơ và mức tăng.

**[MUST] L4-R02 · Lưu và AI chấm lại**
- AC:
  - [ ] L4-R02.a Khi chưa chọn mục nào, thì chưa lưu được, và thấy câu "Chọn ít nhất 1 mục".
  - [ ] L4-R02.b Khi bấm "Lưu & để AI chấm lại", thì hồ sơ được cập nhật, và thấy "AI đã chấm lại: mức cũ → mức mới". Lên Rất phù hợp thì có lối quay lại N07 để ứng tuyển.
  - [ ] L4-R02.c Khi lưu xong, thì mức mới cũng hiện ở N06 và N07 (xem L1-R08).
  - [ ] L4-R02.d Khi ở N15, thì có lối "Sửa toàn bộ hồ sơ" sang N05.
- Phụ thuộc: L4-R01.

**[SHOULD] L4-R03 · Chưa có thật thì có lối học**
- AC:
  - [ ] L4-R03.a Khi gợi ý là chứng chỉ hoặc tiếng Nhật, thì có lối "Chưa có? Xem cách học" sang N16 đúng chứng chỉ đó.
  - [ ] L4-R03.b Khi học xong và có chứng chỉ, thì lối "Đã có chứng chỉ? Thêm vào hồ sơ" ở N16 đưa về N15 của việc đang xem, hoặc về câu 2 ở N02.
- Phụ thuộc: L4-R01, L4-R04.

### 5.2 Giai đoạn 2: học và gói Plus (nên có)

**[SHOULD] L4-R04 · Học & ôn thi: phần miễn phí (N16, màn mới)**
- Mô tả: một trang cho mỗi chứng chỉ trong danh sách (xe nâng, hàn JIS, tiện cấp 3, móc cẩu), và một trang cho tiếng Nhật.
- AC:
  - [ ] L4-R04.a Khi mở `/worker/learn?cert=forklift`, thì thấy tên chứng chỉ bằng tiếng Việt và tên tiếng Nhật (フォークリフト運転技能講習).
  - [ ] L4-R04.b Khi mở N16, thì thấy có chứng chỉ này sẽ mở thêm bao nhiêu việc Rất phù hợp, kèm vài việc cụ thể.
  - [ ] L4-R04.c Khi xem lộ trình, thì có các bước (đăng ký, học, thi, nhận chứng chỉ, tải ảnh lên hồ sơ). Thời gian và chi phí ghi "ước tính", nơi học và thi ở Aichi ghi "minh hoạ".
  - [ ] L4-R04.d Khi xem N16, thì có 1 câu hỏi mẫu làm được miễn phí, có đáp án và giải thích.
  - [ ] L4-R04.e Khi xem N16, thì có câu "Tìm việc và ứng tuyển luôn miễn phí".
  - [ ] L4-R04.f Khi mở `/worker/learn` không có tham số, hoặc tham số sai, thì thấy danh sách các chứng chỉ và tiếng Nhật để chọn.
- Phụ thuộc: L1-R09 (cách đếm việc mở thêm).
- Ghi chú cho người code: tham số `cert` nhận `forklift`, `weld_jis`, `lathe_3`, `tamakake` (từ `CERTS`) hoặc `jlpt`.

**[SHOULD] L4-R05 · Học & ôn thi: phần trong Plus**
- AC:
  - [ ] L4-R05.a Khi chưa có Plus, thì các mục sâu (ngân hàng câu hỏi, đề thi thử, lịch học, nhắc học) ghi rõ "Có trong Plus". Bấm vào thì mở N18, không mở nội dung.
  - [ ] L4-R05.b Khi đang dùng thử hoặc được tặng Plus, thì các mục đó mở ra (nội dung mô phỏng, ghi rõ "minh hoạ").
  - [ ] L4-R05.c Khi Plus hết hạn, thì các mục đó khoá lại; phần miễn phí vẫn còn.
- Phụ thuộc: L4-R04, L4-R06.

**[SHOULD] L4-R06 · Gói Plus (N17, màn mới)**
- AC:
  - [ ] L4-R06.a Khi mở N17, thì thấy Plus gồm 5 thứ:
    - ôn thi chứng chỉ đầy đủ;
    - CV tiếng Nhật (履歴書);
    - luyện trả lời phỏng vấn;
    - soi phiếu lương;
    - trợ lý giấy tờ.
  - [ ] L4-R06.b Khi mở N17, thì thấy danh sách những gì luôn miễn phí: xem việc, AI chấm, ứng tuyển, theo dõi hồ sơ, hỏi trợ lý AI, hỏi senpai, học an toàn, báo việc qua Zalo. Có câu "Tìm việc và ứng tuyển luôn miễn phí".
  - [ ] L4-R06.c Khi mở N17, thì thấy câu Plus không làm hồ sơ được ưu tiên hay xếp cao hơn.
  - [ ] L4-R06.d Khi xem giá, thì giá ghi "giá minh hoạ". Trước khi mua thấy đủ: giá, chu kỳ, có tự gia hạn không, cách huỷ.
  - [ ] L4-R06.e Khi đổi trạng thái Plus, thì N17 hiện đúng 1 trong 4 trạng thái:
    - **chưa dùng:** lối dùng thử hoặc mua (mô phỏng);
    - **dùng thử:** còn mấy ngày;
    - **được [tên nhà máy] tặng:** tới ngày nào;
    - **hết hạn:** lối gia hạn.
  - [ ] L4-R06.f Khi mua hoặc dùng thử, thì không có ô nhập số thẻ thật, và bước thanh toán ghi "mô phỏng".
  - [ ] L4-R06.g Khi chọn trạng thái Plus trong bảng Demo, thì N17, N05 và N16 đổi theo.
- Phụ thuộc: không có.
- Ghi chú cho người code: thêm trạng thái Plus vào store (trạng thái, ngày hết hạn, nhà máy tặng). Thêm lựa chọn trạng thái Plus vào `components/DemoPanel.tsx`.

**[SHOULD] L4-R07 · Gợi ý Plus (N18): chỉ khi người dùng bấm**
- AC:
  - [ ] L4-R07.a Khi bấm một mục "Có trong Plus" ở N05, N14 hoặc N16, thì N18 mở ra với:
    - tên tính năng liên quan tới chỗ vừa bấm;
    - một câu nói tính năng đó làm được gì;
    - giá "minh hoạ";
    - câu "Tìm việc và ứng tuyển vẫn miễn phí";
    - lối xem gói (N17) và lối đóng.
  - [ ] L4-R07.b Khi vào bất kỳ màn nào, thì N18 không tự bật lên.
  - [ ] L4-R07.c Khi ở N06, N07, N08, N11, N13, thì không có N18 hay lời mời mua Plus.
  - [ ] L4-R07.d Khi đã có Plus (dùng thử hoặc được tặng), thì bấm mục đó mở thẳng nội dung, không mở N18.
- Phụ thuộc: L4-R06.

**[SHOULD] L4-R08 · Nhà máy tặng Plus**
- AC:
  - [ ] L4-R08.a Khi tin `mikawa-cnc` bật Tặng Plus (L8-R08) và Tuấn Anh bấm Nhận việc ở tin đó (L3-R05), thì N17 hiện "được Mikawa Precision tặng" và ngày hết hạn sau 3 tháng.
  - [ ] L4-R08.b Khi chưa nhận việc, thì N06, N07, N08 không nhắc gì tới việc tặng Plus.
  - [ ] L4-R08.c Khi đã đang dùng thử hoặc tự mua, thì Plus được tặng nối thêm vào thời hạn đang có, không mất ngày.
- Phụ thuộc: L3-R05, L4-R06, L8-R08.

### 5.3 Giai đoạn 3: có thì tốt

**[COULD] L4-R09 · CV tiếng Nhật (履歴書) từ hồ sơ.** Tính năng trong Plus: tạo bản xem trước 履歴書 từ dữ liệu hồ sơ, ghi "minh hoạ". Lối vào ở N05.

**[COULD] L4-R10 · Nhắc hạn thẻ cư trú.** Thuộc trợ lý giấy tờ trong Plus: nhắc trước khi thẻ hết hạn, dựa trên `Profile.cardExpiry`.

**[WON'T] L4-R11 · Không làm lần này, và không được làm:**
- thanh toán thật;
- nội dung học thật;
- mọi quyền lợi Plus liên quan tới thứ tự hồ sơ, độ hiện của hồ sơ, hay tốc độ HR trả lời.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4).

### N15 · Nâng hồ sơ
- **Route:** `/worker/improve?job=<id>` · **Tình trạng:** Có sẵn, sửa nhẹ (thêm lối sang N16) · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Nạp hồ sơ mẫu Tuấn Anh, mở `/worker/improve?job=kariya-mill` (link "6").
  2. Chọn từng gợi ý để thấy mức đổi. Bỏ hết để thấy câu "Chọn ít nhất 1 mục".
  3. Mở `/worker/improve?job=mikawa-cnc` để thấy trường hợp hồ sơ đã đủ.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N15.1 | Tên việc đang nâng, lối về danh sách hoặc N07 | MUST | `Job` từ tham số `job` | L4-R01.a |
| N15.2 | Mức hiện tại và mức sau khi bổ sung, bằng chữ, đổi ngay khi chọn | MUST | `fitOf`, `fitLabel` | L4-R01.c, LC-10 |
| N15.3 | Danh sách gợi ý "chỉ dành cho việc này": việc cần bổ sung, chi tiết, có lên Rất phù hợp không | MUST | `suggestImprovements` | L4-R01.b |
| N15.4 | Lời nhắc chỉ chọn thông tin đúng sự thật, HR sẽ kiểm tra khi phỏng vấn | MUST | Chữ cố định | L4-R01.d |
| N15.5 | Câu "Chọn ít nhất 1 mục" khi chưa chọn | MUST | — | L4-R02.a |
| N15.6 | Lối "Lưu & để AI chấm lại"; sau khi lưu thấy "AI đã chấm lại: cũ → mới" | MUST | — | L4-R02.b |
| N15.7 | Hồ sơ đã đủ cho việc này: câu báo và lối xem việc khác | MUST | — | L4-R01.e |
| N15.8 | Lối "Sửa toàn bộ hồ sơ" sang N05 | SHOULD | — | L4-R02.d |
| N15.9 | **Mới:** gợi ý chứng chỉ hoặc tiếng Nhật có lối "Chưa có? Xem cách học" sang N16 | SHOULD | — | L4-R03.a |
| N15.10 | Không có lời mời mua Plus ngay trên N15 | MUST | — | LC-02 |

**Trạng thái phải có:**
- chưa chọn;
- đã tăng nhưng chưa đủ;
- đã lên Rất phù hợp;
- đã lưu;
- hồ sơ đã đủ.

### N16 · Học & ôn thi (màn mới)
- **Route:** `/worker/learn?cert=<forklift|weld_jis|lathe_3|tamakake|jlpt>` · **Tình trạng:** Mới · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** mở `/worker/learn?cert=forklift`, rồi `/worker/learn`. Đổi trạng thái Plus trong bảng Demo (nếu đã có lựa chọn này) để thấy phần khoá mở ra. Chưa dựng thì ghi "Chưa có màn".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N16.1 | Tên chứng chỉ tiếng Việt và tên tiếng Nhật (hoặc mức tiếng Nhật) | MUST | `CERTS`, `JLPT` | L4-R04.a |
| N16.2 | Có chứng chỉ này thì mở thêm bao nhiêu việc Rất phù hợp, kèm vài việc cụ thể | MUST | `scoreMatch` với hồ sơ giả định | L4-R04.b |
| N16.3 | Lộ trình: các bước, thời gian "ước tính", chi phí "ước tính" | MUST | Dữ liệu mẫu (mới) | L4-R04.c, LC-04 |
| N16.4 | Nơi học và thi ở Aichi, ghi "minh hoạ" | MUST | Dữ liệu mẫu (mới) | LC-12 |
| N16.5 | 1 câu hỏi mẫu miễn phí, có đáp án và giải thích | MUST | Dữ liệu mẫu (mới) | L4-R04.d |
| N16.6 | Các mục sâu ghi "Có trong Plus"; bấm vào thì mở N18 | MUST | Trạng thái Plus | L4-R05.a |
| N16.7 | Câu "Tìm việc và ứng tuyển luôn miễn phí" | MUST | Chữ cố định | LC-02, L4-R04.e |
| N16.8 | Lối "Đã có chứng chỉ? Thêm vào hồ sơ" | SHOULD | — | L4-R03.b |
| N16.9 | Không có tham số hoặc tham số sai: danh sách chứng chỉ và tiếng Nhật | SHOULD | `CERTS` | L4-R04.f |

**Trạng thái phải có:**
- chưa có Plus (phần sâu khoá);
- có Plus (phần sâu mở);
- Plus hết hạn;
- không có tham số.

### N17 · Gói Plus (màn mới)
- **Route:** `/worker/plus` · **Tình trạng:** Mới · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** mở `/worker/plus`, hoặc vào từ N05. Đổi trạng thái Plus trong bảng Demo để thấy đủ 4 trạng thái. Để thấy trạng thái được tặng theo đúng luồng: bật Tặng Plus cho `mikawa-cnc` (L8), rồi làm L3 tới bước Nhận việc. Chưa dựng thì ghi "Chưa có màn".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N17.1 | Tên gói và câu nói gói dành cho học và giấy tờ | MUST | Chữ cố định | L4-R06.a |
| N17.2 | 5 quyền lợi: ôn thi chứng chỉ, CV tiếng Nhật (履歴書), luyện phỏng vấn, soi phiếu lương, trợ lý giấy tờ | MUST | Chữ cố định | L4-R06.a |
| N17.3 | Danh sách luôn miễn phí và câu "Tìm việc và ứng tuyển luôn miễn phí" | MUST | Chữ cố định | LC-02, L4-R06.b |
| N17.4 | Câu Plus không làm hồ sơ được ưu tiên hay xếp cao hơn | MUST | Chữ cố định | LC-02, L4-R06.c |
| N17.5 | Giá ghi "giá minh hoạ" | MUST | Chưa có (00-chung Q1) | LC-12, L4-R06.d |
| N17.6 | Trước khi mua: giá, chu kỳ, có tự gia hạn không, cách huỷ | MUST | — | L4-R06.d |
| N17.7 | Trạng thái gói: chưa dùng, dùng thử (còn mấy ngày), được [nhà máy] tặng (tới ngày), hết hạn (lối gia hạn) | MUST | Trạng thái Plus (mới) | L4-R06.e |
| N17.8 | Thanh toán ghi "mô phỏng", không có ô số thẻ thật | MUST | — | LC-12, L4-R06.f |

**Trạng thái phải có:**
- chưa dùng;
- dùng thử;
- được nhà máy tặng;
- hết hạn;
- vừa mua xong (mô phỏng).

### N18 · Gợi ý Plus (bảng dùng chung, mới)
- **Vị trí:** mở khi bấm mục "Có trong Plus" ở N05, N14, N16 · **Tình trạng:** Mới · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:**
  1. Trạng thái Plus "chưa dùng". Mở N16 rồi bấm một mục "Có trong Plus".
  2. Đi qua N06, N07, N08, N11, N13 để chắc chắn N18 không xuất hiện.
  3. Chuyển sang "dùng thử", bấm lại mục đó.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N18.1 | Tên tính năng Plus liên quan tới chỗ vừa bấm | MUST | — | L4-R07.a |
| N18.2 | Một câu nói tính năng đó làm được gì | MUST | — | L4-R07.a |
| N18.3 | Giá "minh hoạ" | MUST | Chưa có (00-chung Q1) | LC-12 |
| N18.4 | Câu "Tìm việc và ứng tuyển vẫn miễn phí" | MUST | Chữ cố định | LC-02 |
| N18.5 | Lối xem gói (N17) và lối đóng | MUST | — | L4-R07.a |
| N18.6 | Không tự bật lên; không có ở N06, N07, N08, N11, N13 | MUST | — | LC-02, L4-R07.b, L4-R07.c |
| N18.7 | Không nhắc nhà máy tặng Plus | MUST | — | LC-09 |

**Trạng thái phải có:**
- mở từ N05;
- mở từ N14;
- mở từ N16;
- đã có Plus (không mở N18).

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Trạng thái Plus là dữ liệu mới trong store: trạng thái, ngày hết hạn, tên nhà máy tặng. Không gắn vào `Profile`.
- Plus không được đọc trong `scoreMatch`, `fitOf`, cách xếp danh sách N06, hay màn HR (H04–H06).
- Nội dung học (lộ trình, nơi thi, câu hỏi mẫu) là dữ liệu mẫu, để trong một file dữ liệu riêng, mọi chỗ ghi "minh hoạ".
- Chữ mới thêm vào `lib/i18n.ts`, đủ Việt, Anh, Nhật.

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/scoring.ts` | Code | `suggestImprovements`, `scoreMatch`, `fitOf`, `fitLabel` |
| `lib/data.ts` | Code | `CERTS`, `JLPT`, `JOBS`, `Profile.cardExpiry` |
| `app/worker/improve/page.tsx` | Code | Màn N15 đang có |
| `components/DemoPanel.tsx` | Code | Thêm lựa chọn trạng thái Plus |
| L1 | Luồng | N04 dẫn sang N15, N16; N05 dẫn sang N17 |
| L2 | Luồng | N07 dẫn sang N15 |
| L3 | Luồng | Nhận việc thì kích hoạt Plus được tặng; N14 có mục soi phiếu lương |
| L8 | Luồng | HR bật Tặng Plus cho một tin |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Không thu phí người lao động cho giới thiệu việc làm** (LC-02). Plus chỉ bán học và giấy tờ, không đụng thứ tự hay độ hiện của hồ sơ. Việc này có được coi là thu phí giới thiệu trá hình không: chưa kiểm (00-chung Q4).
- [x] **Không lôi kéo bằng quà** (LC-09). Plus được tặng chỉ xuất hiện sau khi đã nhận việc. Nhà máy tặng Plus có bị coi là lôi kéo không: chưa kiểm (00-chung Q4).
- [x] **Bán gói theo kỳ:** trước khi mua phải thấy giá, chu kỳ, tự gia hạn, cách huỷ. Quy định bán gói online ở Nhật chưa kiểm (00-chung Q4).
- [x] **Thanh toán:** chỉ mô phỏng, không nhập số thẻ.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L4-Q1 | Thời gian dùng thử Plus là bao nhiêu ngày | PO team 7 | Chưa có | Mở |
| L4-Q2 | Nội dung học thật lấy từ đâu (đối tác trường học, trung tâm thi) | PO team 7 | Chưa có | Mở |
| L4-Q3 | Giá Plus (cùng 00-chung Q1) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| Người lao động nghĩ phải mua Plus mới có việc | Trung bình | Cao | Câu "luôn miễn phí" ở N16, N17, N18; Plus không bao giờ ở N06–N08 |
| Plus bị xem là thu phí giới thiệu trá hình | Thấp | Cao | Chỉ bán học và giấy tờ; cần ý kiến luật sư (00-chung Q4) |
| Người lao động chọn bừa ở N15 cho lên Rất phù hợp | Trung bình | Trung bình | Lời nhắc đúng sự thật; HR kiểm khi phỏng vấn; chứng chỉ ở trạng thái "chờ kiểm" |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L1](L1-vao-app-dung-ho-so.md), [L2](L2-tim-viec-ung-tuyen.md), [L3](L3-theo-doi-nhan-viec-ung-luong.md), [L8](L8-hr-goi-day-tin.md).
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`, mục gói KINTRA Plus.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Plus mở khoá AI chấm hoặc ứng tuyển không giới hạn | Luật Nhật cấm thu phí người tìm việc (00-chung §8.2) | Khi có ý kiến luật sư nói khác |
| Plus làm hồ sơ nổi bật với HR | Như trên, và làm mất công bằng | — |
| Gợi ý Plus tự bật lên sau khi bị từ chối | Dễ bị coi là ép mua lúc người dùng đang buồn | — |
| Người lao động tự mua là nguồn thu chính | Khoảng 2 tháng không lương lúc đổi việc (PH0) | Khi người dùng thử sẵn sàng trả |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L4 · Nâng hồ sơ, học và gói Plus"
prd_version: "0.1"
status: "Bản nháp"
screens: [N15, N16, N17, N18]

execution_order:
  - giai_doan_1: [L4-R01, L4-R02]
  - giai_doan_2_nen_co: [L4-R03, L4-R04, L4-R05, L4-R06, L4-R07, L4-R08]
  - giai_doan_3_co_the: [L4-R09, L4-R10]

hard_constraints:
  - "Plus chỉ bán học và giấy tờ; không đụng thứ tự, độ hiện hay tốc độ trả lời hồ sơ (LC-02)"
  - "Không có Plus hay N18 ở N06, N07, N08, N11, N13 (LC-02)"
  - "N18 không tự bật lên"
  - "Plus được tặng chỉ hiện sau khi nhận việc (LC-09)"
  - "Giá ghi 'giá minh hoạ'; thanh toán ghi 'mô phỏng' (LC-12)"
  - "Không hiện điểm % cho người lao động (LC-10)"

undecided_do_not_infer:
  - "Giá Plus (00-chung Q1)"
  - "Số ngày dùng thử (L4-Q1)"
  - "Nguồn nội dung học thật (L4-Q2)"
  - "Kết luận pháp lý về Plus và việc tặng Plus (00-chung Q4)"

ask_before_proceeding:
  - "Thêm quyền lợi Plus ngoài 5 quyền lợi ở L4-R06.a"
  - "Đặt lối vào N18 ở màn khác ngoài N05, N14, N16"

definition_of_done:
  - "Mọi dòng MUST ở §6 của N15 đạt, chấm theo 00-chung §5.4"
  - "N16, N17, N18 đã có thì mọi dòng MUST của chúng đạt"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Không vi phạm LC-02, LC-04, LC-08, LC-09, LC-10, LC-12"
```
