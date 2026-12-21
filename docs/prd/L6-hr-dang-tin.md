# PRD L6 · HR đăng tin bằng AI và quản lý tin

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** HR dán bản mô tả việc tiếng Nhật hoặc tải 求人票 (phiếu tuyển dụng) lên. AI điền sẵn tin theo đúng các trường mà KINTRA dùng để chấm, và chỉ ra chỗ cần kiểm. HR xem trước tin như người lao động thấy, rồi gửi đi duyệt. Mọi tin được quản lý ở một chỗ.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn HR của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có nhánh "Quản lý tin tuyển dụng". Prototype đang chỉ có tin mẫu viết sẵn trong code (`JOBS`), HR chưa tự đăng được. AI chỉ chấm đúng khi tin có đủ trường có cấu trúc: kỹ năng, chứng chỉ, tiếng Nhật, ngày bắt đầu, ngành (ngành quyết định visa).

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng mới H02, H03 |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm H02, H03 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết H02, H03 phải có thông tin gì, tin đi qua những trạng thái nào, và khi nào được phép gửi duyệt.

**Phần chưa quyết:**
- Ai duyệt tin, mất bao lâu. Prototype giả lập (00-chung Q5).
- Sửa tin đang tuyển có phải duyệt lại không. Prototype áp dụng ngay (L6-Q1).
- Mức lương tối thiểu vùng Aichi dùng để cảnh báo: con số và năm áp dụng (L6-Q2).
- Tin tuyển phải ghi những điều kiện lao động nào theo luật Nhật (00-chung Q4).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-01: visa
- LC-04: số dự đoán phải ghi rõ
- LC-07: 24 giờ
- LC-08: ngôn ngữ (HR dùng Nhật, Anh; phần xem trước dùng ngôn ngữ người lao động)
- LC-09: không lôi kéo bằng quà
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

**H02** liệt kê mọi tin của công ty, mỗi tin có:
- trạng thái: Nháp, Chờ duyệt, Đang tuyển, Tạm dừng, Đã đóng;
- số đã tuyển trên số cần tuyển;
- hồ sơ mới, hồ sơ chờ quyết định, hồ sơ sắp hết hạn.

**H03** tạo tin từ 4 nguồn: dán bản mô tả việc tiếng Nhật, tải 求人票, nhân bản tin cũ, hoặc nhập tay. AI (mô phỏng) điền form, gắn cờ 要確認 ở chỗ chưa chắc, suy ra visa nhận được từ ngành, và bắt câu hứa tặng quà cho người ứng tuyển.

HR xem trước tin như người lao động thấy, kèm lương thực nhận "ước tính", và dự báo số ứng viên phù hợp "ước tính". Gửi duyệt chỉ mở khi đủ 3 điều kiện: hết cờ, đủ trường bắt buộc, công ty đã xác minh. Tin được duyệt thì hiện ở N06.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
HR Nhật đã có sẵn 求人票 (theo mẫu Hello Work) hoặc bản mô tả việc tiếng Nhật. Bắt họ nhập lại từng ô bằng tay thì họ bỏ. Nhưng KINTRA cần dữ liệu có cấu trúc để chấm, để lọc visa, và để tính lương thực nhận.

### 1.2 Vấn đề
> **HR muốn đăng tin nhanh như gửi file cho agency, nhưng tin dạng văn bản tự do không đủ để AI chấm và lọc visa. Vì vậy hồ sơ đến sai người, hoặc HR phải nhập lại từ đầu.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | 求人票 và bản mô tả việc viết tự do, mỗi công ty một kiểu | Kiến thức về mẫu Hello Work, chưa khảo sát | Trung bình |
| 2 | HR không rõ ngành nào nhận visa nào | Milestone 1, PH2 | Trung bình |
| 3 | Lời mời kiểu "ứng tuyển được tặng quà" đã bị cấm từ 1/4/2025, HR có thể chưa biết | Tra nhanh tài liệu Bộ Lao động Nhật (00-chung, brainstorm §9) | Trung bình |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA:** mọi tin đang tuyển có đủ trường để chấm, có visa nhận được rõ ràng, không có câu lôi kéo bằng quà.
- **Cho HR:**
  - đăng tin từ tài liệu có sẵn;
  - biết chỗ nào cần kiểm;
  - thấy tin hiện ra với người lao động thế nào;
  - biết sơ bộ có bao nhiêu người hợp.

