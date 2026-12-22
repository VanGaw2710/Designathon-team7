# PRD L2 · Tìm việc và ứng tuyển

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** người lao động xem việc đúng visa, hiểu vì sao việc đó hợp hay chưa hợp và lương thực nhận bao nhiêu, rồi gửi hồ sơ trong vài chạm mà không lộ giấy tờ.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn người lao động của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có nhánh "Xem các việc đang tuyển → Xem chi tiết từng việc → Login? → AI matching / Chỉ xem". Milestone 2 chọn ghép việc bằng AI làm tính năng chính. Luồng này là nơi người lao động thấy và dùng tính năng đó.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng hoặc sửa N06–N10 cho đủ yêu cầu |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm N06–N10 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết N06–N10 phải có thông tin gì, AC nào phải đạt, và mở từng màn trên prototype ra sao để kiểm.

**Phần chưa quyết:**
- Với khách chưa có hồ sơ, tin Tài trợ có được đưa lên đầu không. Hiện PRD chỉ yêu cầu hiện nhãn, giữ nguyên thứ tự (L2-Q1).
- Chữ chính thức của nhãn "Tài trợ" bằng tiếng Nhật và tiếng Anh (00-chung Q6).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-01: visa
- LC-02: miễn phí cho người lao động
- LC-03: tin Tài trợ
- LC-04: số dự đoán phải ghi rõ
- LC-05: giấy tờ riêng tư
- LC-07: 24 giờ
- LC-08: ngôn ngữ
- LC-09: không lôi kéo bằng quà
- LC-10: người lao động không thấy điểm %
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

Ai cũng xem được việc mà không cần đăng nhập. Có hồ sơ rồi thì:
- danh sách chỉ còn việc đúng visa, xếp theo mức phù hợp;
- mỗi việc có lý do ✓ ✗ cho từng tiêu chí;
- có lương thực nhận "ước tính" và ngày bắt đầu "dự kiến".

Gửi hồ sơ cần thẻ cư trú đã kiểm. Bảng xác nhận nói rõ HR sẽ thấy gì và không thấy gì. Chưa tới mức Rất phù hợp thì người lao động chọn: cập nhật kinh nghiệm, hoặc vẫn gửi (HR sẽ thấy nhãn). Gửi xong là có hạn 24 giờ cho HR trả lời.

Có thêm 2 cách hỏi trước khi quyết định: hỏi senpai ẩn danh, và hỏi trợ lý AI có dẫn nguồn.

Phần mới so với prototype: nhãn **Tài trợ** và **Tuyển gấp**. Đây là kết quả của gói HR, xem L8.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Tin tuyển trong các nhóm thường chỉ ghi lương giờ, không ghi lương thực nhận sau thuế, bảo hiểm, ký túc xá. Người lao động không biết visa của mình có làm được việc đó không, và không có ai đang làm ở đó để hỏi. Nhà máy thì nhận nhiều hồ sơ sai visa, phải loại bằng tay.

### 1.2 Vấn đề
> **Người lao động muốn chọn việc đáng đổi, nhưng tin tuyển không nói lương thực nhận, không nói việc có hợp visa và tay nghề không, nên họ ứng tuyển nhầm hoặc bỏ lỡ việc tốt.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Tin chỉ ghi lương giờ, không trừ thuế, bảo hiểm, ký túc xá | Milestone 1 (nhóm việc làm, phỏng vấn) | Trung bình |
| 2 | Không lọc theo tư cách lưu trú | Milestone 1, PH2 | Cao |
| 3 | Không có người quen ở nhà máy để hỏi thật | Giả thuyết từ sơ đồ team và tính năng senpai | Thấp |
| 4 | Đổi việc mất khoảng 2 tháng không lương, nên rất sợ chọn sai | Milestone 1, PH0 | Cao |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA và nhà máy:** chỉ hồ sơ đúng visa tới tay HR, và hồ sơ đến kèm mức phù hợp, lý do.
- **Cho người lao động:**
  - thấy ngay việc nào làm được;
  - biết vì sao hợp hay chưa hợp;
  - biết sau khấu trừ còn bao nhiêu;
  - gửi hồ sơ mà không sợ lộ số thẻ;
  - biết khi nào có kết quả.

### 2.2 Ngoài phạm vi
- Theo dõi hồ sơ sau khi gửi (L3).
- Nâng hồ sơ và học (L4).
- HR đặt mua Tài trợ, Tuyển gấp (L8). Luồng này chỉ hiển thị kết quả.
- Nhắn tin trực tiếp với HR.
- Gửi một hồ sơ cho nhiều việc cùng lúc.

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | Người lao động đã có hồ sơ (người mẫu Tuấn Anh, xem [00-chung §3.1](00-chung.md)) |
| Người dùng phụ | Khách chưa đăng nhập: xem việc, hỏi trợ lý AI |
| Họ đang làm gì thay thế | Đọc tin trong nhóm, nhắn hỏi người đăng, hỏi bạn bè |
| Mức đau | Cao |

---

## 4. Hành trình

### 4.1 Hiện tại (ngoài app)
Đọc tin trong nhóm → nhắn hỏi lương thực, ký túc xá → **không biết visa có hợp không** → gửi thông tin qua tin nhắn → chờ, không biết bao giờ có trả lời.

### 4.2 Mong muốn
1. N06 Danh sách việc. Khách thấy mọi việc; người đã có hồ sơ chỉ thấy việc đúng visa, xếp theo mức phù hợp.
2. N07 Chi tiết việc: mức phù hợp, lý do ✓ ✗, lương thực nhận, ngày bắt đầu dự kiến.
3. Nếu cần hỏi thêm: N10 Hỏi senpai, hoặc N09 Hỏi trợ lý AI.
4. Bấm Ứng tuyển, mở N08:
   - chưa có thẻ cư trú thì quét thẻ trước;
   - xem lại HR sẽ thấy gì;
   - trả lời câu hỏi thêm của nhà máy.
