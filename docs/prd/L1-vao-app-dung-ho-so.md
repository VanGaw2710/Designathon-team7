# PRD L1 · Người lao động vào app và dựng hồ sơ

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** người lao động đăng nhập bằng tài khoản sẵn có, trả lời 3 câu là có hồ sơ đủ để AI chấm đúng việc, không cần viết CV.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn người lao động của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có nhánh "Onboarding (hoàn thiện hồ sơ tìm việc) → AI đánh giá hồ sơ với Job". Milestone 1 cho thấy người lao động đang đăng ký bằng tin nhắn tự do (PH3) và nút thắt là visa (PH2). Luồng này tạo ra hồ sơ có cấu trúc, mà mọi luồng sau đều dùng.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng hoặc sửa N01–N05 cho đủ yêu cầu |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm N01–N05 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết N01–N05 phải có thông tin gì, AC nào phải đạt, và mở từng màn trên prototype ra sao để kiểm.

**Phần chưa quyết:**
- Văn bản Điều khoản và Chính sách bảo mật: prototype chỉ cần chỗ đặt link (L1-Q1).
- Người lao động sửa visa sau khi đã gửi hồ sơ: hồ sơ đã gửi giữ nguyên hay tự rút (L1-Q2).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-01: visa
- LC-02: miễn phí cho người lao động
- LC-04: số dự đoán phải ghi rõ
- LC-05: giấy tờ riêng tư
- LC-08: ngôn ngữ
- LC-10: người lao động không thấy điểm %
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

Người lao động vào bằng Zalo, LINE hoặc số điện thoại, rồi trả lời 3 câu:
1. Visa, kèm quét thẻ cư trú.
2. Tay nghề, chứng chỉ, tiếng Nhật.
3. Ngày đi làm được, thành phố đang ở, có ở ký túc xá được không.

AI tóm tắt lại hồ sơ, đếm số việc "Rất phù hợp" và ẩn việc sai visa. Hồ sơ sửa được bất cứ lúc nào ở Hồ sơ của tôi, sửa xong AI chấm lại ngay.

Phần mới so với prototype:
- Khối **Bản đồ cơ hội** (nên có): cho biết bổ sung gì thì mở thêm được nhiều việc nhất.
- Hai lối vào mới ở Hồ sơ của tôi: **Ví ứng lương** và **Gói Plus**.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Lao động Việt ở Aichi hiện tìm việc qua nhóm Facebook, Zalo, LINE và người quen. Họ đăng ký bằng cách nhắn tin tự do, người môi giới phải hỏi lại từng thứ. Nhà máy Nhật thì cần dữ liệu rõ: tư cách lưu trú, tay nghề bao nhiêu năm, ngày đi làm được. KINTRA cho xem việc không cần đăng nhập (xem L2), nhưng muốn AI chấm và muốn ứng tuyển thì phải có hồ sơ.

### 1.2 Vấn đề
> **Người lao động muốn biết việc nào mình làm được, nhưng phải nhắn tin tự do rồi chờ người môi giới hỏi lại, nên mất nhiều ngày và hay ứng tuyển nhầm việc sai visa.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Tin nhắn tự do thiếu tư cách lưu trú, số năm tay nghề, ngày bắt đầu | Milestone 1, PH3 | Cao |
| 2 | Người lao động không chắc visa của mình được làm ngành nào | Milestone 1, PH2 | Trung bình |
| 3 | Ngại để lộ số thẻ cư trú, hoặc ngại công ty hiện tại biết mình đang tìm việc | Giả thuyết, chưa có bằng chứng | Thấp |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA và nhà máy:** mỗi người lao động có hồ sơ có cấu trúc, đủ để AI chấm và để HR đọc mà không phải hỏi lại. Nhà máy chỉ nhận hồ sơ đúng visa.
- **Cho người lao động:**
  - vào nhanh bằng tài khoản sẵn có;
  - biết ngay mình có bao nhiêu việc rất phù hợp;
  - không phải lo lộ số thẻ;
  - sửa hồ sơ dễ.

### 2.2 Ngoài phạm vi
- Tự viết CV. CV tiếng Nhật thuộc gói Plus, xem L4.
- Đăng nhập bằng email hoặc mật khẩu.
- Xác minh danh tính thật. Prototype chỉ giả lập việc đọc thẻ.
- Lưu ảnh thẻ cư trú.
- Bước gửi hồ sơ cho một tin cụ thể (thuộc L2).

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | Người lao động Việt đang ở Aichi, có visa lao động. Người mẫu: Tuấn Anh, xem [00-chung §3.1](00-chung.md) |
| Người dùng đặc biệt cần xử lý riêng | Thực tập sinh (chưa được đổi việc tự do), visa Kỹ sư (không làm dây chuyền), du học sinh (tối đa 28 giờ/tuần) |
| Họ đang làm gì thay thế | Nhắn tin vào nhóm, gửi ảnh thẻ cho người môi giới |
| Mức đau | Cao |

---

## 4. Hành trình

### 4.1 Hiện tại (ngoài app)
Nhắn tin vào nhóm → người môi giới hỏi lại visa, tay nghề → gửi danh sách việc chưa lọc visa → **ứng tuyển nhầm việc sai visa** → chờ nhiều ngày.