### 2.2 Ngoài phạm vi
- Đọc PDF thật, AI thật, dịch máy thật. Tất cả là mô phỏng.
- Đăng tin sang Hello Work hay trang khác.
- Màn duyệt tin của đội KINTRA. Prototype giả lập việc duyệt.
- Đẩy tin, Tài trợ, Tuyển gấp, Tặng Plus (thuộc L8).
- Xử lý hồ sơ ứng viên (thuộc L7).

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | HR nhà máy (người mẫu Sato, Mikawa Precision), đọc tiếng Nhật |
| Họ đang làm gì thay thế | Gửi 求人票 cho agency hoặc Hello Work |
| Mức đau | Trung bình |

---

## 4. Hành trình

### 4.1 Hiện tại
Soạn 求人票 → gửi agency → agency tự đăng ở nhiều nơi → hồ sơ về không lọc visa.

### 4.2 Mong muốn
1. Ở H02, bấm tạo tin.
2. Ở H03, chọn nguồn. AI đọc và điền form.
3. HR sửa các ô có cờ 要確認.
4. Xem visa nhận được, xem trước tin, xem dự báo số ứng viên.
5. Gửi duyệt. Tin chuyển "Chờ duyệt" rồi "Đang tuyển" (mô phỏng), và hiện ở N06.
6. Quản lý ở H02: tạm dừng, mở lại, đóng, nhân bản, xem hồ sơ (H05), đẩy tin (H08).

### 4.3 Lối vào
- Menu HR → Tin tuyển dụng (mục "Job posts" / 求人 đã có trong menu).
- Lối "đăng tin đầu tiên" sau khi công ty được xác minh (L5).
- Gõ thẳng `/hr/jobs`, `/hr/jobs/new`.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: danh sách tin

**[MUST] L6-R01 · Danh sách tin (H02)**
- AC:
  - [ ] L6-R01.a Khi mở H02, thì mỗi tin có:
    - tên việc (tiếng Nhật), nhà máy, thành phố;
    - trạng thái (Nháp, Chờ duyệt, Đang tuyển, Tạm dừng, Đã đóng);
    - số đã tuyển trên số cần tuyển;
    - số hồ sơ mới trong 24 giờ, chờ quyết định, sắp hết hạn.
  - [ ] L6-R01.b Khi mở H02 lần đầu sau reset, thì có ít nhất tin `mikawa-cnc` ở trạng thái Đang tuyển, với số liệu khớp H04.
  - [ ] L6-R01.c Khi công ty chưa có tin nào, thì thấy câu báo và lối đăng tin đầu tiên.
  - [ ] L6-R01.d Khi công ty đang xác minh, thì đầu H02 có câu báo công ty đang được xác minh và tin chỉ lưu nháp được.
- Phụ thuộc: L5-R04.

**[MUST] L6-R02 · Thao tác trên tin**
- AC:
  - [ ] L6-R02.a Khi xem một tin, thì có các thao tác: xem hồ sơ (sang H05), sửa (sang H03), nhân bản, tạm dừng hoặc mở lại, đóng.
  - [ ] L6-R02.b Khi bấm nhân bản, thì có một tin Nháp mới mang đủ dữ liệu của tin gốc, tên có ghi là bản sao.
  - [ ] L6-R02.c Khi tin không ở trạng thái Đang tuyển, thì thao tác đẩy tin (H08) bị ẩn hoặc khoá, kèm lý do (xem L8-R05).