5. Gửi xong thì thấy hạn 24 giờ, rồi theo dõi ở N11 (L3).

### 4.3 Lối vào
- Trang đầu: sau màn chào là vào thẳng N06.
- N03 (Xem tất cả việc).
- Thông báo việc mới qua Zalo OA (N12).
- Ô tìm trên đầu trang.
- Link "4", "5a", "5b" trong bảng Demo.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: xem việc

**[MUST] L2-R01 · Xem việc không cần đăng nhập**
- AC:
  - [ ] L2-R01.a Khi là khách mở N06, thì thấy danh sách mọi việc đang tuyển, mỗi việc có lương thực nhận "ước tính". Không có mức phù hợp.
  - [ ] L2-R01.b Khi là khách, thì N06 có lời mời đăng nhập: Zalo, 3 câu hỏi, miễn phí.
  - [ ] L2-R01.c Khi là khách mở N07, thì thấy đủ thông tin việc, lương, công việc. Ở chỗ mức phù hợp là lời mời đăng nhập để AI chấm.
  - [ ] L2-R01.d Khi là khách bấm Ứng tuyển, thì nút ghi "Đăng nhập để ứng tuyển · miễn phí" và dẫn vào N01 (xem L1-R02).
- Phụ thuộc: không có.

**[MUST] L2-R02 · Danh sách cho người đã có hồ sơ**
- AC:
  - [ ] L2-R02.a Khi Tuấn Anh mở N06, thì chỉ thấy tin đúng visa, xếp từ mức phù hợp cao xuống thấp. Tin `mikawa-cnc` có nhãn Rất phù hợp.
  - [ ] L2-R02.b Khi đổi visa sang Kỹ sư, thì N06 không còn tin sản xuất nào, và thấy câu báo chưa có việc hợp với visa hiện tại, kèm lối kiểm tra hồ sơ.
  - [ ] L2-R02.c Khi xem một tin trong danh sách, thì tin đó có đủ:
    - tên việc, công ty, thành phố;
    - lương thực nhận theo tháng, kèm "ước tính";
    - có ký túc xá hay không;
    - thời gian thử việc;
    - ngày bắt đầu, kèm "dự kiến";
    - trạng thái xác minh;
    - mức phù hợp bằng chữ;
    - dấu "Đã ứng tuyển" nếu đã gửi.
  - [ ] L2-R02.d Khi xem N06, thì có câu "Lương và mốc thời gian là ước tính. Bạn luôn là người quyết định ứng tuyển."
  - [ ] L2-R02.e Khi xem N06, thì không có điểm % nào.
- Phụ thuộc: L1-R06.
- Ghi chú cho người code: lọc bằng `scoreMatch(...).gate.pass`, xếp bằng `total`, đổi ra chữ bằng `fitOf` với ngưỡng trong bảng Demo (`app/worker/jobs/layout.tsx`).

**[MUST] L2-R03 · Tìm và lọc**
- AC:
  - [ ] L2-R03.a Khi gõ "CNC" vào ô tìm, thì chỉ còn các tin có "CNC" trong tên việc, tên công ty hoặc thành phố, ở cả 3 ngôn ngữ của tên việc. Từ khoá nằm trên địa chỉ trang (`?q=`).
  - [ ] L2-R03.b Khi không có tin nào khớp, thì thấy câu báo không có việc khớp và lối xoá bộ lọc.
  - [ ] L2-R03.c Khi có hồ sơ, thì có lọc nhanh, ít nhất là lọc "Rất phù hợp".
- Phụ thuộc: L2-R02.

**[MUST] L2-R04 · Chi tiết việc: thông tin chính và lương**
- AC:
  - [ ] L2-R04.a Khi mở N07, thì phần thông tin chính có:
    - lương thực nhận mỗi tháng, kèm "ước tính";
    - địa điểm và khoảng cách từ nơi ở (khi có hồ sơ);
    - ngày bắt đầu sớm nhất, kèm "dự kiến";
    - ghi chú chỗ ở.
  - [ ] L2-R04.b Khi xem phần Lương và khấu trừ, thì có:
    - tổng trước khấu trừ;
    - từng khoản trừ: thuế, bảo hiểm, ký túc xá;
    - thực nhận;
    - quy đổi sang VND kèm chữ "tỷ giá tham khảo";
    - thưởng chuyên cần (nếu tin có).
  - [ ] L2-R04.c Khi xem phần Công việc, thì có:
    - hợp đồng: thử việc mấy tháng, có gia hạn không;
    - ca làm;
    - tăng ca bao nhiêu giờ mỗi tháng;
    - ký túc xá: giá, hoặc ghi "Không";
    - kỹ năng cần, chứng chỉ cần, tiếng Nhật tối thiểu;
    - tư cách lưu trú yêu cầu.
  - [ ] L2-R04.d Khi tin là nhà máy mới hoặc đã được KINTRA xác minh, thì thấy nhãn tương ứng, kèm số người cần tuyển.
  - [ ] L2-R04.e Khi mở link một tin không tồn tại, thì thấy câu không tìm thấy việc và lối về danh sách.
- Phụ thuộc: không có.
- Ghi chú cho người code: số liệu lương lấy từ `takeHome` và `vnd` (`lib/pay.ts`), không tính lại ở màn.