### 4.2 Mong muốn
1. Mở KINTRA và xem việc như khách (L2).
2. Bấm Ứng tuyển, hoặc bấm tạo hồ sơ.
3. N01 Đăng nhập.
4. N02 trả lời 3 câu.
5. N03: AI tóm tắt hồ sơ, đếm số việc rất phù hợp, kèm N04 Bản đồ cơ hội.
6. Đi tiếp tùy lối vào:
   - vào từ nút Ứng tuyển thì quay về đúng tin đang xem;
   - còn lại thì sang N06, danh sách việc đã xếp theo mức phù hợp.

### 4.3 Lối vào
- Nút Ứng tuyển ở N07 khi đang là khách.
- Lời mời tạo hồ sơ ở N06 khi đang là khách.
- Link từ Zalo OA (N12).
- Menu Tài khoản → Hồ sơ của tôi (N05).
- Link "1 Đăng nhập", "2", "3" trong bảng Demo.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: vào app

**[MUST] L1-R01 · Đăng nhập bằng tài khoản sẵn có**
- Mô tả: N01 có 3 cách vào là Zalo, LINE, và số điện thoại kèm mã 6 số. Không có mật khẩu.
- AC:
  - [ ] L1-R01.a Khi mở N01, thì thấy đủ 3 cách: Zalo, LINE, số điện thoại.
  - [ ] L1-R01.b Khi bấm Zalo hoặc LINE, thì trước khi đồng ý thấy KINTRA lấy gì và không lấy gì:
    - Zalo: lấy tên, ảnh đại diện, số điện thoại; không đọc tin nhắn hay danh bạ.
    - LINE: lấy tên hiển thị và ID để báo lịch phỏng vấn; không gửi tin cho bạn bè, không đọc nhóm chat.
  - [ ] L1-R01.c Khi xem bước Zalo, thì mã QR (dành cho người mở trên máy tính) có chữ "minh hoạ".
  - [ ] L1-R01.d Khi chọn số điện thoại, thì có bước nhập số rồi bước nhập mã 6 số. Chưa đủ 6 số thì chưa qua được.
  - [ ] L1-R01.e Khi chưa đăng nhập, thì N01 có câu "Miễn phí cho người lao động. Không thu phí giới thiệu." và câu đồng ý Điều khoản, Chính sách bảo mật.
  - [ ] L1-R01.f Khi người đã có hồ sơ mở lại `/worker`, thì thấy lời chào lại kèm 2 lối: xem trạng thái hồ sơ đã gửi (N11) và tìm thêm việc (N06). Không bị bắt làm lại 3 câu.
- Phụ thuộc: không có.
- Ghi chú cho người code: chỉ giả lập, không gọi dịch vụ Zalo, LINE hay SMS thật.

**[MUST] L1-R02 · Đăng nhập xong thì quay về đúng chỗ**
- Mô tả: khách đang xem một tin và bấm Ứng tuyển. Sau khi đăng nhập (và làm 3 câu nếu chưa có hồ sơ), người đó quay về đúng tin vừa xem.
- AC:
  - [ ] L1-R02.a Khi là khách ở N07 của tin `mikawa-cnc` và bấm Ứng tuyển, thì sang N01. Đăng nhập và làm xong N02, N03 thì quay về N07 của `mikawa-cnc`, không về danh sách.
  - [ ] L1-R02.b Khi người đã có hồ sơ đăng nhập lại từ nút Ứng tuyển, thì không phải làm lại N02 mà về thẳng tin đó.
- Phụ thuộc: L1-R01.
- Ghi chú cho người code: dùng `loginThenReturn` trong `lib/store.ts`.

### 5.2 Giai đoạn 2: dựng hồ sơ

**[MUST] L1-R03 · Câu 1: visa và thẻ cư trú**
- Mô tả: hỏi tư cách lưu trú. Có 2 cách trả lời:
  - quét thẻ cư trú (giả lập), máy tự điền họ tên, tư cách lưu trú, hạn thẻ;
  - nhập tay.

  Hỏi thêm tỉnh đang sống và công ty hiện tại (không bắt buộc). Báo ngay visa này làm được bao nhiêu việc.
- AC:
  - [ ] L1-R03.a Khi quét thẻ mẫu, thì họ tên, tư cách lưu trú, hạn thẻ được điền sẵn, có câu nhắc kiểm tra lại, và số thẻ bị che.
  - [ ] L1-R03.b Khi chọn nhập tay, thì nhập được họ tên, chọn được tư cách lưu trú (có ghi chữ 在留資格) và hạn thẻ. Thiếu mục nào thì nút đi tiếp bị khoá và ghi lý do.
  - [ ] L1-R03.c Khi chọn visa làm được việc, thì thấy câu "Visa cho phép làm X/Y việc đang tuyển" và câu cho biết việc sai ngành sẽ được ẩn.
  - [ ] L1-R03.d Khi chọn visa không làm được việc nào đang tuyển (Thực tập sinh, Kỹ sư), thì thấy:
    - câu giải thích visa này chưa làm được việc toàn thời gian đang tuyển;
    - nút Nhận tư vấn qua Zalo;
    - nút Chọn lại visa;
    - lối Vẫn tạo hồ sơ để nhận báo việc.

    Riêng Thực tập sinh còn thấy hướng dẫn đổi sang Kỹ năng đặc định.
  - [ ] L1-R03.e Khi chọn Du học, thì thấy giới hạn 28 giờ/tuần và câu KINTRA sẽ báo qua Zalo khi có việc làm thêm dưới 28 giờ/tuần.
  - [ ] L1-R03.f Khi bấm Nhận tư vấn qua Zalo, thì thấy xác nhận đã gửi yêu cầu, và nhân viên tiếng Việt sẽ nhắn trong ngày.
  - [ ] L1-R03.g Khi ở bước quét thẻ, thì thấy câu ảnh chỉ dùng để đọc thông tin trên máy, không lưu lại.
  - [ ] L1-R03.h Khi xem ô công ty hiện tại, thì thấy ghi "không bắt buộc" và câu giải thích: chỉ dùng để không ghép với người cùng công ty, không ai thấy thông tin này.