- Phụ thuộc: L6-R01.

### 5.2 Giai đoạn 2: tạo và gửi tin

**[MUST] L6-R03 · Nguồn tạo tin và AI điền sẵn (H03)**
- AC:
  - [ ] L6-R03.a Khi mở `/hr/jobs/new`, thì chọn được 1 trong 4 nguồn: dán bản mô tả việc tiếng Nhật, tải 求人票 (PDF), nhân bản tin cũ, nhập tay.
  - [ ] L6-R03.b Khi dán hoặc tải xong, thì thấy các bước AI đang làm: đọc, tách thành từng trường, kiểm, dịch sang tiếng Việt và tiếng Anh. Có ghi "mô phỏng".
  - [ ] L6-R03.c Khi AI xong, thì form có đủ các trường ở bảng H03.3, đã điền sẵn những gì tìm thấy trong tài liệu.
  - [ ] L6-R03.d Khi xem trường AI đã điền, thì thấy đoạn trích từ tài liệu gốc làm căn cứ.
  - [ ] L6-R03.e Khi cần thử nhanh, thì có bản mô tả việc mẫu: một bản sạch, và một bản cố ý có lỗi (thiếu lương, có câu tặng quà).
- Phụ thuộc: L6-R01.

**[MUST] L6-R04 · Visa nhận được theo ngành**
- AC:
  - [ ] L6-R04.a Khi chọn ngành sản xuất, thì danh sách visa nhận được tự hiện: Kỹ năng đặc định 1 và 2 ngành sản xuất; Định cư, Vĩnh trú, Vợ/chồng người Nhật (không giới hạn ngành).
  - [ ] L6-R04.b Khi chọn ngành thực phẩm, thì danh sách đổi theo: Kỹ năng đặc định 1 ngành chế biến thực phẩm; Định cư, Vĩnh trú, Vợ/chồng người Nhật.
  - [ ] L6-R04.c Khi xem danh sách visa, thì Kỹ sư và Thực tập sinh không chọn được, kèm lý do bằng chữ.
  - [ ] L6-R04.d Khi xem danh sách visa, thì Du học có giải thích giới hạn 28 giờ/tuần. Tin toàn thời gian không nhận du học sinh.
  - [ ] L6-R04.e Khi tin đã lên, thì người có visa không nằm trong danh sách không thấy tin ở N06, và không gửi được khi mở bằng link (LC-01).
- Phụ thuộc: L6-R03.
- Ghi chú cho người code: suy ra từ `VISAS` và `visaGate`. Không cho HR tự thêm visa ngoài luật.

**[MUST] L6-R05 · Trường bắt buộc và cờ 要確認**
- AC:
  - [ ] L6-R05.a Khi một trường bắt buộc còn trống, thì trường đó được đánh dấu, và tổng số trường còn thiếu hiện ở chỗ gửi duyệt.
  - [ ] L6-R05.b Khi AI chưa chắc một giá trị (ví dụ không rõ có ký túc xá không), thì trường đó có cờ 要確認 (cần kiểm) kèm lý do. Cờ chỉ mất khi HR xác nhận hoặc sửa.
  - [ ] L6-R05.c Khi còn trường thiếu hoặc còn cờ 要確認, thì nút gửi duyệt bị khoá, kèm lý do. Lưu nháp vẫn được.
- Phụ thuộc: L6-R03.

**[MUST] L6-R06 · Bắt câu lôi kéo bằng quà**
- AC:
  - [ ] L6-R06.a Khi tài liệu có câu hứa tặng tiền, quà, phiếu mua hàng hay gói Plus cho người ứng tuyển, thì câu đó bị gắn cờ, kèm lý do: quy định từ 1/4/2025 cấm lôi kéo người tìm việc bằng tiền hoặc quà.
  - [ ] L6-R06.b Khi câu đó còn trong tin, thì chưa gửi duyệt được.
  - [ ] L6-R06.c Khi xem cờ này, thì có câu cho biết muốn tặng Plus thì bật ở H08. Người lao động chỉ thấy sau khi đã nhận việc (LC-09).