**[MUST] L2-R05 · Chi tiết việc: vì sao hợp, và chặn khi sai visa**
- AC:
  - [ ] L2-R05.a Khi Tuấn Anh mở N07 của `mikawa-cnc`, thì thấy mức "Rất phù hợp" và phần AI đánh giá từng tiêu chí:
    - Visa là điều kiện bắt buộc: Đạt hoặc Không đạt;
    - 4 tiêu chí (kỹ năng và chứng chỉ, ngày bắt đầu, khu vực, tiếng Nhật), mỗi tiêu chí có kết quả Đạt, Tạm được hoặc Còn thiếu, kèm lý do bằng chữ.
  - [ ] L2-R05.b Khi Tuấn Anh mở N07 của `kariya-mill`, thì thấy mức thấp hơn Rất phù hợp, thấy tiêu chí nào Còn thiếu, và có lối "Lộ trình tay nghề" sang N15.
  - [ ] L2-R05.c Khi người có visa Kỹ sư mở thẳng link `mikawa-cnc`, thì thấy câu visa không cho phép việc này kèm lý do, và nút gửi hồ sơ bị khoá với chữ "Không ứng tuyển được với visa hiện tại".
  - [ ] L2-R05.d Khi vừa sửa hồ sơ ở N15 rồi quay lại, thì thấy báo AI đã chấm lại: mức cũ → mức mới.
  - [ ] L2-R05.e Khi xem N07, thì không có điểm % nào.
- Phụ thuộc: L2-R04, L1-R08.
- Ghi chú cho người code: dùng `scoreMatch`, `matchChips`, `matchGuidance`, `fitLabel` (`lib/scoring.ts`).

**[MUST] L2-R06 · Ngày bắt đầu sớm nhất và lộ trình pháp lý**
- AC:
  - [ ] L2-R06.a Khi bấm xem lộ trình ở ngày bắt đầu sớm nhất, thì thấy:
    - các bước giấy tờ để đi làm, ví dụ đổi tư cách lưu trú khoảng 45 ngày cộng 7 ngày giấy tờ;
    - ngày dự kiến;
    - lý do.
  - [ ] L2-R06.b Khi xem lộ trình, thì có câu cho biết trong lúc chờ vẫn làm ở chỗ cũ nếu còn hợp đồng, và ứng lương theo ngày công vẫn dùng được.
  - [ ] L2-R06.c Khi xem bất kỳ ngày nào trên N07, thì ngày đó luôn đi kèm chữ "dự kiến".
- Phụ thuộc: L2-R04.
- Ghi chú cho người code: `earliestStart`, `legalPath`, `fmtDate` (`lib/start.ts`).

### 5.2 Giai đoạn 2: gửi hồ sơ

**[MUST] L2-R07 · Cần thẻ cư trú trước khi gửi**
- AC:
  - [ ] L2-R07.a Khi bấm Ứng tuyển mà chưa quét thẻ (onboarding bằng nhập tay), thì N08 nói rõ xem việc không cần giấy tờ nhưng ứng tuyển cần thẻ cư trú, kèm lý do. Lý do: nhà máy chỉ được nhận người có tư cách lưu trú đúng ngành; chụp 1 lần dùng cho mọi đơn.
  - [ ] L2-R07.b Khi chưa quét thẻ, thì chưa gửi được. Lối duy nhất để đi tiếp là "Chụp thẻ cư trú để tiếp tục".
  - [ ] L2-R07.c Khi quét thẻ xong ngay trong N08, thì quay lại đúng bước gửi, không mất câu trả lời đã chọn.
- Phụ thuộc: L1-R03.

**[MUST] L2-R08 · Bảng xác nhận gửi hồ sơ (N08)**
- AC:
  - [ ] L2-R08.a Khi mở N08, thì thấy HR sẽ thấy gì:
    - thẻ cư trú đã kiểm: HR thấy tư cách lưu trú, không thấy số thẻ;
    - kỹ năng, chứng chỉ, tiếng Nhật, kèm mức phù hợp và lý do;
    - ngày bắt đầu và khu vực.
  - [ ] L2-R08.b Khi mở N08, thì thấy câu cho biết tài khoản ngân hàng chỉ hỏi sau khi được duyệt. Không có ô nhập My Number hay số tài khoản.
  - [ ] L2-R08.c Khi tin có câu hỏi thêm (ví dụ `mikawa-cnc`), thì thấy "Nhà máy hỏi thêm N câu", câu trả lời đã chọn sẵn, và lời nhắc kiểm tra lại.
  - [ ] L2-R08.d Khi mở N08, thì thấy lời hứa HR trả lời trong 24 giờ; nếu quá hạn thì người lao động được gợi ý 3 việc khác.
  - [ ] L2-R08.e Khi xem N08, thì không có gói Plus, quà tặng hay phí nào.
- Phụ thuộc: L2-R07.

**[MUST] L2-R09 · Chưa tới mức Rất phù hợp**
- AC:
  - [ ] L2-R09.a Khi Tuấn Anh ở N07 của `kariya-mill`, thì có 2 lối: "Cập nhật kinh nghiệm" (sang N15) và "Vẫn ứng tuyển ngay".
  - [ ] L2-R09.b Khi chọn "Vẫn ứng tuyển ngay", thì N08 có câu cho biết hồ sơ vẫn được gửi và HR sẽ thấy nhãn "ứng tuyển khi chưa đủ tiêu chí".
  - [ ] L2-R09.c Khi gửi theo cách này, thì ở H04, H05, H06 hồ sơ có nhãn đó (xem L7-R02).
- Phụ thuộc: L2-R08.

**[MUST] L2-R10 · Sau khi gửi**
- AC:
  - [ ] L2-R10.a Khi gửi xong, thì thấy:
    - đã gửi cho [tên công ty];
    - trạng thái đang chờ, cam kết 24 giờ;
    - giờ HR phải trả lời trước;
    - kết quả sẽ báo trong app và qua Zalo;
    - lối xem trạng thái (N11).
  - [ ] L2-R10.b Khi quay lại N06, N07 của tin đã gửi, thì thấy "Đã ứng tuyển", và nút chính đổi thành xem trạng thái.
  - [ ] L2-R10.c Khi HR đã mời phỏng vấn, thì nút chính ở N07 đổi thành xem lời mời phỏng vấn.
  - [ ] L2-R10.d Khi hạn 24 giờ đã qua mà HR chưa trả lời (tăng tốc thời gian trong bảng Demo), thì N07 có lối xem 3 việc khác.