- Phụ thuộc: L1-R01.
- Ghi chú cho người code: số việc làm được tính bằng `visaGate` trên toàn bộ `JOBS`. Quét thẻ không bắt buộc ở bước này, nhưng phải có thẻ trước khi gửi hồ sơ (L2-R07).

**[MUST] L1-R04 · Câu 2: tay nghề, chứng chỉ, tiếng Nhật**
- AC:
  - [ ] L1-R04.a Khi ở câu 2, thì chọn được nhiều kỹ năng trong danh sách. Mỗi kỹ năng có số năm, chỉnh được từng năm và có mức "< 1 năm".
  - [ ] L1-R04.b Khi ghi vào ô kỹ năng khác, thì N03 ghi rõ phần tự ghi này HR sẽ xem nhưng AI chưa tính điểm.
  - [ ] L1-R04.c Khi chọn một chứng chỉ, thì mở được bước tải ảnh. Bước tải ảnh phải:
    - nhận JPG, PNG, PDF tối đa 8 MB;
    - khi tệp quá 8 MB thì báo lỗi và cho thử lại;
    - khi tải xong thì ghi AI sẽ chấm lại lúc lưu.
  - [ ] L1-R04.d Khi chọn một chứng chỉ, thì thấy câu cho biết chứng chỉ giúp tăng mức phù hợp ở một số việc.
  - [ ] L1-R04.e Khi chọn tiếng Nhật, thì có 5 mức: Chưa có, N5, N4, N3, N2+. Mức "Chưa có" ghi rõ là chưa thi JLPT / JFT.
  - [ ] L1-R04.f Khi chưa chọn kỹ năng nào hoặc chưa chọn tiếng Nhật, thì chưa đi tiếp được và thấy lý do.
- Phụ thuộc: L1-R03.

**[MUST] L1-R05 · Câu 3: ngày bắt đầu, nơi ở, ký túc xá**
- AC:
  - [ ] L1-R05.a Khi ở câu 3, thì chọn được 1 trong 4 mốc bắt đầu:
    - Ngay, trong tuần này;
    - 2 tuần, sau khi báo nghỉ;
    - 1 tháng, báo nghỉ 30 ngày;
    - 2 tháng trở lên, chưa gấp.
  - [ ] L1-R05.b Khi chọn nơi ở, thì có 18 thành phố của Aichi (có ghi chữ 愛知県).
  - [ ] L1-R05.c Khi xem câu 3, thì có lựa chọn "Sẵn sàng ở ký túc xá nếu việc ở xa", kèm câu giải thích AI sẽ gợi ý cả việc xa có chỗ ở.
  - [ ] L1-R05.d Khi chưa chọn thành phố, thì chưa lưu được và thấy lý do.
  - [ ] L1-R05.e Khi ở câu 2 hoặc 3, thì thấy tiến độ "Câu n trên 3" và lối về câu trước. Quay lại không mất dữ liệu đã nhập.
- Phụ thuộc: L1-R04.

**[MUST] L1-R06 · AI dựng hồ sơ và báo kết quả (N03)**
- AC:
  - [ ] L1-R06.a Khi lưu xong câu 3, thì thấy các bước AI đang làm theo thứ tự:
    1. đọc thẻ;
    2. kiểm visa với các nhà máy;
    3. so kỹ năng và chứng chỉ;
    4. tính đường đi và lương thực nhận;
    5. xếp việc theo mức phù hợp.

    Có lối xem kết quả ngay, không phải chờ hết.
  - [ ] L1-R06.b Khi AI chạy xong, thì thấy phần "AI hiểu về bạn như sau", gồm:
    - tay nghề kèm số năm;
    - chứng chỉ;
    - tiếng Nhật;
    - nơi ở và có ở ký túc xá được không.

    Kèm câu cho biết sai chỗ nào thì sửa được ở mục Tôi (N05).
  - [ ] L1-R06.c Khi AI chạy xong, thì thấy 3 thứ:
    - số việc Rất phù hợp;
    - danh sách việc, mỗi việc có mức phù hợp bằng chữ và lương thực nhận kèm chữ "ước tính";
    - số việc đã ẩn vì visa.
  - [ ] L1-R06.d Khi không có việc Rất phù hợp, thì thấy câu giải thích và lối xem việc Có thể phù hợp hoặc xem tất cả việc.
  - [ ] L1-R06.e Khi xem N03, thì không có điểm % của từng việc.
  - [ ] L1-R06.f Khi bấm "Xem tất cả việc", thì sang N06.
- Phụ thuộc: L1-R05.

### 5.3 Giai đoạn 3: quản lý hồ sơ