- Phụ thuộc: L6-R03.

**[MUST] L6-R07 · Xem trước như người lao động thấy**
- AC:
  - [ ] L6-R07.a Khi bấm xem trước, thì thấy tin như ở N06 và N07, gồm: tên việc tiếng Việt, lương thực nhận "ước tính" và các khoản trừ, ca, tăng ca, ký túc xá, kỹ năng, tiếng Nhật, visa yêu cầu.
  - [ ] L6-R07.b Khi ở phần xem trước, thì đổi được Việt, Anh, Nhật để kiểm bản dịch.
  - [ ] L6-R07.c Khi đổi lương giờ hoặc giá ký túc xá trong form, thì lương thực nhận ở phần xem trước đổi theo.
- Phụ thuộc: L6-R03.
- Ghi chú cho người code: dùng lại khối hiển thị của N07 và `takeHome`. Không tính riêng.

**[MUST] L6-R09 · Gửi duyệt và lên N06**
- AC:
  - [ ] L6-R09.a Khi bấm gửi duyệt, thì tin chuyển "Chờ duyệt", kèm câu nói KINTRA kiểm gì (lương, visa, câu lôi kéo, điều kiện làm việc) và mất bao lâu ("mô phỏng").
  - [ ] L6-R09.b Khi qua thời gian duyệt giả lập, thì tin thành "Đang tuyển".
  - [ ] L6-R09.c Khi tin thành "Đang tuyển", thì người lao động đúng visa thấy tin đó ở N06, với mức phù hợp tính như mọi tin khác.
  - [ ] L6-R09.d Khi mở N07 của tin mới, thì có nhãn "KINTRA đã xác minh" (vì công ty đã xác minh), và đủ thông tin theo L2-R04.
- Phụ thuộc: L6-R05, L6-R06.

**[MUST] L6-R10 · Công ty chưa xác minh thì chỉ lưu nháp**
- AC:
  - [ ] L6-R10.a Khi công ty đang xác minh, thì H03 vẫn soạn được và lưu nháp được, nhưng nút gửi duyệt khoá, kèm lý do.
  - [ ] L6-R10.b Khi công ty vừa được xác minh, thì nút gửi duyệt mở ra mà không cần tải lại trang.
- Phụ thuộc: L5-R05.

**[MUST] L6-R11 · Tạm dừng, đóng tin và hạn 24 giờ**
- AC:
  - [ ] L6-R11.a Khi tạm dừng một tin, thì tin đó biến khỏi N06. Mở N07 bằng link thì thấy tin đang tạm dừng nhận hồ sơ, và không gửi được.
  - [ ] L6-R11.b Khi tin bị tạm dừng hoặc đóng, thì các hồ sơ đang chờ của tin đó vẫn giữ hạn 24 giờ ở H05. Có câu nhắc HR vẫn phải trả lời (LC-07).
  - [ ] L6-R11.c Khi đóng tin mà còn hồ sơ đang chờ, thì H02 nhắc HR trả lời các hồ sơ đó, và gợi ý lý do "Vị trí đã đủ người".
  - [ ] L6-R11.d Khi mở lại tin đang tạm dừng, thì tin quay về N06.
- Phụ thuộc: L6-R09.

**[MUST] L6-R14 · Sửa tin**
- AC:
  - [ ] L6-R14.a Khi mở `/hr/jobs/[id]/edit`, thì form có sẵn dữ liệu của tin. Lối vào là từ H02.
  - [ ] L6-R14.b Khi sửa một tin đang tuyển, thì prototype áp dụng thay đổi ngay; N06, N07 cập nhật mức phù hợp và lương thực nhận (chờ L6-Q1).
- Phụ thuộc: L6-R09.

### 5.3 Giai đoạn 3: nên có