- Phụ thuộc: L2-R08. Liên quan L3-R01, L3-R02.

### 5.3 Giai đoạn 3: hỏi thêm trước khi quyết định

**[SHOULD] L2-R11 · Người Việt ở đây và hỏi senpai ẩn danh**
- AC:
  - [ ] L2-R11.a Khi tin có người Việt đang làm, thì N07 thấy số người Việt, một câu trích từ senpai, và lối "Hỏi Senpai · ẩn danh".
  - [ ] L2-R11.b Khi tin chưa có người Việt nào, thì thấy câu "Chưa có người Việt nào làm ở đây. Bạn có thể là người đầu tiên."
  - [ ] L2-R11.c Khi mở N10, thì thấy:
    - senpai: số năm làm ở nhà máy, và "Đã xác minh chấm công";
    - mình hiện ra với senpai là "Thợ ẩn danh";
    - chọn được tối đa 3 câu gợi ý, hoặc tự viết câu hỏi.
  - [ ] L2-R11.d Khi gửi câu hỏi, thì thấy câu trả lời của senpai (giả lập), và câu cho biết tên chỉ hiện với senpai sau khi bạn nhận việc.
  - [ ] L2-R11.e Khi đã chọn 3 câu, thì không chọn thêm được câu thứ 4.
- Phụ thuộc: L2-R04.
- Ghi chú cho người code: `components/worker/SenpaiSheet.tsx`, `senpaiFor`, `senpaiQuestions`, `answerFor`, `askerLabel`, `isRevealed` (`lib/senpai.ts`), `PEERS` (`lib/data.ts`).

**[SHOULD] L2-R12 · Hỏi trợ lý AI có dẫn nguồn (N09)**
- AC:
  - [ ] L2-R12.a Khi là khách mở `/worker/ask`, thì hỏi được, không bị bắt đăng nhập.
  - [ ] L2-R12.b Khi bấm câu hỏi gợi ý "Việc nào lương thực nhận trên ¥200k?", thì câu trả lời có số [1], [2], và mỗi số mở đúng tin ở N07.
  - [ ] L2-R12.c Khi trả lời có số tiền, thì số tiền đó có chữ "ước tính".
  - [ ] L2-R12.d Khi ở N09, thì luôn có câu nói trợ lý trả lời từ dữ liệu việc làm trong app và người lao động luôn là người quyết định.
  - [ ] L2-R12.e Khi trả lời xong, thì có câu hỏi tiếp theo gợi ý để bấm.
- Phụ thuộc: không có.
- Ghi chú cho người code: `answer`, `suggestedQuestions` (`lib/ask.ts`). Trợ lý giả lập theo từ khoá, không gọi AI thật.

### 5.4 Giai đoạn 4: nhãn từ gói HR (phụ thuộc L8)

**[SHOULD] L2-R13 · Nhãn Tài trợ và thứ tự trong cùng mức**
- AC:
  - [ ] L2-R13.a Khi bật Tài trợ cho `kariya-mill` (xem L8-R05, L8-R09), thì ở N06 của Tuấn Anh:
    - `kariya-mill` vẫn đứng sau mọi tin Rất phù hợp;
    - `kariya-mill` đứng đầu các tin cùng mức với nó;
    - có nhãn Tài trợ.
  - [ ] L2-R13.b Khi xem nhãn Tài trợ, thì nhãn có ở cả 3 ngôn ngữ, ở N06 và N07.
  - [ ] L2-R13.c Khi người có visa không làm được tin đó xem N06, thì không thấy tin Tài trợ đó.
  - [ ] L2-R13.d Khi là khách, thì tin Tài trợ có nhãn, thứ tự giữ nguyên (đang chờ L2-Q1).
- Phụ thuộc: L8-R05.

**[SHOULD] L2-R14 · Nhãn Tuyển gấp**
- AC:
  - [ ] L2-R14.a Khi HR bật Tuyển gấp cho một tin (L8-R07), thì tin đó có nhãn Tuyển gấp ở N06 và N07, ở cả 3 ngôn ngữ.
  - [ ] L2-R14.b Khi một tin có nhãn Tuyển gấp, thì thứ tự theo mức phù hợp không đổi.
- Phụ thuộc: L8-R07.

**[COULD] L2-R15 · Lưu việc để xem sau:** lưu và bỏ lưu một tin từ N06 (prototype đang có).