**[MUST] L1-R07 · Hồ sơ của tôi (N05)**
- AC:
  - [ ] L1-R07.a Khi mở N05, thì thấy trạng thái xác minh của:
    - Visa: đã kiểm hoặc chưa;
    - Thẻ cư trú: đã kiểm hoặc chưa;
    - Chứng chỉ: chờ kiểm hoặc chưa có;
    - An toàn: hiện "hoàn thành" khi đã học N13.
  - [ ] L1-R07.b Khi mở N05, thì thấy phần "Hồ sơ AI dùng để chấm điểm", khớp với 3 câu ở N02:
    - nhóm visa, thời gian và địa điểm;
    - nhóm kỹ năng và chứng chỉ, có cả tiếng Nhật.
  - [ ] L1-R07.c Khi bấm sửa một nhóm, thì mở đúng câu đó ở N02. Lưu xong thấy báo đã lưu và AI đã chấm lại.
  - [ ] L1-R07.d Khi ở N05, thì đổi được ngôn ngữ (Việt, English, 日本語) và giao diện.
  - [ ] L1-R07.e Khi ở N05, thì thấy mình đang đăng nhập bằng cách nào: Zalo, LINE hay số điện thoại.
  - [ ] L1-R07.f Khi ở N05, thì có lối hỏi hỗ trợ tiếng Việt qua Zalo OA (ghi rõ là bản demo).
  - [ ] L1-R07.g **(Mới)** Khi bấm lối vào Ví ứng lương ở N05, thì mở N14. Nếu chưa được nhận việc, N14 ở trạng thái khoá (xem L3).
  - [ ] L1-R07.h Khi xem N05, thì không có ô nào để nhập số My Number hay số tài khoản ngân hàng.
- Phụ thuộc: L1-R06.

**[MUST] L1-R08 · Sửa hồ sơ thì AI chấm lại**
- AC:
  - [ ] L1-R08.a Khi đổi visa của Tuấn Anh sang Kỹ sư rồi lưu, thì N06 không còn tin sản xuất nào, và số việc ở N03, N04 đổi theo.
  - [ ] L1-R08.b Khi thêm chứng chỉ hoặc tăng số năm kinh nghiệm, thì mức phù hợp ở các tin liên quan chỉ tăng hoặc giữ nguyên, không giảm.
  - [ ] L1-R08.c Khi mở lại N07 sau khi sửa, thì phần lý do ✓ ✗ đã cập nhật theo hồ sơ mới.
- Phụ thuộc: L1-R07.

### 5.4 Giai đoạn 4: nên có

**[SHOULD] L1-R09 · Bản đồ cơ hội (N04, khối mới)**
- Mô tả: khối nằm ở cuối N03 và đầu N06, chỉ hiện khi đã có hồ sơ. Khối có 2 phần:
  - đếm số việc theo từng mức phù hợp;
  - gợi ý tối đa 3 việc nên làm để mở thêm việc Rất phù hợp. Ví dụ: "Có chứng chỉ xe nâng → mở thêm 4 việc".

  Mỗi gợi ý dẫn tới N16 (học chứng chỉ hoặc tiếng Nhật) hoặc N15 (nâng hồ sơ cho một việc cụ thể).
- AC:
  - [ ] L1-R09.a Khi có hồ sơ, thì khối cho thấy số việc Rất phù hợp, Có thể phù hợp, Chưa phù hợp (chỉ tính tin đúng visa), cùng số việc đã ẩn vì visa.
  - [ ] L1-R09.b Khi có gợi ý, thì thấy tối đa 3 gợi ý. Mỗi gợi ý ghi:
    - cần làm gì;
    - mở thêm bao nhiêu việc Rất phù hợp;
    - mất bao lâu, kèm chữ "ước tính";
    - lối tới N16 hoặc N15.
  - [ ] L1-R09.c Khi xem gợi ý, thì gợi ý chỉ nói về thứ người lao động tự đổi được: chứng chỉ, năm kinh nghiệm, tiếng Nhật, sẵn sàng ở ký túc xá. Không gợi ý đổi visa.
  - [ ] L1-R09.d Khi không có gợi ý nào mở thêm được việc, thì thấy câu báo hồ sơ đã mở hết việc phù hợp hiện có.
  - [ ] L1-R09.e Khi là khách, thì không thấy khối này.
  - [ ] L1-R09.f Khi xem khối, thì không phải mua Plus mới xem được gợi ý.
- Phụ thuộc: L1-R06, L1-R08.
- Ghi chú cho người code: chấm lại toàn bộ tin bằng `scoreMatch` và `fitOf` với hồ sơ giả định (thêm 1 chứng chỉ, thêm 1 năm kinh nghiệm, tăng tiếng Nhật 1 bậc, bật ở ký túc xá), rồi đếm số tin lên mức "great". Chỉ tính tin qua được `visaGate`.

