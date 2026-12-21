# PRD L8 · HR mua gói Tuyển nhanh, đẩy tin, thanh toán

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** HR thấy rõ mình đang trả gì: phí theo người được nhận, cộng gói tháng nếu chọn. Muốn tuyển nhanh hơn thì đẩy tin đúng luật:
- Tài trợ trong cùng mức phù hợp, luôn có nhãn;
- mời qua Zalo những người rất hợp;
- gắn nhãn Tuyển gấp;
- tặng Plus cho người được nhận.

Không phá lời hứa AI chấm công bằng với người lao động.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn HR của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có dòng Business "Bán Promotion subscription cho HR". PO đã chốt (00-chung §8.1) 3 điều:
- gói cộng thêm vào phí giới thiệu, không thay;
- tin Tài trợ chỉ lên đầu trong cùng mức phù hợp, luôn có nhãn;
- gói Tuyển nhanh kèm tặng Plus cho người được nhận.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng mới H07, H08 và công tắc trong bảng Demo |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm H07, H08 và tác động lên N06, N07, N17 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết H07, H08 phải có thông tin gì, mỗi cách đẩy tin được và không được làm gì, và kiểm tác động của nó ở phía người lao động ra sao.

**Phần chưa quyết:**
- Giá gói Tuyển nhanh, mức phí giới thiệu (00-chung Q1). Màn ghi "giá minh hoạ".
- Số lượt mời Zalo mỗi tháng (00-chung Q2).
- Lời mời Zalo có tính vào giới hạn 3 gợi ý mỗi tuần của Zalo OA không (00-chung Q3).
- Chữ nhãn "Tài trợ" bằng tiếng Nhật, tiếng Anh (00-chung Q6).
- Tài trợ tính theo khoảng thời gian nào (L8-Q1). Tuyển gấp có điều kiện gì (L8-Q2).
- Kiểm luật Nhật cho nhãn Tài trợ, việc tặng Plus, bảng phí (00-chung Q4).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-01: visa
- LC-03: tin Tài trợ
- LC-04: số dự đoán phải ghi rõ
- LC-08: ngôn ngữ (HR dùng Nhật, Anh)
- LC-09: không lôi kéo bằng quà
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

**H07 Gói và thanh toán** cho thấy:
- gói đang dùng;
- bảng so sánh gói Cơ bản và gói Tuyển nhanh, giá ghi "minh hoạ";
- phí giới thiệu theo từng người được nhận (cả 2 gói đều có);
- hoá đơn (mô phỏng);
- khoản tiết kiệm so với agency, ghi "ước tính".

**H08 Đẩy tin** chỉ mở được cho tin đang tuyển và cần gói Tuyển nhanh. Có 4 công tắc:
- **Tài trợ:** lên đầu nhóm cùng mức, có nhãn, không tới người sai visa.
- **Mời qua Zalo:** chỉ người Rất phù hợp, đúng visa, chưa ứng tuyển; mỗi người tối đa 1 lời mời cho mỗi tin.
- **Tuyển gấp:** chỉ gắn nhãn, không đổi thứ tự.
- **Tặng Plus 3 tháng:** cho người được nhận; người lao động chỉ biết sau khi nhận việc.

Bảng Demo có công tắc tương ứng để QC dựng nhanh.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
KINTRA thu phí theo người được nhận, rẻ hơn agency (agency lấy thêm 25–35% trên mỗi giờ lương, PH1). Team muốn có thêm thu nhập tháng từ HR bằng gói đẩy tin. Nhưng nếu tiền mua được vị trí đầu bảng thì người lao động gặp việc kém hợp trước, và lời hứa "AI chấm công bằng" mất.

### 1.2 Vấn đề
> **HR cần nhiều người hợp trong thời gian ngắn và sẵn sàng trả thêm, nhưng nếu đẩy tin bằng tiền không có luật thì người lao động mất lòng tin, và KINTRA có thể vi phạm quy định về lôi kéo.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Nhà máy mới cần 300 người trong tuần đầu | Bài toán thị trường của prototype (`HIRE_PLAN`) | Cao |
| 2 | Quảng cáo trả tiền thường đứng đầu mà không quan tâm độ hợp | Phương án đã loại ở 00-chung §8.2 | Trung bình |
| 3 | Tặng quà để lôi kéo người tìm việc bị cấm từ 1/4/2025 | Tra nhanh tài liệu Bộ Lao động Nhật (00-chung Q4) | Trung bình |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA:** có thu nhập tháng từ nhà máy, giữ phí theo người được nhận, không làm hỏng thứ tự theo mức phù hợp.
- **Cho HR:**
  - biết rõ phí;
  - thấy lợi so với agency;
  - có công cụ tuyển nhanh hơn khi cần gấp.