**[SHOULD] L6-R08 · Dự báo số ứng viên và gợi ý nới**
- AC:
  - [ ] L6-R08.a Khi form đủ trường chính, thì thấy số ứng viên Rất phù hợp và Có thể phù hợp "ước tính", kèm câu nói số này tính trên dữ liệu mẫu.
  - [ ] L6-R08.b Khi số Rất phù hợp thấp, thì thấy tối đa 3 gợi ý nới. Mỗi gợi ý ghi đổi gì và thêm bao nhiêu người "ước tính". Ví dụ: hạ tiếng Nhật tối thiểu một bậc; nhận người chưa có chứng chỉ nhưng đủ năm kinh nghiệm; thêm ký túc xá.
  - [ ] L6-R08.c Khi bấm một gợi ý, thì form đổi theo, và số dự báo tính lại ngay.
- Phụ thuộc: L6-R03.
- Ghi chú cho người code: chấm `SEED_CANDIDATES` bằng `scoreMatch` và `fitOf`, rồi nhân theo một hệ số mẫu. Ghi rõ "ước tính".

**[SHOULD] L6-R12 · Cảnh báo lương dưới mức tối thiểu**
- AC:
  - [ ] L6-R12.a Khi lương giờ thấp hơn mức lương tối thiểu vùng Aichi trong dữ liệu mẫu, thì trường lương có cảnh báo, ghi rõ mức đang dùng và năm áp dụng. Chưa gửi duyệt được.
- Phụ thuộc: L6-R05.
- Ghi chú cho người code: con số chưa chốt (L6-Q2). Để ở một hằng số có ghi chú nguồn.

**[SHOULD] L6-R13 · Câu hỏi thêm cho người lao động**
- AC:
  - [ ] L6-R13.a Khi soạn tin, thì HR thêm được câu hỏi ngắn cho người lao động. Mỗi câu có các lựa chọn trả lời, và có câu trả lời gợi ý sẵn.
  - [ ] L6-R13.b Khi tin có câu hỏi, thì các câu này hiện ở N08 đúng như L2-R08.c, và câu trả lời hiện ở H06.
- Phụ thuộc: L6-R03.
- Ghi chú cho người code: dùng đúng kiểu `Job.questions` đang có.