**[WON'T] L1-R10 · Không làm lần này:** đăng nhập bằng email hoặc mật khẩu, lưu ảnh thẻ, xác minh danh tính thật.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4).

### N01 · Đăng nhập
- **Route:** `/worker` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Shift + D, rồi reset dữ liệu demo.
  2. Mở `http://localhost:6868/worker`, hoặc bấm link "1" trong bảng Demo.
  3. Để kiểm người cũ: đăng nhập xong rồi mở lại `/worker`.
  4. Để kiểm quay về đúng tin: reset, mở `/worker/jobs/mikawa-cnc` rồi bấm Ứng tuyển.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N01.1 | Tên KINTRA và một câu nói app làm gì (tìm việc hợp tay nghề ở Aichi) | MUST | Chữ cố định | — |
| N01.2 | 3 lời hứa ngắn: đúng visa, đúng tay nghề, có kết quả trong 24 giờ | MUST | Chữ cố định | LC-07 |
| N01.3 | 3 cách đăng nhập: Zalo, LINE, số điện thoại | MUST | `app/worker/page.tsx` | L1-R01.a |
| N01.4 | Câu "Miễn phí cho người lao động. Không thu phí giới thiệu." | MUST | Chữ cố định | LC-02, L1-R01.e |
| N01.5 | Câu đồng ý Điều khoản và Chính sách bảo mật, có chỗ đặt link | MUST | Chữ cố định | L1-R01.e, L1-Q1 |
| N01.6 | Thông tin để tin: công ty đăng ký ở Nagoya, nhân viên tiếng Việt hỗ trợ 7h–22h | SHOULD | Chữ cố định | — |
| N01.7 | Số giấy phép giới thiệu việc làm có thu phí (有料職業紹介事業), ghi "minh hoạ" | SHOULD | Chưa có | LC-12, 00-chung Q4 |
| N01.8 | Bước Zalo: lấy gì, không lấy gì; lối mở Zalo; mã QR ghi "minh hoạ" | MUST | Chữ cố định | L1-R01.b, L1-R01.c |
| N01.9 | Bước LINE: lấy tên hiển thị và ID; không gửi tin cho bạn bè, không đọc nhóm chat | MUST | Chữ cố định | L1-R01.b |
| N01.10 | Bước số điện thoại: ô nhập số, ô nhập mã 6 số (demo tự điền mã) | MUST | Chữ cố định | L1-R01.d |
| N01.11 | Người cũ: lời chào lại, lần đăng nhập thứ mấy, lối sang N11 và N06 | MUST | `useApp` (thông tin đăng nhập, số lần đăng nhập) | L1-R01.f |
| N01.12 | Lối đổi ngôn ngữ ngay trên màn | MUST | — | LC-08 |
| N01.13 | Lối về trang giới thiệu, hoặc xem việc không cần đăng nhập | SHOULD | — | L2-R01 |

**Trạng thái phải có:**
- mới vào, chưa đăng nhập;
- bước Zalo đang mở;
- bước LINE đang mở;
- bước số điện thoại: nhập số, rồi nhập mã;
- đang xử lý sau khi đồng ý;
- người cũ quay lại;
- vào từ nút Ứng tuyển.

### N02 · Onboarding 3 câu
- **Route:** `/worker/onboarding` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Reset dữ liệu demo, đăng nhập ở N01. Hoặc mở thẳng `/worker/onboarding` (link "2" trong bảng Demo).
  2. Ở câu 1, thử cả quét thẻ mẫu và nhập tay.
  3. Để thấy visa bị chặn: ở câu 1 chọn lần lượt Thực tập sinh, Kỹ sư, Du học.
  4. Ở câu 2, chọn một chứng chỉ để mở bước tải ảnh. Không có tệp lớn hơn 8 MB để thử thì ghi "Không kiểm được" cho trạng thái lỗi.
  5. Để mở lại câu hỏi từ N05: bấm sửa một nhóm ở N05.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N02.1 | Tiến độ "Câu n trên 3" và lối về câu trước | MUST | — | L1-R05.e |
| N02.2 | Câu 1: câu hỏi tư cách lưu trú và lý do hỏi (để AI chỉ gợi ý việc được phép làm) | MUST | Chữ cố định | L1-R03 |
| N02.3 | Quét thẻ: chỗ đặt thẻ, đang đọc, đọc xong, quét lại, chọn ảnh, thẻ mẫu | MUST | `components/worker/Scanner.tsx` | L1-R03.a |
| N02.4 | Câu "ảnh chỉ dùng để đọc trên máy bạn, không lưu lại; số thẻ được che" | MUST | `Scanner.tsx` | LC-05, L1-R03.g |
| N02.5 | Câu "không bắt buộc lúc này, có thể chụp sau khi ứng tuyển" và lối nhập tay | MUST | Chữ cố định | L1-R03.b |
| N02.6 | Họ tên, tư cách lưu trú (có chữ 在留資格), hạn thẻ cư trú | MUST | `Profile.name`, `Profile.visa` (danh sách `VISAS`), `Profile.cardExpiry` | L1-R03.a, L1-R03.b |
| N02.7 | Tỉnh đang sống ở Nhật | SHOULD | `Profile.prefecture`, `PREFECTURES` | — |
| N02.8 | Công ty hiện tại, ghi "không bắt buộc", kèm lý do và câu "không ai thấy" | SHOULD | `Profile.currentCompany` | L1-R03.h |
| N02.9 | Kết quả visa: "Visa cho phép làm X/Y việc đang tuyển" và câu việc sai ngành sẽ bị ẩn | MUST | `visaGate` trên `JOBS` | LC-01, L1-R03.c |
| N02.10 | Visa bị chặn (Thực tập sinh, Kỹ sư): lời giải thích, Nhận tư vấn qua Zalo, Chọn lại visa, Vẫn tạo hồ sơ để nhận báo việc | MUST | `VISAS` | L1-R03.d, L1-R03.f |
| N02.11 | Du học: giới hạn 28 giờ/tuần, sẽ báo qua Zalo khi có việc làm thêm | MUST | `VISAS.student.weeklyHourCap` | L1-R03.e |
| N02.12 | Câu 2: danh sách kỹ năng chọn nhiều, mỗi kỹ năng có số năm (có mức "< 1 năm") | MUST | `SKILLS`, `Profile.skills` | L1-R04.a |
| N02.13 | Ô kỹ năng khác, có ví dụ | SHOULD | `Profile.otherSkills` | L1-R04.b |
| N02.14 | Chứng chỉ (không bắt buộc) và ô chứng chỉ khác | MUST | `CERTS`, `Profile.certs`, `Profile.otherCerts` | L1-R04.c |
| N02.15 | Tải ảnh chứng chỉ: JPG, PNG, PDF tối đa 8 MB; các trạng thái đang tải, đã thêm, lỗi quá 8 MB, thử lại | MUST | — | L1-R04.c |
| N02.16 | Câu cho biết chứng chỉ giúp tăng mức phù hợp | SHOULD | — | L1-R04.d |
| N02.17 | Tiếng Nhật: Chưa có (chưa thi JLPT / JFT), N5, N4, N3, N2+ | MUST | `JLPT`, `Profile.jlpt` | L1-R04.e |
| N02.18 | Câu 3: 4 mốc bắt đầu | MUST | `START_OPTIONS`, `Profile.availableInDays` | L1-R05.a |
| N02.19 | Thành phố ở Aichi (có chữ 愛知県), đủ 18 thành phố | MUST | `CITIES`, `Profile.city` | L1-R05.b |
| N02.20 | Lựa chọn sẵn sàng ở ký túc xá, kèm giải thích | MUST | `Profile.relocate` | L1-R05.c |
| N02.21 | Lý do chưa đi tiếp được: chưa quét thẻ hoặc chưa nhập tay, thiếu họ tên, thiếu hạn thẻ, chưa có kỹ năng, chưa chọn tiếng Nhật, chưa chọn thành phố | MUST | — | L1-R03.b, L1-R04.f, L1-R05.d |
| N02.22 | Khi mở lại từ N05: nút lưu, và báo "Đã lưu · AI đã chấm lại các việc" | MUST | — | L1-R07.c, L1-R08 |

**Trạng thái phải có:**
- Câu 1:
  - chưa chọn gì;
  - đang quét;
  - quét xong;
  - nhập tay;
  - visa làm được việc;
  - visa bị chặn;
  - du học;
  - đã gửi yêu cầu tư vấn.
- Câu 2:
  - chưa có kỹ năng;
  - đang tải ảnh chứng chỉ;
  - lỗi ảnh quá 8 MB.
- Câu 3: chưa chọn thành phố.
- Mở lại từ N05 để sửa.

### N03 · AI dựng hồ sơ
- **Route:** `/worker/analyzing` · **Tình trạng:** Có sẵn, sửa nhẹ (thêm khối N04) · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Làm xong N02. Hoặc nạp hồ sơ mẫu Tuấn Anh trong bảng Demo, rồi mở `/worker/analyzing` (link "3").
  2. Để thấy trường hợp không có việc Rất phù hợp: kéo "Ngưỡng 'Rất phù hợp'" trong bảng Demo lên mức cao nhất, rồi mở lại màn.
  3. Để thấy trường hợp visa bị chặn hết: sửa visa ở N05 thành Kỹ sư, rồi mở lại màn.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N03.1 | Các bước AI theo thứ tự: đọc thẻ → kiểm visa với N nhà máy (ẩn X việc, hoặc visa hợp lệ với tất cả) → so kỹ năng và chứng chỉ → tính đường đi và lương thực nhận → xếp theo mức phù hợp | MUST | `visaGate`, `scoreMatch`, `takeHome` | L1-R06.a |
| N03.2 | Lối "Xem kết quả ngay" khi AI đang chạy | SHOULD | — | L1-R06.a |
| N03.3 | "AI hiểu về bạn như sau": tay nghề kèm năm, chứng chỉ, tiếng Nhật, nơi ở và ký túc xá, phần tự ghi (HR xem, AI chưa tính điểm) | MUST | `Profile` | L1-R06.b, L1-R04.b |
| N03.4 | Câu "sai chỗ nào thì sửa sau ở mục Tôi", kèm lối sang N05 | MUST | Chữ cố định | L1-R06.b |
| N03.5 | Số việc Rất phù hợp | MUST | `fitOf` | L1-R06.c |
| N03.6 | Danh sách việc: tên việc, công ty, mức phù hợp bằng chữ, lương thực nhận "/tháng ước tính" | MUST | `JOBS`, `fitOf`, `takeHome` | LC-04, LC-10 |
| N03.7 | Câu giải thích mức gợi ý (tổng hợp nhiều tiêu chí, người lao động vẫn tự quyết định ứng tuyển) | SHOULD | Chữ cố định | — |
| N03.8 | Số việc đã ẩn vì visa | MUST | `visaGate` | LC-01, L1-R06.c |
| N03.9 | Không có việc Rất phù hợp: câu giải thích, lối xem việc Có thể phù hợp hoặc tất cả việc | MUST | — | L1-R06.d |
| N03.10 | Lối "Xem tất cả việc" sang N06 | MUST | — | L1-R06.f |
| N03.11 | Khối Bản đồ cơ hội (N04) ở cuối màn | SHOULD | — | L1-R09 |

**Trạng thái phải có:**
- đang chấm;
- xong, có việc Rất phù hợp;
- xong, không có việc Rất phù hợp nhưng có việc Có thể phù hợp;
- xong, không có việc nào phù hợp;
- visa không làm được việc nào.

### N04 · Bản đồ cơ hội (khối mới)
- **Vị trí:** cuối N03 và đầu N06, chỉ khi đã có hồ sơ · **Tình trạng:** Mới · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** nạp hồ sơ mẫu Tuấn Anh, mở `/worker/analyzing` (xem cuối màn) và `/worker/jobs` (xem đầu màn). Chưa dựng thì ghi "Chưa có màn".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N04.1 | Số việc Rất phù hợp, Có thể phù hợp, Chưa phù hợp (chỉ tính tin đúng visa) | MUST | `fitOf` trên `JOBS` đã lọc `visaGate` | L1-R09.a |
| N04.2 | Số việc đã ẩn vì visa | MUST | `visaGate` | LC-01 |
| N04.3 | Tối đa 3 gợi ý. Mỗi gợi ý ghi: cần làm gì, mở thêm bao nhiêu việc Rất phù hợp, thời gian "ước tính" | MUST | `scoreMatch` với hồ sơ giả định | L1-R09.b, LC-04 |
| N04.4 | Mỗi gợi ý có lối sang N16 (chứng chỉ, tiếng Nhật) hoặc N15 (một việc cụ thể) | MUST | — | L1-R09.b |
| N04.5 | Không có gợi ý đổi visa | MUST | — | L1-R09.c |
| N04.6 | Không có gợi ý nào: câu báo đã mở hết việc phù hợp hiện có | MUST | — | L1-R09.d |
| N04.7 | Xem gợi ý không cần Plus | MUST | — | LC-02, L1-R09.f |

**Trạng thái phải có:**
- có gợi ý;
- không có gợi ý;
- khách: không hiện khối.

### N05 · Hồ sơ của tôi
- **Route:** `/worker/profile` (menu Tài khoản → Hồ sơ của tôi) · **Tình trạng:** Có sẵn, sửa nhẹ (thêm lối vào Ví và Plus) · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Nạp hồ sơ mẫu Tuấn Anh, rồi mở `/worker/profile`.
  2. Để thấy trạng thái "chưa kiểm": reset, làm N02 bằng nhập tay, rồi mở N05.
  3. Để thấy huy hiệu an toàn: làm xong N13 trước (xem L3).

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N05.1 | Tên người lao động, cách đăng nhập đang dùng | MUST | `Profile.name`, thông tin đăng nhập trong `useApp` | L1-R07.e |
| N05.2 | Trạng thái xác minh: Visa, Thẻ cư trú (đã kiểm hoặc chưa), Chứng chỉ (chờ kiểm hoặc chưa có), An toàn (khi đã học) | MUST | Trạng thái quét thẻ, `Profile.certs`, trạng thái học an toàn | L1-R07.a |
| N05.3 | Nhóm visa, thời gian và địa điểm: tư cách lưu trú kèm hạn thẻ, lúc bắt đầu, nơi ở kèm ký túc xá | MUST | `Profile` | L1-R07.b |
| N05.4 | Nhóm kỹ năng và chứng chỉ: kỹ năng kèm năm, chứng chỉ, phần tự ghi, tiếng Nhật | MUST | `Profile` | L1-R07.b |
| N05.5 | Lối sửa từng nhóm, mở đúng câu ở N02 | MUST | — | L1-R07.c |
| N05.6 | Đổi ngôn ngữ (Việt, English, 日本語) và giao diện | MUST | — | LC-08, L1-R07.d |
| N05.7 | Hỗ trợ tiếng Việt qua Zalo OA, ghi rõ bản demo | SHOULD | — | LC-12, L1-R07.f |
| N05.8 | **Mới:** lối vào Ví ứng lương (N14) | MUST | — | L1-R07.g |
| N05.9 | **Mới:** lối vào Gói Plus (N17), kèm trạng thái gói: chưa dùng, dùng thử, được nhà máy tặng, hết hạn | SHOULD | Trạng thái Plus (mới, xem L4) | L4-R06 |
| N05.10 | Không có ô nhập My Number hay số tài khoản ngân hàng | MUST | — | LC-05, L1-R07.h |

**Trạng thái phải có:**
- mới tạo hồ sơ, chưa quét thẻ (Visa và Thẻ cư trú ở trạng thái "chưa");
- đã quét thẻ;
- có chứng chỉ chờ kiểm;
- đã học an toàn;
- vừa lưu sửa đổi.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Không gọi dịch vụ thật: Zalo, LINE, SMS, đọc thẻ. Mọi thứ giả lập trong trình duyệt.
- Hồ sơ lưu trong `useApp` (`lib/store.ts`), trên trình duyệt. Reset bằng bảng Demo.
- N04 dùng lại `scoreMatch`, `fitOf`, `visaGate`. Không viết thuật toán chấm mới.
- Chữ mới thêm vào `lib/i18n.ts`, đủ Việt, Anh, Nhật.
- Không thêm trường mới vào `Profile` khi chưa hỏi PO (xem §12).

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/data.ts` | Code | `Profile`, `VISAS`, `SKILLS`, `CERTS`, `JLPT`, `CITIES`, `PREFECTURES`, `START_OPTIONS`, `JOBS`, `DEMO_PROFILE`, `GUEST_PROFILE` |
| `lib/scoring.ts` | Code | `visaGate`, `scoreMatch`, `fitOf`, `suggestImprovements`, `DEFAULT_WEIGHTS` |
| `lib/pay.ts` | Code | `takeHome`, `yen` |
| `lib/store.ts` | Code | `useApp`, `loginThenReturn` |
| `components/worker/Scanner.tsx` | Code | Quét thẻ cư trú |
| `components/DemoPanel.tsx` | Code | Reset, hồ sơ mẫu, ngưỡng "Rất phù hợp", ngôn ngữ |
| L2 | Luồng | N06, N07 dùng hồ sơ và mức phù hợp; nút Ứng tuyển dẫn vào N01 |
| L3 | Luồng | N05 dẫn vào N14 |
| L4 | Luồng | N04 dẫn vào N15, N16; N05 dẫn vào N17 |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Có dữ liệu cá nhân:** họ tên, tư cách lưu trú, hạn thẻ, tỉnh, công ty hiện tại, số điện thoại. Cần Chính sách bảo mật (chưa có văn bản, L1-Q1).
- [x] **Ảnh thẻ cư trú:** chỉ đọc rồi bỏ, không lưu, số thẻ luôn che (LC-05).
- [x] **Công ty hiện tại:** không cho HR thấy, chỉ dùng để không ghép người với công ty họ đang làm.
- [x] **Không thu phí người lao động** (LC-02). Theo Luật An định việc làm Nhật (職業安定法), mới tra nhanh, chưa có ý kiến luật sư (00-chung Q4).
- [x] **Đăng nhập Zalo, LINE:** chỉ lấy đúng dữ liệu đã nêu, người dùng thấy trước khi đồng ý.
- [ ] Không có thanh toán trong luồng này.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L1-Q1 | Văn bản Điều khoản và Chính sách bảo mật | PO team 7 | Chưa có | Mở |
| L1-Q2 | Sửa visa sau khi đã gửi hồ sơ: hồ sơ đã gửi giữ nguyên hay tự rút | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| Đọc thẻ sai làm AI chấm sai visa | Trung bình | Cao | Luôn cho người lao động kiểm lại. HR chỉ thấy "đã kiểm" khi thẻ được quét |
| Người lao động bỏ ngang ở câu 2 vì danh sách kỹ năng dài | Trung bình | Trung bình | Chỉ cần 1 kỹ năng; có ô tự ghi kỹ năng khác |
| Người lao động tưởng phải trả tiền thì AI mới chấm | Thấp | Cao | Có câu miễn phí ở N01; không khoá gì sau Plus (LC-02) |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md): luật chung, cách QC, thuật ngữ.
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`: bản đồ tính năng.
- `Team 7 - Milestone 1 - Progress Report.md`: phát hiện PH0–PH5.
- `Team 7 - Milestone 2 - Progress Report.md`: tính năng ghép việc bằng AI.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Bắt buộc quét thẻ ngay ở câu 1 | Người không có thẻ bên cạnh sẽ bỏ ngang. Thẻ chỉ cần có trước khi gửi hồ sơ | Khi HR đòi mọi hồ sơ phải có thẻ đã kiểm ngay từ đầu |
| Thu tiền cho AI chấm mức phù hợp | Luật Nhật cấm thu tiền người tìm việc (xem 00-chung §8.2) | Khi có ý kiến luật sư nói khác |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L1 · Người lao động vào app và dựng hồ sơ"
prd_version: "0.1"
status: "Bản nháp"
screens: [N01, N02, N03, N04, N05]

execution_order:
  - giai_doan_1: [L1-R01, L1-R02]
  - giai_doan_2: [L1-R03, L1-R04, L1-R05, L1-R06]
  - giai_doan_3: [L1-R07, L1-R08]
  - giai_doan_4_nen_co: [L1-R09]

hard_constraints:
  - "Không thu phí người lao động ở bất kỳ bước nào (LC-02)"
  - "Không lưu ảnh thẻ cư trú, luôn che số thẻ (LC-05)"
  - "Không hiện điểm % của từng việc cho người lao động (LC-10)"
  - "Không gọi dịch vụ thật: Zalo, LINE, SMS, đọc thẻ"
  - "Mọi chữ mới có đủ Việt, Anh, Nhật (LC-08)"

undecided_do_not_infer:
  - "Văn bản Điều khoản và Chính sách bảo mật (L1-Q1)"
  - "Hồ sơ đã gửi xử lý ra sao khi người lao động sửa visa (L1-Q2)"

ask_before_proceeding:
  - "Thêm trường mới vào Profile"
  - "Đổi thứ tự hoặc số lượng câu hỏi onboarding"

definition_of_done:
  - "Mọi dòng MUST ở §6 của N01, N02, N03, N05 đạt, chấm theo 00-chung §5.4"
  - "N04 đã dựng thì mọi dòng MUST của N04 đạt"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Không vi phạm LC-01, LC-02, LC-04, LC-05, LC-08, LC-10, LC-12"
```