- **Cho người lao động** (gián tiếp):
  - tin trả tiền luôn có nhãn và không chen trên việc hợp hơn;
  - lời mời Zalo chỉ đến khi thật sự hợp.

### 2.2 Ngoài phạm vi
- Thanh toán thật, cổng thanh toán, hoá đơn thật.
- Đấu giá vị trí, quảng cáo ngoài app.
- Báo cáo hiệu quả đẩy tin.
- Plus phía người lao động (L4). Luồng này chỉ bật việc tặng.

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | HR nhà máy hoặc người duyệt chi phí tuyển dụng, người mẫu Sato |
| Họ đang làm gì thay thế | Trả agency theo giờ lương; đăng quảng cáo tuyển dụng trả tiền |
| Mức đau | Trung bình |

---

## 4. Hành trình

### 4.1 Hiện tại
Thiếu người gấp → gọi thêm agency → trả thêm 25–35% trên mỗi giờ lương.

### 4.2 Mong muốn
1. Ở H07, so sánh gói, chọn Tuyển nhanh (thanh toán mô phỏng).
2. Ở H02, chọn một tin đang tuyển, bấm Đẩy tin để mở H08.
3. Bật Tài trợ, Mời qua Zalo, Tuyển gấp, Tặng Plus, rồi xác nhận.
4. Phía người lao động thấy kết quả:
   - nhãn Tài trợ ở N06, N07, và tin đứng đầu nhóm cùng mức;
   - nhãn Tuyển gấp ở N06, N07;
   - tin mời qua Zalo OA;
   - khi nhận việc, N17 hiện "được nhà máy tặng".
5. Mỗi người được nhận làm phát sinh một khoản phí giới thiệu ở H07.

### 4.3 Lối vào
- **H07:** menu HR (mới, xem L7-R10); lối từ H01 (bảng phí); lối "cần gói Tuyển nhanh" ở H08.
- **H08:** thao tác Đẩy tin ở H02; lối từ H03 sau khi tin lên.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: gói và phí

**[SHOULD] L8-R01 · So sánh gói (H07)**
- AC:
  - [ ] L8-R01.a Khi mở H07, thì có bảng so sánh 2 gói:
    - **Cơ bản:** đăng tin, AI xếp hạng, hồ sơ đã kiểm visa, hạn 24 giờ, không phí tháng, trả phí theo người được nhận.
    - **Tuyển nhanh:** có mọi thứ của gói Cơ bản, thêm Tài trợ, mời qua Zalo, nhãn Tuyển gấp, tặng Plus 3 tháng cho người được nhận; có phí tháng; vẫn trả phí theo người được nhận.
  - [ ] L8-R01.b Khi xem giá, thì mọi giá ghi "giá minh hoạ".
  - [ ] L8-R01.c Khi mở H07, thì có câu nói rõ phí giới thiệu tính ở cả 2 gói, và gói tháng là cộng thêm.
- Phụ thuộc: không có.

**[SHOULD] L8-R02 · Gói hiện tại và đổi gói**
- AC:
  - [ ] L8-R02.a Khi mở H07, thì thấy gói đang dùng, và ngày gia hạn tiếp theo (mô phỏng).
  - [ ] L8-R02.b Khi đổi gói, thì trước khi xác nhận thấy giá, chu kỳ, có tự gia hạn không, cách huỷ. Bước thanh toán ghi "mô phỏng" và không có ô nhập số thẻ.
  - [ ] L8-R02.c Khi đổi xong, thì H08 mở khoá (lên Tuyển nhanh) hoặc khoá lại (về Cơ bản) ngay.
- Phụ thuộc: L8-R01.

**[SHOULD] L8-R03 · Phí giới thiệu và hoá đơn**
- AC:
  - [ ] L8-R03.a Khi xem H07, thì có danh sách phí giới thiệu: người được nhận, tin, ngày nhận việc, mức phí ("minh hoạ"), trạng thái hoá đơn.
  - [ ] L8-R03.b Khi người lao động bấm Nhận việc (L3-R05), thì H07 có thêm một dòng phí cho người đó.
  - [ ] L8-R03.c Khi xem H07, thì có danh sách hoá đơn theo tháng (mô phỏng): phí tháng và phí giới thiệu tách riêng.
  - [ ] L8-R03.d Khi xem danh sách phí, thì không có số tài khoản hay thông tin riêng tư của người lao động; chỉ có tên và tin.