**[WON'T] L2-R16 · Không làm lần này:** nhắn tin trực tiếp với HR, gửi một hồ sơ cho nhiều việc cùng lúc, bản đồ việc làm.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4).

### N06 · Danh sách việc
- **Route:** `/worker/jobs` (tìm: `/worker/jobs?q=<từ khoá>`) · **Tình trạng:** Có sẵn, sửa nhẹ (thêm khối N04, nhãn Tài trợ, Tuyển gấp) · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Shift + D, rồi reset dữ liệu demo. Mở `/worker/jobs` để kiểm khách.
  2. Nạp hồ sơ mẫu Tuấn Anh, mở lại `/worker/jobs` để kiểm người đã có hồ sơ.
  3. Gõ "CNC" vào ô tìm. Gõ "xyz" để thấy trạng thái không có kết quả.
  4. Sửa visa ở N05 thành Kỹ sư, mở lại để thấy trạng thái không có việc hợp visa.
  5. Kiểm ở bề ngang 375 px và ở máy tính.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N06.1 | Khách: lời mời đăng nhập (Zalo, 3 câu hỏi, miễn phí) | MUST | Chữ cố định | L2-R01.b, LC-02 |
| N06.2 | Có hồ sơ: lời chào và "AI tóm tắt về bạn" (thành phố, tay nghề, tiếng Nhật, ký túc xá), kèm lối sửa hồ sơ | MUST | `Profile` | L1-R07 |
| N06.3 | Ô tìm theo nghề, công ty, thành phố | MUST | `?q=` | L2-R03.a |
| N06.4 | Lọc nhanh, ít nhất "Rất phù hợp" | SHOULD | `app/worker/jobs/layout.tsx` | L2-R03.c |
| N06.5 | Mỗi tin: tên việc, công ty, thành phố, lương thực nhận/tháng "ước tính", ký túc xá, thử việc, ngày bắt đầu "dự kiến", xác minh, mức phù hợp bằng chữ, "Đã ứng tuyển" | MUST | `components/worker/JobRow.tsx`, `Job`, `takeHome`, `fitOf` | L2-R02.c, LC-04, LC-10 |
| N06.6 | Có hồ sơ: chỉ tin đúng visa, xếp theo mức phù hợp | MUST | `gate.pass`, `total` | LC-01, L2-R02.a |
| N06.7 | Các nhóm: việc phù hợp nhất; gần chỗ ở; có người Việt đang làm; nhà máy mới; việc khác trong ngành | SHOULD | `app/worker/jobs/layout.tsx`, `PEERS` | — |
| N06.8 | Khối Bản đồ cơ hội (N04) ở đầu, khi có hồ sơ | SHOULD | — | L1-R09 |
| N06.9 | Lối sang trợ lý AI (N09) và câu hỏi mẫu | SHOULD | `app/worker/jobs/page.tsx` | L2-R12 |
| N06.10 | Không có kết quả: câu báo và lối xoá bộ lọc | MUST | Chữ cố định | L2-R03.b |
| N06.11 | Visa không làm được việc nào: câu báo và lối kiểm tra hồ sơ | MUST | Chữ cố định | L2-R02.b |
| N06.12 | Câu "Lương và mốc thời gian là ước tính. Bạn luôn là người quyết định ứng tuyển." | MUST | Chữ cố định | LC-04, L2-R02.d |
| N06.13 | Nhãn Tài trợ trên tin được đẩy | SHOULD | Trạng thái đẩy tin (mới, L8) | LC-03, L2-R13 |
| N06.14 | Nhãn Tuyển gấp trên tin bật Tuyển gấp | SHOULD | Trạng thái đẩy tin (mới, L8) | L2-R14 |
| N06.15 | Không có lời mời mua Plus, không có câu kiểu "ứng tuyển được tặng quà" | MUST | — | LC-02, LC-09 |
| N06.16 | Lưu và bỏ lưu tin | COULD | `JobRow.tsx` | L2-R15 |

**Trạng thái phải có:**
- khách;
- có hồ sơ;
- đang tìm hoặc lọc;
- không có kết quả;
- visa không làm được việc nào;
- có tin đã ứng tuyển;
- có tin Tài trợ hoặc Tuyển gấp.

### N07 · Chi tiết việc
- **Route:** `/worker/jobs/[id]` · **Tình trạng:** Có sẵn, sửa nhẹ (thêm nhãn Tài trợ, Tuyển gấp) · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Khách: reset, mở `/worker/jobs/mikawa-cnc`.
  2. Rất phù hợp: nạp hồ sơ mẫu Tuấn Anh, mở `/worker/jobs/mikawa-cnc` (link "5a").
  3. Chưa tới Rất phù hợp: mở `/worker/jobs/kariya-mill` (link "5b").
  4. Sai visa: sửa visa ở N05 thành Kỹ sư, rồi mở `/worker/jobs/mikawa-cnc`.
  5. Không tìm thấy: mở `/worker/jobs/khong-co`.
  6. Đã gửi và được mời: gửi hồ sơ, rồi chọn quyết định HR "approved" trong bảng Demo.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N07.1 | Tên việc theo ngôn ngữ đang chọn, tên công ty (kèm tên tiếng Nhật), ảnh nhà xưởng ghi "minh hoạ" | MUST | `Job.title`, `titleEn`, `titleJa`, `company`, `companyJa` | LC-12 |
| N07.2 | Nhãn: Nhà máy mới, KINTRA đã xác minh hoặc Đang xác minh, cần N người, Đang tuyển | MUST | `Job.isNewPlant`, `verified`, `headcount` | L2-R04.d |
| N07.3 | Thông tin chính: thực nhận/tháng "ước tính"; địa điểm và khoảng cách (km); ngày bắt đầu sớm nhất "dự kiến" kèm lối xem lộ trình; ghi chú chỗ ở | MUST | `takeHome`, `Job.city`, `earliestStart` | L2-R04.a, LC-04 |
| N07.4 | Mức phù hợp bằng chữ và AI đánh giá từng tiêu chí: Visa (Đạt hoặc Không đạt), 4 tiêu chí (Đạt, Tạm được hoặc Còn thiếu) kèm lý do | MUST | `scoreMatch`, `matchChips`, `matchGuidance` (`components/worker/Blocks.tsx`) | L2-R05.a, LC-10 |
| N07.5 | Khách: câu hỏi "Việc này có hợp với bạn không?" và lối đăng nhập để AI chấm; không có mức phù hợp | MUST | Chữ cố định | L2-R01.c |
| N07.6 | Lương và khấu trừ: tổng trước khấu trừ, thuế, bảo hiểm, ký túc xá, thực nhận, quy đổi VND "tỷ giá tham khảo", thưởng chuyên cần | MUST | `takeHome`, `vnd`, `JPY_TO_VND`, `Job.attendanceBonus` | L2-R04.b, LC-04 |
| N07.7 | Công việc: hợp đồng (thử việc, gia hạn, KINTRA xếp việc tiếp trong 24 giờ nếu không gia hạn), ca làm, tăng ca, ký túc xá, kỹ năng, chứng chỉ, tiếng Nhật tối thiểu | MUST | `Job.contractMonths`, `renewable`, `shift`, `otHours`, `dorm`, `required`, `nice`, `certs`, `jlptMin` | L2-R04.c |
| N07.8 | Tư cách lưu trú yêu cầu | MUST | `visaGate`, `VISAS` | LC-01, L2-R04.c |
| N07.9 | Lộ trình pháp lý: các bước, ngày "dự kiến", lý do; câu "trong lúc chờ vẫn làm chỗ cũ, ứng lương vẫn dùng được" | MUST | `legalPath`, `earliestStart` | L2-R06 |
| N07.10 | Ảnh ký túc xá và tiện ích, ghi "ảnh minh hoạ" | SHOULD | `lib/showcase.ts` | LC-12 |
| N07.11 | Người Việt ở đây: số người, câu trích senpai, lối "Hỏi Senpai · ẩn danh"; hoặc câu "bạn có thể là người đầu tiên" | SHOULD | `PEERS`, `components/worker/Bento.tsx` | L2-R11.a, L2-R11.b |
| N07.12 | Lộ trình tay nghề: còn mấy bước để Rất phù hợp, lối sang N15 (khi chưa Rất phù hợp) | SHOULD | `suggestImprovements` | L2-R05.b |
| N07.13 | Việc tương tự, công ty tương tự | SHOULD | `JOBS` | — |
| N07.14 | Nút chính đúng trạng thái: khách "Đăng nhập để ứng tuyển · miễn phí"; đủ điều kiện "Ứng tuyển · HR trả lời trong 24h"; chưa Rất phù hợp "Cập nhật kinh nghiệm" và "Vẫn ứng tuyển ngay"; sai visa "Không ứng tuyển được với visa hiện tại" (khoá); đã gửi "Đã ứng tuyển · xem trạng thái"; được mời "Xem lời mời phỏng vấn" | MUST | `useApp` | L2-R01.d, L2-R05.c, L2-R09.a, L2-R10.b, L2-R10.c |
| N07.15 | Sai visa: câu visa không cho phép việc này, kèm lý do | MUST | `gate.reason` | LC-01, L2-R05.c |
| N07.16 | Không tìm thấy việc: câu báo và lối về danh sách | MUST | Chữ cố định | L2-R04.e |
| N07.17 | Vừa sửa hồ sơ: "AI chấm lại: mức cũ → mức mới" | SHOULD | `fitLabel` | L2-R05.d |
| N07.18 | Quá hạn 24 giờ: lối xem 3 việc khác | MUST | `isExpired` | LC-07, L2-R10.d |
| N07.19 | Nhãn Tài trợ, Tuyển gấp (khi có) | SHOULD | Trạng thái đẩy tin (mới, L8) | LC-03, L2-R13, L2-R14 |
| N07.20 | Không có lời mời mua Plus, không có câu "ứng tuyển được tặng quà" | MUST | — | LC-02, LC-09 |

**Trạng thái phải có:**
- khách;
- Rất phù hợp;
- chưa tới Rất phù hợp;
- sai visa;
- không tìm thấy;
- đã gửi, đang chờ;
- được mời phỏng vấn;
- quá hạn 24 giờ;
- vừa chấm lại;
- có hoặc không có người Việt.

### N08 · Gửi hồ sơ (bảng xác nhận trong N07)
- **Vị trí:** mở từ nút Ứng tuyển ở N07 · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Đủ điều kiện: nạp hồ sơ mẫu Tuấn Anh, mở `/worker/jobs/mikawa-cnc`, bấm Ứng tuyển (tin này có câu hỏi thêm).
  2. Chưa có thẻ: reset, làm N02 bằng nhập tay (không quét), rồi bấm Ứng tuyển ở `mikawa-cnc`.
  3. Chưa tới Rất phù hợp: mở `/worker/jobs/kariya-mill`, bấm "Vẫn ứng tuyển ngay".
  4. Sau khi gửi: bấm Gửi hồ sơ ở bước 1.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N08.1 | Câu hỏi xác nhận gửi hồ sơ cho nhà máy, có tên nhà máy | MUST | `Job.company` | — |
| N08.2 | Xác minh theo tầng: xem việc không cần giấy tờ, ứng tuyển cần thẻ cư trú, kèm lý do | MUST | Chữ cố định | L2-R07.a |
| N08.3 | Chưa có thẻ: lối "Chụp thẻ cư trú để tiếp tục", chưa gửi được | MUST | Trạng thái quét thẻ | L2-R07.b |
| N08.4 | HR sẽ thấy: thẻ cư trú đã kiểm (tư cách lưu trú, không có số thẻ); kỹ năng, chứng chỉ, tiếng Nhật kèm mức phù hợp và lý do; ngày bắt đầu và khu vực | MUST | `Profile`, `scoreMatch` | L2-R08.a, LC-05 |
| N08.5 | Câu cho biết tài khoản ngân hàng chỉ hỏi sau khi được duyệt | MUST | Chữ cố định | L2-R08.b, LC-05 |
| N08.6 | Câu hỏi thêm của nhà máy: số câu, câu trả lời chọn sẵn, lời nhắc kiểm tra | MUST (khi tin có câu hỏi) | `Job.questions` | L2-R08.c |
| N08.7 | Chưa Rất phù hợp: câu "hồ sơ vẫn được gửi, HR sẽ thấy nhãn 'ứng tuyển khi chưa đủ tiêu chí'" | MUST | `fitOf` | L2-R09.b |
| N08.8 | Lời hứa 24 giờ, quá hạn thì gợi ý 3 việc khác | MUST | Giờ hạn trong bảng Demo | LC-07, L2-R08.d |
| N08.9 | Sau khi gửi: đã gửi cho công ty, đang chờ (cam kết 24 giờ), giờ HR phải trả lời trước, báo qua app và Zalo, lối sang N11 | MUST | `deadlineOf`, `fmtLeft` | L2-R10.a |
| N08.10 | Không có Plus, quà tặng hay phí | MUST | — | LC-02, LC-09, L2-R08.e |

**Trạng thái phải có:**
- đủ điều kiện;
- chưa có thẻ;
- đang quét thẻ ngay trong bước gửi;
- có câu hỏi thêm;
- chưa tới Rất phù hợp;
- đã gửi.

### N09 · Hỏi trợ lý AI
- **Route:** `/worker/ask` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:**
  1. Reset, mở `/worker/ask` để kiểm khách.
  2. Bấm câu gợi ý "Việc nào lương thực nhận trên ¥200k?", rồi bấm số [1] trong câu trả lời.
  3. Nạp hồ sơ mẫu Tuấn Anh, hỏi lại để kiểm người đã có hồ sơ.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N09.1 | Tên màn và câu "trả lời từ việc làm trong app" | MUST | Chữ cố định | — |
| N09.2 | Cách trợ lý làm: đọc câu hỏi (Việt, Anh, Nhật), tìm trong việc đang tuyển, trả lời kèm số [1], [2] | MUST | Chữ cố định | L2-R12.b |
| N09.3 | Câu hỏi gợi ý để bấm | MUST | `suggestedQuestions` | L2-R12.b |
| N09.4 | Ô nhập câu hỏi và nút gửi | MUST | — | — |
| N09.5 | Hỏi bằng giọng nói, có trạng thái đang nghe | SHOULD | — | — |
| N09.6 | Câu trả lời có số dẫn nguồn, mỗi số mở đúng tin ở N07 | MUST | `answer().cites` | L2-R12.b |
| N09.7 | Số tiền trong câu trả lời có chữ "ước tính" | MUST | `answer().a` | LC-04, L2-R12.c |
| N09.8 | Câu hỏi tiếp theo gợi ý | SHOULD | `answer().follow` | L2-R12.e |
| N09.9 | Câu "trợ lý trả lời từ dữ liệu trong app, bạn luôn là người quyết định" | MUST | Chữ cố định | L2-R12.d |

**Trạng thái phải có:**
- chưa hỏi;
- đang nghe;
- đang trả lời;
- đã trả lời;
- khách;
- có hồ sơ.

### N10 · Hỏi senpai (bảng trong N07)
- **Vị trí:** mở từ khối "Người Việt ở đây" ở N07 · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** nạp hồ sơ mẫu Tuấn Anh, mở `/worker/jobs/mikawa-cnc`, bấm "Hỏi Senpai · ẩn danh". Tìm thêm một tin chưa có người Việt để kiểm trạng thái "người đầu tiên".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N10.1 | Senpai: tên rút gọn, số năm làm ở nhà máy, "Đã xác minh chấm công" | MUST | `senpaiFor`, `PEERS` | L2-R11.c |
| N10.2 | Mình hiện ra với senpai là "Thợ ẩn danh" | MUST | `askerLabel` | L2-R11.c |
| N10.3 | Đếm số câu đã chọn (n/3) và danh sách câu gợi ý | MUST | `senpaiQuestions` | L2-R11.c, L2-R11.e |
| N10.4 | Ô tự viết câu hỏi, có ví dụ | MUST | — | L2-R11.c |
| N10.5 | Câu trả lời của senpai (giả lập) | MUST | `answerFor` | L2-R11.d |
| N10.6 | Câu cho biết tên chỉ hiện với senpai sau khi bạn nhận việc | MUST | `isRevealed` | L2-R11.d |

**Trạng thái phải có:**
- chưa chọn câu;
- đã chọn 1–3 câu;
- đã đủ 3 câu;
- đã gửi, có trả lời.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Không gọi AI thật. Trợ lý trả lời theo từ khoá; câu trả lời của senpai là dữ liệu mẫu.
- Không tính lại lương ở màn; dùng `takeHome`.
- Nhãn Tài trợ và Tuyển gấp đọc từ trạng thái đẩy tin do L8 tạo ra. Luồng này không tự tạo trạng thái đó.
- Chữ mới thêm vào `lib/i18n.ts`, đủ Việt, Anh, Nhật.

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/data.ts` | Code | `Job`, `JOBS`, `KEY_JOB_ID`, `PEERS`, `CITIES`, `VISAS`, `JPY_TO_VND` |
| `lib/scoring.ts` | Code | `scoreMatch`, `visaGate`, `fitOf`, `fitLabel`, `matchChips`, `matchGuidance`, `suggestImprovements` |
| `lib/pay.ts` | Code | `takeHome`, `yen`, `vnd` |
| `lib/start.ts` | Code | `earliestStart`, `legalPath`, `fmtDate` |
| `lib/store.ts` | Code | `useApp`, `deadlineOf`, `isExpired`, `fmtLeft`, `simNow` |
| `lib/senpai.ts`, `lib/ask.ts`, `lib/showcase.ts` | Code | Senpai, trợ lý, ảnh minh hoạ |
| `app/worker/jobs/layout.tsx`, `components/worker/JobRow.tsx`, `Blocks.tsx`, `Bento.tsx`, `SenpaiSheet.tsx` | Code | Danh sách, chi tiết, khối phụ |
| L1 | Luồng | Hồ sơ, đăng nhập rồi quay về đúng tin |
| L3 | Luồng | Trạng thái hồ sơ sau khi gửi |
| L4 | Luồng | N15 từ "Cập nhật kinh nghiệm" và "Lộ trình tay nghề" |
| L7 | Luồng | HR thấy nhãn "ứng tuyển khi chưa đủ tiêu chí" |
| L8 | Luồng | Trạng thái Tài trợ, Tuyển gấp |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Không thu phí người lao động** khi xem, AI chấm, gửi hồ sơ (LC-02). Theo Luật An định việc làm Nhật (職業安定法), mới tra nhanh (00-chung Q4).
- [x] **Không lôi kéo bằng tiền hay quà** trên tin tuyển và trong bước gửi hồ sơ (LC-09). Lý do: quy định từ 1/4/2025 cấm đưa tiền hoặc quà để lôi kéo người tìm việc.
- [x] **HR thấy tư cách lưu trú và trạng thái "đã kiểm", không thấy số thẻ.** Không hỏi tài khoản ngân hàng trước khi được duyệt (LC-05).
- [x] **Tin Tài trợ luôn có nhãn**, để người lao động biết tin nào có trả tiền (LC-03). Chữ nhãn tiếng Nhật, tiếng Anh chưa chốt (00-chung Q6). Có cần nhãn theo luật Nhật không: chưa kiểm (00-chung Q4).
- [x] **Câu hỏi ẩn danh cho senpai:** tên người hỏi chỉ lộ khi họ đã nhận việc.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L2-Q1 | Với khách chưa có hồ sơ, tin Tài trợ có được đưa lên đầu không | PO team 7 | Chưa có | Mở |
| L2-Q2 | Chữ nhãn "Tài trợ" bằng tiếng Nhật, tiếng Anh (cùng 00-chung Q6) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| Lương thực nhận ước tính lệch nhiều so với phiếu lương thật | Trung bình | Cao | Luôn ghi "ước tính", hiện từng khoản trừ, có tỷ giá tham khảo |
| Người lao động gửi hồ sơ khi chưa đủ tiêu chí rồi bị từ chối hàng loạt | Trung bình | Trung bình | Lối "Cập nhật kinh nghiệm" đặt trước; HR thấy nhãn; lý do từ chối nhẹ nhàng (LC-11) |
| Tin Tài trợ làm người lao động mất lòng tin vào thứ tự AI | Thấp | Cao | Chỉ đẩy trong cùng mức, luôn có nhãn (LC-03) |
| Câu trả lời của trợ lý sai với tin thật | Thấp | Trung bình | Luôn có số dẫn nguồn để mở đúng tin |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L1](L1-vao-app-dung-ho-so.md), [L3](L3-theo-doi-nhan-viec-ung-luong.md), [L4](L4-nang-ho-so-hoc-plus.md), [L8](L8-hr-goi-day-tin.md).
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`.
- `Team 7 - Milestone 2 - Progress Report.md`: luồng ghép việc, ngưỡng 85%, 24 giờ.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Hiện điểm % cho người lao động | Con số dễ bị hiểu là "điểm đậu"; chữ kèm lý do dễ hành động hơn (LC-10) | Khi người dùng thử đòi xem số |
| Tin Tài trợ luôn đứng đầu cả danh sách | Mất lời hứa AI chấm công bằng (00-chung §8.2) | — |
| Cấm gửi hồ sơ khi chưa tới Rất phù hợp | Người lao động mất quyền tự quyết; HR vẫn lọc được nhờ nhãn | Khi HR phàn nàn có quá nhiều hồ sơ kém hợp |
| Hiện Plus trong bước gửi hồ sơ | Dễ bị hiểu là trả tiền để được ưu tiên (LC-02) | — |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L2 · Tìm việc và ứng tuyển"
prd_version: "0.1"
status: "Bản nháp"
screens: [N06, N07, N08, N09, N10]

execution_order:
  - giai_doan_1: [L2-R01, L2-R02, L2-R03, L2-R04, L2-R05, L2-R06]
  - giai_doan_2: [L2-R07, L2-R08, L2-R09, L2-R10]
  - giai_doan_3_nen_co: [L2-R11, L2-R12]
  - giai_doan_4_nen_co_sau_L8: [L2-R13, L2-R14]
  - co_the: [L2-R15]

hard_constraints:
  - "Người đã có hồ sơ không thấy tin sai visa; mở bằng link thì không gửi được (LC-01)"
  - "Không có Plus, quà, phí trong N06, N07, N08 (LC-02, LC-09)"
  - "Tin Tài trợ chỉ lên đầu trong cùng mức, luôn có nhãn, không hiện cho người sai visa (LC-03)"
  - "Lương có chữ 'ước tính', ngày có chữ 'dự kiến' (LC-04)"
  - "HR không thấy số thẻ cư trú; không hỏi tài khoản trước khi được duyệt (LC-05)"
  - "Không hiện điểm % cho người lao động (LC-10)"

undecided_do_not_infer:
  - "Thứ tự tin Tài trợ khi người xem là khách (L2-Q1)"
  - "Chữ nhãn Tài trợ bằng tiếng Nhật, tiếng Anh (L2-Q2)"

ask_before_proceeding:
  - "Đổi cách xếp danh sách hoặc ngưỡng mức phù hợp"
  - "Thêm trường mới vào Job ngoài trạng thái đẩy tin của L8"

definition_of_done:
  - "Mọi dòng MUST ở §6 của N06, N07, N08 đạt, chấm theo 00-chung §5.4"
  - "N09, N10 đã có thì mọi dòng MUST của chúng đạt"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Không vi phạm LC-01, LC-02, LC-03, LC-04, LC-05, LC-07, LC-08, LC-09, LC-10, LC-12"
```