**[WON'T] L6-R15 · Không làm lần này:** đọc PDF thật, AI thật, dịch thật; đăng sang Hello Work; màn duyệt tin của đội KINTRA; lịch sử sửa tin.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4). Chữ trên màn là tiếng Nhật hoặc tiếng Anh; bảng mô tả nội dung bằng tiếng Việt.

### H02 · Tin tuyển dụng (màn mới)
- **Route:** `/hr/jobs` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Reset dữ liệu demo, mở `/hr/jobs`. Chưa dựng thì ghi "Chưa có màn".
  2. Nhân bản `mikawa-cnc`, tạm dừng bản sao, đóng bản sao.
  3. Gửi một hồ sơ cho `mikawa-cnc` ở phía người lao động, rồi xem số hồ sơ mới ở H02.
  4. Đổi "Ngôn ngữ HR" sang tiếng Anh.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H02.1 | Câu báo công ty đang xác minh (khi chưa xác minh) | MUST | Trạng thái công ty (L5) | L6-R01.d |
| H02.2 | Mỗi tin: tên việc tiếng Nhật, nhà máy, thành phố | MUST | `Job.titleJa`, nhà máy, `Job.city` | L6-R01.a |
| H02.3 | Trạng thái tin: Nháp, Chờ duyệt, Đang tuyển, Tạm dừng, Đã đóng | MUST | Trạng thái tin (mới) | L6-R01.a |
| H02.4 | Đã tuyển trên số cần tuyển | MUST | `Job.headcount`, hồ sơ đã nhận | L6-R01.a |
| H02.5 | Hồ sơ mới trong 24 giờ, chờ quyết định, sắp hết hạn | MUST | `useApp().apps`, `deadlineOf` | L6-R01.a, LC-07 |
| H02.6 | Thao tác: xem hồ sơ (H05), sửa (H03), nhân bản, tạm dừng hoặc mở lại, đóng | MUST | — | L6-R02.a |
| H02.7 | Lối tạo tin mới (H03) | MUST | — | L6-R03.a |
| H02.8 | Chưa có tin: câu báo, lối đăng tin đầu tiên | MUST | — | L6-R01.c |
| H02.9 | Nhắc trả lời hồ sơ còn chờ khi đóng tin, gợi ý lý do "Vị trí đã đủ người" | MUST | `REJECT_REASONS` | L6-R11.c |
| H02.10 | Trạng thái đẩy tin của từng tin (Tài trợ, Tuyển gấp, Tặng Plus, tới ngày nào) | SHOULD | Trạng thái đẩy tin (L8) | L8-R05 |
| H02.11 | Lối đẩy tin (H08), chỉ với tin Đang tuyển | SHOULD | — | L6-R02.c, L8-R05 |
| H02.12 | Lọc theo trạng thái tin | SHOULD | — | — |

**Trạng thái phải có:**
- chưa có tin;
- công ty đang xác minh;
- có tin ở từng trạng thái;
- đóng tin còn hồ sơ chờ.

### H03 · Đăng tin bằng AI (màn mới)
- **Route:** `/hr/jobs/new` và `/hr/jobs/[id]/edit` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh. Phần xem trước theo ngôn ngữ người lao động (Việt, Anh, Nhật) · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Mở `/hr/jobs/new`. Chưa dựng thì ghi "Chưa có màn".
  2. Dùng bản mô tả việc mẫu sạch: kiểm AI điền form, visa, xem trước, dự báo, gửi duyệt.
  3. Dùng bản mẫu có lỗi: kiểm cờ 要確認, cờ câu tặng quà, nút gửi khoá.
  4. Đổi ngành sang thực phẩm để thấy visa đổi.
  5. Gửi duyệt, tăng "Tốc độ thời gian", rồi mở N06 bằng hồ sơ mẫu Tuấn Anh để thấy tin mới.
  6. Mở `/hr/jobs/mikawa-cnc/edit` để kiểm chế độ sửa.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H03.1 | 4 nguồn: dán bản mô tả việc, tải 求人票 (PDF), nhân bản, nhập tay | MUST | — | L6-R03.a |
| H03.2 | Các bước AI (đọc, tách trường, kiểm, dịch), ghi "mô phỏng" | MUST | — | L6-R03.b, LC-12 |
| H03.3 | Form theo trường của `Job`: tên việc tiếng Nhật kèm bản dịch Việt, Anh; nhà máy và thành phố; ngành; lương giờ; ca; tăng ca/tháng; ký túc xá (giá hoặc không); thưởng chuyên cần; kỹ năng bắt buộc; kỹ năng ưu tiên; chứng chỉ; tiếng Nhật tối thiểu; bắt đầu trong bao nhiêu ngày; số người cần; thời hạn hợp đồng; có gia hạn; tiện ích; nhà máy mới | MUST | `Job` (`title`, `titleEn`, `titleJa`, `city`, `field`, `hourly`, `shift`, `otHours`, `dorm`, `attendanceBonus`, `required`, `nice`, `certs`, `jlptMin`, `startWithinDays`, `headcount`, `contractMonths`, `renewable`, `perks`, `isNewPlant`) | L6-R03.c |
| H03.4 | Đoạn trích tài liệu gốc cho trường AI điền | SHOULD | — | L6-R03.d |
| H03.5 | Trường bắt buộc còn trống được đánh dấu; tổng số trường thiếu | MUST | — | L6-R05.a |
| H03.6 | Cờ 要確認 kèm lý do; HR xác nhận hoặc sửa thì mất cờ | MUST | — | L6-R05.b |
| H03.7 | Visa nhận được theo ngành; Kỹ sư, Thực tập sinh khoá kèm lý do; Du học có giải thích 28 giờ/tuần | MUST | `VISAS`, `visaGate` | L6-R04, LC-01 |
| H03.8 | Cờ câu lôi kéo bằng quà, kèm lý do luật 1/4/2025 và lối bật Tặng Plus ở H08 | MUST | — | L6-R06, LC-09 |
| H03.9 | Xem trước như người lao động thấy, lương thực nhận "ước tính", đổi được Việt, Anh, Nhật | MUST | `takeHome`, khối hiển thị N07 | L6-R07, LC-04 |
| H03.10 | Dự báo số ứng viên Rất phù hợp, Có thể phù hợp "ước tính"; tối đa 3 gợi ý nới | SHOULD | `SEED_CANDIDATES`, `scoreMatch`, `fitOf` | L6-R08, LC-04 |
| H03.11 | Cảnh báo lương dưới mức tối thiểu, ghi mức và năm áp dụng | SHOULD | Hằng số mẫu (L6-Q2) | L6-R12 |
| H03.12 | Câu hỏi thêm cho người lao động | SHOULD | `Job.questions` | L6-R13 |
| H03.13 | Lưu nháp; gửi duyệt, khoá kèm lý do khi: thiếu trường, còn cờ, có câu lôi kéo, công ty chưa xác minh | MUST | — | L6-R05.c, L6-R06.b, L6-R10.a |
| H03.14 | Chờ duyệt: KINTRA kiểm gì, mất bao lâu ("mô phỏng") | MUST | — | L6-R09.a |
| H03.15 | Chế độ sửa: form có sẵn dữ liệu của tin | MUST | — | L6-R14 |
| H03.16 | Bản mô tả việc mẫu: một bản sạch, một bản có lỗi | SHOULD | Dữ liệu mẫu (mới) | L6-R03.e |

**Trạng thái phải có:**
- chọn nguồn;
- AI đang đọc;
- form đủ;
- form thiếu;
- có cờ 要確認;
- có câu lôi kéo;
- công ty chưa xác minh;
- chờ duyệt;
- đang tuyển;
- chế độ sửa.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Tin do HR tạo nằm trong store, có thêm: trạng thái tin, công ty, nhà máy, thời điểm tạo. Màn người lao động đọc danh sách gộp: tin mẫu `JOBS` cộng với tin HR đang tuyển.
- Không đổi kiểu `Job` đang có. Trường mới (trạng thái, công ty, nhà máy) để ở kiểu bọc ngoài, hoặc là trường không bắt buộc.
- AI đọc tài liệu là mô phỏng: lấy giá trị từ bản mô tả việc mẫu đã gắn sẵn kết quả.
- Không tính lương thực nhận riêng ở H03; dùng `takeHome`.
- Chữ mới thêm vào `lib/hr-i18n.ts` (Nhật, Anh). Phần xem trước dùng `lib/i18n.ts`.

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/data.ts` | Code | Kiểu `Job`, `JOBS`, `VISAS`, `SKILLS`, `CERTS`, `JLPT`, `CITIES`, `SEED_CANDIDATES` |
| `lib/scoring.ts` | Code | `visaGate`, `scoreMatch`, `fitOf` |
| `lib/pay.ts` | Code | `takeHome` |
| `lib/labels.ts` | Code | `REJECT_REASONS` |
| `lib/store.ts` | Code | `useApp`, `simNow` |
| L5 | Luồng | Trạng thái xác minh công ty, danh sách nhà máy |
| L2 | Luồng | Tin đang tuyển hiện ở N06, N07 |
| L7 | Luồng | H05 mở từ H02 |
| L8 | Luồng | Đẩy tin từ H02 |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Không lôi kéo bằng tiền hay quà** (LC-09): tin có câu đó thì không gửi duyệt được. Căn cứ: quy định từ 1/4/2025, mới tra nhanh (00-chung Q4).
- [x] **Visa:** chỉ nhận tư cách lưu trú được phép làm ngành đó (LC-01). Danh sách suy ra tự động, HR không tự thêm.
- [x] **Điều kiện làm việc phải ghi rõ trong tin** (lương, giờ làm, nơi làm, hợp đồng). Danh sách đầy đủ theo luật Nhật chưa kiểm (00-chung Q4).
- [x] **Lương tối thiểu:** cảnh báo khi thấp hơn mức của Aichi. Con số chưa chốt (L6-Q2).
- [ ] Không có dữ liệu cá nhân của người lao động trong luồng này.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L6-Q1 | Sửa tin đang tuyển có phải duyệt lại không | PO team 7 | Chưa có | Mở |
| L6-Q2 | Mức lương tối thiểu Aichi dùng để cảnh báo (con số, năm áp dụng) | PO team 7 | Chưa có | Mở |
| L6-Q3 | Ai duyệt tin, mất bao lâu (cùng 00-chung Q5) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| AI điền sai, HR không đọc lại | Trung bình | Cao | Cờ 要確認, đoạn trích nguồn, xem trước bắt buộc trước khi gửi |
| HR chọn ngành sai nên visa sai | Thấp | Cao | Visa suy ra từ ngành, có giải thích; KINTRA duyệt tin |
| Tin HR làm hỏng danh sách mẫu đang demo | Trung bình | Trung bình | Reset demo xoá tin HR, giữ `JOBS` mẫu |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L2](L2-tim-viec-ung-tuyen.md), [L5](L5-hr-dang-ky.md), [L7](L7-hr-xu-ly-ho-so.md), [L8](L8-hr-goi-day-tin.md).
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`, mục màn H2, H3.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Chỉ cho nhập tay từng ô | HR đã có 求人票, bắt nhập lại thì họ bỏ | — |
| Cho HR tự chọn visa nhận được | Dễ chọn sai luật | Khi có đội vận hành kiểm từng tin |
| Cho tin lên ngay, duyệt sau | Có thể lọt câu lôi kéo hoặc lương dưới mức tối thiểu | Khi kiểm tự động đủ tin cậy |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L6 · HR đăng tin bằng AI và quản lý tin"
prd_version: "0.1"
status: "Bản nháp"
screens: [H02, H03]

execution_order:
  - giai_doan_1: [L6-R01, L6-R02]
  - giai_doan_2: [L6-R03, L6-R04, L6-R05, L6-R06, L6-R07, L6-R09, L6-R10, L6-R11, L6-R14]
  - giai_doan_3_nen_co: [L6-R08, L6-R12, L6-R13]

hard_constraints:
  - "Visa nhận được suy ra từ ngành; Kỹ sư, Thực tập sinh không chọn được (LC-01)"
  - "Tin có câu lôi kéo bằng tiền hay quà thì không gửi duyệt được (LC-09)"
  - "Công ty chưa xác minh thì chỉ lưu nháp"
  - "Lương thực nhận và dự báo ứng viên ghi 'ước tính' (LC-04)"
  - "AI đọc tài liệu, duyệt tin là mô phỏng, ghi rõ (LC-12)"
  - "Không đổi kiểu Job đang có; reset demo giữ JOBS mẫu"

undecided_do_not_infer:
  - "Sửa tin đang tuyển có phải duyệt lại không (L6-Q1)"
  - "Mức lương tối thiểu Aichi (L6-Q2)"
  - "Ai duyệt tin, mất bao lâu (L6-Q3)"

ask_before_proceeding:
  - "Thêm trường bắt buộc mới vào tin"
  - "Cho HR chỉnh danh sách visa nhận được"

definition_of_done:
  - "H02, H03 đã dựng thì mọi dòng MUST ở §6 đạt, chấm theo 00-chung §5.4"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Tin mới gửi duyệt xong hiện ở N06 cho người đúng visa"
  - "Không vi phạm LC-01, LC-04, LC-07, LC-08, LC-09, LC-12"
```