- Phụ thuộc: L8-R01, L3-R05.

**[SHOULD] L8-R04 · So với agency**
- AC:
  - [ ] L8-R04.a Khi xem H07, thì có khoản tiết kiệm so với agency, ghi "ước tính", kèm cách tính: số người được nhận × lương giờ × số giờ × số tháng × mức agency lấy thêm (25–35%), trừ phí KINTRA.
  - [ ] L8-R04.b Khi xem cách tính, thì mọi số trong đó (giờ làm, số tháng, mức agency) đều thấy được, không giấu.
- Phụ thuộc: L8-R03.

### 5.2 Giai đoạn 2: đẩy tin

**[SHOULD] L8-R05 · Tài trợ**
- AC:
  - [ ] L8-R05.a Khi mở H08 cho tin không ở trạng thái Đang tuyển, thì không mở được, có lý do. Khi gói là Cơ bản, thì các công tắc khoá, kèm lối sang H07.
  - [ ] L8-R05.b Khi xem công tắc Tài trợ, thì có 3 luật:
    - tin chỉ lên đầu nhóm cùng mức phù hợp;
    - luôn có nhãn Tài trợ;
    - không hiện cho người có visa không làm được tin đó.

    Kèm khoảng thời gian tài trợ (chờ L8-Q1).
  - [ ] L8-R05.c Khi bật Tài trợ cho `kariya-mill`, thì phía người lao động đạt đúng L2-R13.
  - [ ] L8-R05.d Khi tắt Tài trợ, thì nhãn biến mất và thứ tự về như cũ ngay.
- Phụ thuộc: L6-R09, L8-R02.

**[SHOULD] L8-R06 · Mời qua Zalo**
- AC:
  - [ ] L8-R06.a Khi xem công tắc mời qua Zalo, thì thấy 3 điều kiện người nhận: mức Rất phù hợp với tin này, đúng visa, chưa ứng tuyển tin này.
  - [ ] L8-R06.b Khi xem công tắc mời qua Zalo, thì có số người sẽ nhận, ghi "ước tính", và số lượt mời còn lại trong tháng (chờ 00-chung Q2).
  - [ ] L8-R06.c Khi xem trước tin mời, thì tin không có câu tặng tiền, quà hay Plus (LC-09), và có lối mở tin ở N07.
  - [ ] L8-R06.d Khi gửi lời mời lần 2 cho cùng một tin, thì người đã nhận lời mời của tin đó không nhận thêm.
- Phụ thuộc: L8-R05.

**[SHOULD] L8-R07 · Tuyển gấp**
- AC:
  - [ ] L8-R07.a Khi bật Tuyển gấp, thì tin có nhãn Tuyển gấp ở N06, N07, đủ 3 ngôn ngữ (L2-R14).
  - [ ] L8-R07.b Khi xem công tắc Tuyển gấp, thì có câu nói rõ nhãn không đổi thứ tự theo mức phù hợp.
- Phụ thuộc: L8-R05.

**[SHOULD] L8-R08 · Tặng Plus cho người được nhận**
- AC:
  - [ ] L8-R08.a Khi bật Tặng Plus cho một tin, thì thấy: người được nhận qua tin này được 3 tháng Plus; người lao động chỉ biết sau khi đã nhận việc; tin tuyển không hiện việc tặng.
  - [ ] L8-R08.b Khi Tặng Plus đang bật, thì N06, N07, N08 của tin đó không có chữ nào về tặng Plus (LC-09).
  - [ ] L8-R08.c Khi một người nhận việc ở tin này, thì N17 của họ hiện "được [tên nhà máy] tặng" (L4-R08), và H07 có thêm một dòng Plus đã tặng.
- Phụ thuộc: L8-R05.

**[SHOULD] L8-R09 · Công tắc trong bảng Demo**
- AC:
  - [ ] L8-R09.a Khi mở bảng Demo, thì có lựa chọn gói HR (Cơ bản, Tuyển nhanh), và công tắc Tài trợ, Tuyển gấp, Tặng Plus cho một tin chọn được.
  - [ ] L8-R09.b Khi bật Tài trợ cho `kariya-mill` trong bảng Demo, thì N06 đổi đúng như khi bật ở H08.
  - [ ] L8-R09.c Khi reset dữ liệu demo, thì mọi công tắc đẩy tin về tắt, và gói về Cơ bản.
- Phụ thuộc: L8-R05.

**[WON'T] L8-R10 · Không làm lần này:** thanh toán thật, đấu giá vị trí, quảng cáo ngoài app, báo cáo hiệu quả đẩy tin.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4). Chữ trên màn là tiếng Nhật hoặc tiếng Anh; bảng mô tả nội dung bằng tiếng Việt.

### H07 · Gói và thanh toán (màn mới)
- **Route:** `/hr/plan` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** SHOULD
- **Cách mở để kiểm:**
  1. Reset, mở `/hr/plan`. Chưa dựng thì ghi "Chưa có màn".
  2. Đổi gói sang Tuyển nhanh, rồi về Cơ bản.
  3. Làm L3 tới bước Nhận việc, rồi mở lại H07 để thấy dòng phí mới.
  4. Đổi "Ngôn ngữ HR".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H07.1 | Gói đang dùng, ngày gia hạn tiếp theo (mô phỏng) | MUST | Trạng thái gói HR (mới) | L8-R02.a |
| H07.2 | Bảng so sánh Cơ bản và Tuyển nhanh, đủ quyền lợi mỗi gói | MUST | Chữ cố định | L8-R01.a |
| H07.3 | Câu phí giới thiệu tính ở cả 2 gói, gói tháng là cộng thêm | MUST | Chữ cố định | L8-R01.c |
| H07.4 | Giá ghi "giá minh hoạ" | MUST | Chưa có (00-chung Q1) | LC-12, L8-R01.b |
| H07.5 | Đổi gói: giá, chu kỳ, tự gia hạn, cách huỷ; thanh toán "mô phỏng", không có ô số thẻ | MUST | — | L8-R02.b |
| H07.6 | Phí giới thiệu theo từng người được nhận: tên, tin, ngày, phí ("minh hoạ"), trạng thái hoá đơn | MUST | Hồ sơ có `accepted` | L8-R03.a, L8-R03.b |
| H07.7 | Hoá đơn theo tháng (mô phỏng), phí tháng và phí giới thiệu tách riêng | SHOULD | — | L8-R03.c |
| H07.8 | Tiết kiệm so với agency "ước tính", kèm cách tính đầy đủ | MUST | `Job.hourly`, hồ sơ đã nhận | L8-R04, LC-04 |
| H07.9 | Plus đã tặng: số người, tới ngày | SHOULD | Trạng thái Plus (L4) | L8-R08.c |
| H07.10 | Số lượt mời Zalo còn lại trong tháng | SHOULD | Chưa có (00-chung Q2) | L8-R06.b |

**Trạng thái phải có:**
- gói Cơ bản;
- gói Tuyển nhanh;
- chưa có ai được nhận;
- có người được nhận;
- đang đổi gói.

### H08 · Đẩy tin (bảng trong H02, H03, H07; mới)
- **Vị trí:** thao tác Đẩy tin ở H02, lối từ H03 sau khi tin lên · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** SHOULD
- **Cách mở để kiểm:**
  1. Gói Cơ bản: ở H02 bấm Đẩy tin cho `mikawa-cnc` để thấy trạng thái khoá. Chưa dựng thì ghi "Chưa có màn".
  2. Đổi sang Tuyển nhanh ở H07 (hoặc trong bảng Demo), mở lại H08.
  3. Bật Tài trợ cho `kariya-mill`, rồi mở N06 bằng hồ sơ mẫu Tuấn Anh để kiểm thứ tự và nhãn.
  4. Bật Tặng Plus cho `mikawa-cnc`, kiểm N06, N07, N08 không nhắc tặng; làm L3 tới Nhận việc, rồi mở N17.
  5. Thử mở H08 cho một tin đang tạm dừng.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H08.1 | Tên tin, trạng thái tin; tin không Đang tuyển thì không mở được, có lý do | MUST | Trạng thái tin (L6) | L8-R05.a |
| H08.2 | Gói Cơ bản: công tắc khoá, lối sang H07 | MUST | Trạng thái gói HR | L8-R05.a |
| H08.3 | Tài trợ: 3 luật (cùng mức, có nhãn, không tới người sai visa), khoảng thời gian, bật hoặc tắt | MUST | Trạng thái đẩy tin (mới) | L8-R05.b, LC-03, LC-01 |
| H08.4 | Mời qua Zalo: 3 điều kiện người nhận, số người sẽ nhận "ước tính", số lượt còn lại, xem trước tin mời (không quà) | MUST | `scoreMatch`, `fitOf`, `visaGate` trên hồ sơ mẫu | L8-R06, LC-04, LC-09 |
| H08.5 | Tuyển gấp: bật hoặc tắt, câu không đổi thứ tự | MUST | Trạng thái đẩy tin (mới) | L8-R07 |
| H08.6 | Tặng Plus: 3 tháng cho người được nhận; người lao động chỉ biết sau khi nhận việc; tin không hiện việc tặng | MUST | Trạng thái đẩy tin (mới) | L8-R08.a, LC-09 |
| H08.7 | Xác nhận: tóm tắt thay đổi, giá "minh hoạ", ghi "mô phỏng" | MUST | — | LC-12 |

**Trạng thái phải có:**
- gói Cơ bản (khoá);
- tin không đang tuyển;
- chưa bật gì;
- đã bật từng công tắc;
- đã gửi hết lượt mời Zalo.

### Tác động phía người lao động (kiểm cùng L2, L4)

| Mã | Phải thấy ở đâu | Mức | Luật / AC |
|---|---|---|---|
| H08.8 | Nhãn Tài trợ và thứ tự đầu nhóm cùng mức ở N06; nhãn ở N07 | MUST | L2-R13, LC-03 |
| H08.9 | Nhãn Tuyển gấp ở N06, N07; thứ tự không đổi | MUST | L2-R14 |
| H08.10 | Không có chữ về tặng Plus ở N06, N07, N08 | MUST | L8-R08.b, LC-09 |
| H08.11 | N17 hiện "được [nhà máy] tặng" sau khi nhận việc | MUST | L4-R08.a |

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Thêm vào store:
  - **gói HR:** Cơ bản hoặc Tuyển nhanh, ngày gia hạn;
  - **trạng thái đẩy tin theo từng tin:** Tài trợ (bật, tới ngày), Tuyển gấp, Tặng Plus, danh sách người đã được mời qua Zalo;
  - **danh sách phí giới thiệu.**
- Thứ tự tin Tài trợ áp **sau** khi đã lọc visa và chia theo mức phù hợp: chỉ đổi thứ tự bên trong một mức. Không sửa `scoreMatch` hay `fitOf`.
- Lời mời Zalo là mô phỏng: hiện ở N12 hoặc ở dạng tin báo trong app, không gửi ra ngoài.
- Chữ mới thêm vào `lib/hr-i18n.ts` (Nhật, Anh). Nhãn phía người lao động thêm vào `lib/i18n.ts` (Việt, Anh, Nhật).

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/store.ts` | Code | `useApp`, `simNow`, cờ `accepted` |
| `lib/scoring.ts` | Code | `scoreMatch`, `fitOf`, `visaGate` |
| `lib/data.ts` | Code | `JOBS`, `Job.hourly`, `SEED_CANDIDATES`, `HIRE_PLAN` |
| `lib/zalo-oa.ts` | Code | Giới hạn gợi ý mỗi tuần (chờ 00-chung Q3) |
| `components/DemoPanel.tsx` | Code | Công tắc gói và đẩy tin |
| L2 | Luồng | Nhãn và thứ tự ở N06, N07 |
| L3 | Luồng | Nhận việc làm phát sinh phí giới thiệu |
| L4 | Luồng | Trạng thái Plus được tặng |
| L6 | Luồng | Trạng thái tin; lối Đẩy tin từ H02 |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Tin trả tiền phải có nhãn**, chỉ lên trong cùng mức (LC-03). Có cần cách ghi nhãn theo quy định quảng cáo ở Nhật không: chưa kiểm (00-chung Q4).
- [x] **Không lôi kéo bằng quà** (LC-09). Việc tặng Plus chỉ lộ ra sau khi nhận việc. Có bị coi là lôi kéo không: chưa kiểm (00-chung Q4).
- [x] **Phí giới thiệu và gói tháng:** bảng phí, chính sách hoàn phí, cách công bố phí cho nhà máy theo luật Nhật chưa kiểm (00-chung Q4).
- [x] **Lời mời Zalo:** chỉ gửi cho người đã có hồ sơ và đã dùng Zalo OA. Cách người lao động tắt nhận lời mời: chưa có (L8-Q3).
- [x] **Thanh toán:** chỉ mô phỏng, không nhập số thẻ.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L8-Q1 | Tài trợ tính theo khoảng thời gian nào (ngày, tuần, đến khi tắt) | PO team 7 | Chưa có | Mở |
| L8-Q2 | Tuyển gấp có điều kiện gì không (ví dụ ngày bắt đầu gần) | PO team 7 | Chưa có | Mở |
| L8-Q3 | Người lao động tắt nhận lời mời Zalo ở đâu | PO team 7 | Chưa có | Mở |
| L8-Q4 | Giá gói, số lượt mời, cách tính vào giới hạn gợi ý (cùng 00-chung Q1, Q2, Q3) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| Người lao động thấy quá nhiều tin Tài trợ, mất lòng tin | Trung bình | Cao | Chỉ trong cùng mức; luôn có nhãn; không tới người sai visa |
| Lời mời Zalo thành tin rác | Trung bình | Cao | Chỉ người Rất phù hợp; mỗi người 1 lời mời mỗi tin; có giới hạn lượt |
| Việc tặng Plus bị xem là lôi kéo | Thấp | Cao | Chỉ lộ sau khi nhận việc; cần ý kiến luật sư |
| HR thấy phí khó hiểu | Trung bình | Trung bình | Bảng so sánh; cách tính tiết kiệm hiện rõ |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L2](L2-tim-viec-ung-tuyen.md), [L4](L4-nang-ho-so-hoc-plus.md), [L6](L6-hr-dang-tin.md), [L7](L7-hr-xu-ly-ho-so.md).
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`, mục gói Tuyển nhanh và luật Tài trợ.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Tin Tài trợ luôn đứng đầu cả danh sách | Mất lời hứa AI chấm công bằng (00-chung §8.2) | — |
| Gói tháng thay phí giới thiệu | PO chọn cộng thêm (00-chung §8.1) | Khi HR từ chối trả hai loại phí |
| Ghi "ứng tuyển được tặng Plus" trên tin | Lôi kéo bằng quà, bị cấm từ 1/4/2025 (LC-09) | — |
| Mời Zalo cả người Có thể phù hợp | Thành tin rác, người lao động tắt OA | Khi có quá ít người Rất phù hợp |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L8 · HR mua gói Tuyển nhanh, đẩy tin, thanh toán"
prd_version: "0.1"
status: "Bản nháp"
screens: [H07, H08]

execution_order:
  - giai_doan_1_nen_co: [L8-R01, L8-R02, L8-R03, L8-R04]
  - giai_doan_2_nen_co: [L8-R05, L8-R06, L8-R07, L8-R08, L8-R09]

hard_constraints:
  - "Tài trợ chỉ đổi thứ tự bên trong một mức phù hợp, sau khi đã lọc visa; luôn có nhãn (LC-03, LC-01)"
  - "Không sửa scoreMatch hay fitOf để làm Tài trợ"
  - "Tuyển gấp không đổi thứ tự"
  - "Lời mời Zalo chỉ tới người Rất phù hợp, đúng visa, chưa ứng tuyển; mỗi người 1 lời mời mỗi tin"
  - "Không có chữ về tặng Plus trên tin tuyển và trong bước gửi hồ sơ (LC-09)"
  - "Giá ghi 'giá minh hoạ', thanh toán ghi 'mô phỏng', tiết kiệm ghi 'ước tính' (LC-12, LC-04)"

undecided_do_not_infer:
  - "Giá gói, phí giới thiệu (00-chung Q1)"
  - "Số lượt mời Zalo mỗi tháng (00-chung Q2)"
  - "Lời mời Zalo có tính vào giới hạn 3 gợi ý mỗi tuần không (00-chung Q3)"
  - "Chữ nhãn Tài trợ tiếng Nhật, tiếng Anh (00-chung Q6)"
  - "Khoảng thời gian Tài trợ (L8-Q1), điều kiện Tuyển gấp (L8-Q2), cách tắt lời mời (L8-Q3)"

ask_before_proceeding:
  - "Thêm quyền lợi mới vào gói Tuyển nhanh"
  - "Cho đẩy tin ở gói Cơ bản"

definition_of_done:
  - "H07, H08 đã dựng thì mọi dòng MUST ở §6 đạt, chấm theo 00-chung §5.4"
  - "Mọi AC ở §5 đạt trên prototype nhánh main"
  - "H08.8–H08.11 đạt khi kiểm ở phía người lao động"
  - "Không vi phạm LC-01, LC-03, LC-04, LC-08, LC-09, LC-12"
```
