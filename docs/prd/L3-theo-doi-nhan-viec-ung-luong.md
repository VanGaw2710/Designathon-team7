# PRD L3 · Theo dõi kết quả, nhận việc, ứng lương

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** sau khi gửi hồ sơ, người lao động luôn biết hồ sơ đang ở đâu và còn bao lâu. Được mời thì biết phải làm gì. Đã nhận việc thì học an toàn trước ngày 1, và ứng được phần lương đã làm trong lúc chờ kỳ lương đầu.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn người lao động và một màn HR của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Milestone 2 hứa HR trả lời trong 24 giờ, quá hạn thì có 3 việc khác. Milestone 1 cho thấy 3 nỗi lo:
- đổi việc mất khoảng 2 tháng không lương (PH0);
- người mới hay nghỉ ngay tuần đầu vì không học an toàn, không đọc được biển báo (PH4);
- ứng lương phải là ứng phần đã làm, không phải cho vay (PH5).

Sơ đồ team chưa vẽ đoạn sau khi được nhận. Luồng này lấp đoạn đó.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng hoặc sửa N11–N14 và dựng mới H09 |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm N11–N14, H09 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết N11, N12, N13, N14, H09 phải có thông tin gì, AC nào phải đạt, và dựng từng trạng thái bằng bảng Demo ra sao.

**Phần chưa quyết:**
- Prototype gộp bước "đạt phỏng vấn" vào nút Nhận việc. Có cần trạng thái kết quả phỏng vấn riêng không (L3-Q1).
- Kênh Zalo OA đã có tài liệu yêu cầu riêng (BRD "KINTRA · Cửa vào Zalo OA" v1.0, chưa có trong repo). Khi tài liệu đó và PRD này lệch nhau thì theo bên nào (L3-Q2).
- Đối tác ứng lương thật và phí thật. Prototype đang dùng phí cố định ¥330 mỗi lần (L3-Q3).
- HR quên xác nhận ca thì ca đó xử lý ra sao (L3-Q4).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-02: miễn phí cho người lao động
- LC-04: số dự đoán phải ghi rõ
- LC-05: giấy tờ riêng tư
- LC-06: ứng lương
- LC-07: 24 giờ
- LC-08: ngôn ngữ (N12 có ngoại lệ, xem N12)
- LC-11: lý do từ chối
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

N11 nhóm hồ sơ đã gửi theo 3 nhóm: lời mời phỏng vấn, đang chờ HR trả lời, kết quả khác.
- **Đang chờ:** có đếm ngược 24 giờ. Quá hạn thì hồ sơ tự đóng và hiện 3 việc khác.
- **Bị từ chối:** thấy lý do có sẵn, lời lẽ nhẹ nhàng, kèm việc khác và gợi ý nâng tay nghề.
- **Được mời:** thấy lịch, hình thức (tại nhà máy hoặc gọi video Zalo), thêm vào lịch được. Bấm **Nhận việc** thì tên mới lộ ra với senpai, học an toàn mở ra, và Ví ứng lương mở ra.

Mỗi lần trạng thái đổi đều có tin báo qua Zalo OA. Học an toàn mất 8 phút: biển báo Kanji và 3 câu kiểm tra (Điều 59). Ví chỉ ứng trên ca đã được nhà máy xác nhận, tối đa 50%, phí cố định, không lãi.

Phần mới so với prototype:
- màn HR **Xác nhận ca** (nên có), là nguồn số ca cho Ví;
- lối vào Ví từ Hồ sơ của tôi (xem L1).

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Hiện người lao động gửi hồ sơ qua môi giới rồi chờ, không biết nhà máy đã xem chưa. Được nhận rồi thì vào xưởng mà chưa hiểu biển báo tiếng Nhật. Từ lúc nghỉ chỗ cũ tới lúc nhận kỳ lương đầu ở chỗ mới mất khoảng 2 tháng, nên nhiều người phải quẹt thẻ hoặc vay bạn.

### 1.2 Vấn đề
> **Người lao động đã gửi hồ sơ muốn biết kết quả và chuẩn bị đi làm, nhưng không biết hồ sơ đang ở đâu, không được dạy an toàn bằng tiếng Việt, và không có tiền trong 2 tháng đầu. Vì vậy họ hỏi dồn môi giới, nghỉ ngay tuần đầu, hoặc đi vay.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Nhà máy không có cam kết thời gian trả lời | Milestone 2 (lời hứa 24 giờ) | Trung bình |
| 2 | Đào tạo an toàn chỉ có tiếng Nhật, người mới không đọc được biển báo | Milestone 1, PH4 | Cao |
| 3 | Kỳ lương đầu ở chỗ mới đến muộn khoảng 2 tháng | Milestone 1, PH0 | Cao |
| 4 | Ứng lương làm sai thì thành cho vay, vướng luật cho vay | Milestone 1, PH5 | Cao |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA và nhà máy:**
  - hồ sơ nào cũng có kết quả trong 24 giờ;
  - người mới đã học an toàn trước ngày 1 (nhà máy thấy trạng thái này);
  - người mới không nghỉ vì hết tiền.
- **Cho người lao động:**
  - biết hồ sơ ở đâu, còn bao lâu;
  - bị từ chối thì biết lý do và có việc khác;
  - được mời thì biết phải làm gì;
  - có tiền của ca đã làm mà không phải vay.

### 2.2 Ngoài phạm vi
- HR ra quyết định (L7). Luồng này chỉ hiển thị kết quả.
- Chuyển tiền thật, nối với ngân hàng hay đối tác thật.
- Chấm công thật: máy chấm công, GPS.
- Ký hợp đồng lao động điện tử.
- Bảng lương đầy đủ và soi phiếu lương. Soi phiếu lương thuộc gói Plus (L4).

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | Người lao động đã gửi hồ sơ, người mẫu Tuấn Anh |
| Người dùng phụ | HR nhà máy, ở màn Xác nhận ca (H09) |
| Họ đang làm gì thay thế | Nhắn hỏi môi giới; nhờ người quen dịch biển báo; quẹt thẻ tín dụng, vay bạn |
| Mức đau | Cao |

---

## 4. Hành trình

### 4.1 Hiện tại (ngoài app)
Gửi hồ sơ → không biết nhà máy đã xem chưa → được gọi phỏng vấn qua điện thoại → vào xưởng, không đọc được biển báo → **2 tháng chưa có lương** → vay.

### 4.2 Mong muốn
1. Gửi hồ sơ xong (L2) thì vào N11, thấy đếm ngược 24 giờ.
2. Mỗi lần trạng thái đổi, Zalo OA (N12) gửi tin báo.
3. Kết quả là một trong 3 trường hợp:
   - **Quá hạn:** hồ sơ tự đóng, kèm 3 việc khác.
   - **Bị từ chối:** thấy lý do, kèm việc khác và gợi ý nâng tay nghề (N15).
   - **Được mời:** thấy lịch phỏng vấn và thêm vào lịch, rồi bấm Nhận việc.
4. Sau khi bấm Nhận việc:
   - N13 học an toàn, kết quả gửi cho nhà máy;
   - HR xác nhận ca ở H09;
   - N14 ứng lương trên các ca đã xác nhận.

### 4.3 Lối vào
- **N11:**
  - sau khi gửi hồ sơ;
  - menu Tài khoản → Quản lý hồ sơ;
  - lời chào ở N01 khi người cũ quay lại;
  - link "7" trong bảng Demo.
- **N13:** thẻ "được mời" ở N11; link "8" trong bảng Demo.
- **N14:** Hồ sơ của tôi (N05, mới); gõ thẳng `/worker/wallet`.
- **N12:** `/zalo-oa`; link trong bảng Demo.
- **H09:** menu HR (mới).

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: theo dõi kết quả

**[MUST] L3-R01 · Danh sách hồ sơ đã gửi (N11)**
- AC:
  - [ ] L3-R01.a Khi mở N11, thì có một dòng tóm tắt theo tình hình: có N lời mời phỏng vấn; hoặc N hồ sơ đang chờ; hoặc đã có kết quả; hoặc chưa gửi hồ sơ nào.
  - [ ] L3-R01.b Khi có hồ sơ, thì hồ sơ chia 3 nhóm theo thứ tự: lời mời phỏng vấn, đang chờ HR trả lời, kết quả khác.
  - [ ] L3-R01.c Khi xem một hồ sơ, thì có tên việc, công ty, trạng thái bằng chữ, và tiến trình (đã gửi → HR đang xem → kết quả).
  - [ ] L3-R01.d Khi chưa gửi hồ sơ nào, thì thấy câu mời ứng tuyển (HR trả lời trong 24 giờ) và lối sang N06.
- Phụ thuộc: L2-R10.
- Ghi chú cho người code: trạng thái hiển thị lấy từ `displayStatus` (`lib/store.ts`). Có 5 trạng thái: `sent`, `viewed`, `approved`, `rejected`, `expired`.

**[MUST] L3-R02 · Đếm ngược 24 giờ và quá hạn**
- AC:
  - [ ] L3-R02.a Khi hồ sơ đang chờ, thì thấy HR phải trả lời trước mấy giờ, và đếm ngược thời gian còn lại (giờ, phút, giây).
  - [ ] L3-R02.b Khi còn ít thời gian, thì thấy cảnh báo sắp tới hạn.
  - [ ] L3-R02.c Khi tăng tốc thời gian trong bảng Demo cho qua hạn, thì:
    - hồ sơ chuyển sang Hết hạn;
    - có lối xem 3 việc gợi ý thay thế;
    - mỗi việc có lương thực nhận "/tháng ước tính".
  - [ ] L3-R02.d Khi xem 3 việc gợi ý thay thế, thì cả 3 đều đúng visa, và không có việc vừa hết hạn.
- Phụ thuộc: L3-R01.
- Ghi chú cho người code: `deadlineOf`, `isExpired`, `fmtLeft`, `simNow`. Hạn lấy từ "HR phải quyết định trong" trong bảng Demo.

**[MUST] L3-R03 · Bị từ chối**
- AC:
  - [ ] L3-R03.a Khi HR từ chối (chọn "rejected" trong bảng Demo, hoặc từ chối ở H06), thì thấy mục "Lý do từ nhà máy" với đúng lý do HR đã chọn trong danh sách có sẵn.
  - [ ] L3-R03.b Khi HR không ghi lý do riêng, thì câu mặc định nhẹ nhàng: "Nhà máy chưa chọn hồ sơ lần này."
  - [ ] L3-R03.c Khi bị từ chối, thì thấy thêm việc khác hợp với bạn, và gợi ý nâng tay nghề cho lần sau kèm lối cập nhật hồ sơ (N15 hoặc N05).
- Phụ thuộc: L3-R01, L7-R07.

**[MUST] L3-R04 · Được mời phỏng vấn**
- AC:
  - [ ] L3-R04.a Khi HR mời (chọn "approved" trong bảng Demo, hoặc mời ở H06), thì hồ sơ nằm ở nhóm lời mời phỏng vấn, kèm câu hồ sơ đã qua vòng lọc.
  - [ ] L3-R04.b Khi xem lời mời, thì có:
    - giờ phỏng vấn;
    - hình thức;
    - với hình thức tại nhà máy: địa chỉ, lời nhắc xem cổng vào trong tin Zalo OA, lời nhắc mang thẻ cư trú;
    - với hình thức online: gọi video qua Zalo, HR gọi đúng giờ.
  - [ ] L3-R04.c Khi bấm "Thêm vào lịch", thì thấy xác nhận đã thêm vào lịch và sẽ nhắc trước 1 giờ qua Zalo OA.
  - [ ] L3-R04.d Khi xem lời mời, thì có các mốc tiếp theo:
    - kết quả báo trong app và qua Zalo OA;
    - nếu đạt thì học an toàn trước ngày 1 (8 phút, học trước được);
    - ngày bắt đầu đi làm "dự kiến" (tính từ ngày HR duyệt và thủ tục lưu trú);
    - tháng đánh giá gia hạn, và câu KINTRA xếp việc tiếp trong 24 giờ nếu không gia hạn.
- Phụ thuộc: L3-R01, L7-R06.
- Ghi chú cho người code: `INTERVIEW_SLOTS`, `fmtSlot`, `earliestStart`.

**[MUST] L3-R05 · Nhận việc**
- AC:
  - [ ] L3-R05.a Khi chưa bấm, thì nút "Nhận việc" có câu đi kèm: khi nhận việc thì tên bạn mới được mở cho senpai ở nhà máy để hỗ trợ ngày đầu.
  - [ ] L3-R05.b Khi bấm "Nhận việc", thì hồ sơ thành "Đã nhận việc". Có câu Zalo OA đã mở hồ sơ hai bên và senpai sẽ đón ngày đầu; hoặc, nếu không có senpai, Zalo OA sẽ gửi hướng dẫn ngày đầu.
  - [ ] L3-R05.c Khi đã nhận việc, thì N10 hiện tên thật của người hỏi với senpai, và N14 hết khoá.
- Phụ thuộc: L3-R04.
- Ghi chú cho người code: cờ `accepted` của hồ sơ; `isRevealed` (`lib/senpai.ts`).

### 5.2 Giai đoạn 2: báo tin và chuẩn bị đi làm (nên có)

**[SHOULD] L3-R06 · Báo tin qua Zalo OA (N12)**
- AC:
  - [ ] L3-R06.a Khi chạy kịch bản lần đầu vào OA, thì OA hỏi đúng 3 câu như N02 (visa, tay nghề, ngày bắt đầu và khu vực). Mỗi câu có trả lời nhanh, và có câu hỏi lại khi người dùng trả lời không rõ.
  - [ ] L3-R06.b Khi trả lời xong, thì OA gửi một thẻ gồm 3 tiêu chí và 3 công ty phù hợp, với lối "Xem chi tiết" mở website.
  - [ ] L3-R06.c Khi chạy kịch bản đơn đổi trạng thái, thì OA gửi tin với trạng thái mới (Đang chờ, Đang xem, Hẹn phỏng vấn, Từ chối, Hết hạn) kèm ghi chú. Tin báo trạng thái không giới hạn số lần.
  - [ ] L3-R06.d Khi chạy kịch bản việc mới, thì OA chỉ gửi việc từ mức Rất phù hợp (ngưỡng 85), tối đa 3 lần mỗi tuần.
  - [ ] L3-R06.e Khi xem OA, thì có thông tin tin cậy: tài khoản đã xác thực, miễn phí cho người lao động, nhà máy trả lời trong 24 giờ, hỗ trợ tiếng Việt 7h–22h.
  - [ ] L3-R06.f Khi xem OA, thì có câu cho biết số liệu và tên nhà máy là dữ liệu dựng.
- Phụ thuộc: L3-R01.
- Ghi chú cho người code: `lib/zalo-oa.ts` (`QUESTIONS`, `STATUS_LABEL`, `STATUS_UPDATES`, `RECOMMEND_MIN`, `RECOMMEND_WEEKLY_CAP`, `EVENTS`).

**[SHOULD] L3-R07 · Học an toàn trước ngày 1 (N13)**
- AC:
  - [ ] L3-R07.a Khi mở N13, thì có:
    - thời lượng 8 phút, tiếng Việt, bắt buộc;
    - tiến độ;
    - câu giải thích: theo Điều 59 Luật An toàn và Vệ sinh lao động Nhật, nhà máy phải đào tạo an toàn trước khi vào xưởng.
  - [ ] L3-R07.b Khi học phần 1, thì có các biển báo Kanji. Chạm vào biển nào thì thấy nghĩa biển đó, và có đếm số biển đã xem.
  - [ ] L3-R07.c Khi làm phần 2, thì có 3 câu kiểm tra, báo Đúng hoặc Chưa đúng sau mỗi câu. Phải đúng cả 3 câu mới hoàn thành.
  - [ ] L3-R07.d Khi hoàn thành, thì thấy "Hoàn thành an toàn", câu nhà máy sẽ thấy trạng thái này, lối gửi kết quả cho nhà máy, và lối về N11.
  - [ ] L3-R07.e Khi hoàn thành, thì N05 có huy hiệu An toàn: hoàn thành, và N11 ghi mốc học an toàn là đã hoàn thành.
- Phụ thuộc: L3-R04.

**[SHOULD] L3-R08 · Ví ứng lương: khoá và ví mẫu (N14)**
- AC:
  - [ ] L3-R08.a Khi mở N14, thì có giải thích ví là gì: đổi việc thường mất khoảng 2 tháng mới có lương đầu, ví cho nhận trước một phần tiền của các ca đã làm.
  - [ ] L3-R08.b Khi mở N14, thì có 3 luật:
    - chỉ tính trên ca đã được nhà máy xác nhận;
    - tối đa 50%, phần còn lại để trả thuế và bảo hiểm;
    - phí cố định mỗi lần, không lãi, không phải khoản vay.
  - [ ] L3-R08.c Khi chưa nhận việc, thì ví ở trạng thái khoá, với câu: ví mở sau khi được nhận và có ca được xác nhận; lời mời phỏng vấn chưa mở ví. Có lối sang N11, và lối xem thử bằng dữ liệu mẫu.
  - [ ] L3-R08.d Khi xem ví mẫu, thì luôn có câu ca làm, số dư, lệnh chuyển đều là mô phỏng, và có lối thoát ví mẫu.
- Phụ thuộc: L3-R05.

**[SHOULD] L3-R09 · Ví ứng lương: ứng tiền**
- AC:
  - [ ] L3-R09.a Khi đã nhận việc, thì N14 có:
    - tên công ty, kỳ lương tháng này;
    - lương đã làm, và số ca đã xác nhận;
    - 3 phần: Đã ứng, Có thể ứng, Giữ cho thuế và bảo hiểm.
  - [ ] L3-R09.b Khi xem số "Có thể ứng", thì số đó không vượt 50% lương đã làm trừ phần đã ứng.
  - [ ] L3-R09.c Khi chọn số tiền, thì:
    - chỉ chọn được số không vượt "Có thể ứng", tối thiểu ¥1.000;
    - thấy phí chuyển cố định;
    - thấy số về tài khoản, với số tài khoản bị che (Yucho ••4821).
  - [ ] L3-R09.d Khi xác nhận, thì bảng xác nhận ghi số tiền ứng, phí, số về tài khoản, và số sẽ trừ vào kỳ lương ngày 25. Có câu bản demo không chuyển tiền.
  - [ ] L3-R09.e Khi xong, thì số dư mẫu cập nhật, có câu không có tiền nào được chuyển thật, và lịch sử ứng có thêm một dòng.
  - [ ] L3-R09.f Khi ở N14, thì luôn có câu "Đây là lương bạn đã làm, không phải khoản vay" và câu không lãi suất, trừ vào kỳ lương ngày 25 sau thuế và bảo hiểm.
- Phụ thuộc: L3-R08.

**[SHOULD] L3-R10 · Ví ứng lương: đối tác tạm lỗi**
- AC:
  - [ ] L3-R10.a Khi chọn "Đối tác ứng lương: Tạm lỗi" trong bảng Demo, thì N14 có câu đối tác đang tạm lỗi, kèm lời trấn an: lương tháng vẫn trả đủ đúng ngày 25, ngày công đã ghi nhận không mất. Có lối thử kết nối lại.
  - [ ] L3-R10.b Khi đối tác lỗi, thì nút ứng bị khoá với chữ tạm dừng, thử lại sau.
- Phụ thuộc: L3-R09.

**[SHOULD] L3-R11 · HR xác nhận ca (H09, màn mới)**
- Mô tả: màn HR liệt kê ca làm của người được nhận qua KINTRA, để HR xác nhận. Chỉ ca đã xác nhận mới được tính vào ví.
- AC:
  - [ ] L3-R11.a Khi HR mở H09, thì thấy danh sách người được nhận qua KINTRA. Mỗi ca có ngày, giờ vào ra, số giờ, và trạng thái (chờ xác nhận, đã xác nhận, vắng).
  - [ ] L3-R11.b Khi HR xác nhận một ca, hoặc xác nhận cả ngày, thì trạng thái đổi ngay.
  - [ ] L3-R11.c Khi HR xác nhận thêm 1 ca 8 giờ cho Tuấn Anh, thì ở N14:
    - lương đã làm tăng đúng 8 × lương giờ của tin;
    - số ca đã xác nhận tăng 1;
    - "Có thể ứng" tăng theo luật 50%.
  - [ ] L3-R11.d Khi HR đánh một ca là vắng, thì ca đó không được tính vào ví.
  - [ ] L3-R11.e Khi ở H09, thì có câu giải thích (tiếng Nhật, tiếng Anh): xác nhận ca để người lao động ứng đúng phần lương đã làm; KINTRA không cho vay; số ứng trừ vào kỳ lương.
  - [ ] L3-R11.f Khi xem H09, thì có đủ tiếng Nhật và tiếng Anh.
- Phụ thuộc: L3-R05.
- Ghi chú cho người code: cần kiểu dữ liệu ca làm mới trong store, gồm người, tin, ngày, giờ vào, giờ ra, số giờ, trạng thái. Hỏi PO trước khi thêm (§12).

**[WON'T] L3-R12 · Không làm lần này:** chuyển tiền thật, chấm công bằng máy hay GPS, ký hợp đồng điện tử.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4).

### N11 · Hồ sơ đã gửi
- **Route:** `/worker/applications` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Reset, mở `/worker/applications` để thấy trạng thái chưa gửi hồ sơ nào.
  2. Nạp hồ sơ mẫu Tuấn Anh, gửi hồ sơ cho `mikawa-cnc` (L2), mở N11 (link "7") để thấy trạng thái đang chờ.
  3. Quá hạn: trong bảng Demo, tăng "Tốc độ thời gian" hoặc giảm "HR phải quyết định trong", rồi chờ qua hạn.
  4. Được mời: chọn quyết định HR "approved" trong bảng Demo (gửi hồ sơ mới nếu hồ sơ cũ đã hết hạn).
  5. Bị từ chối: chọn quyết định HR "rejected".
  6. Nhận việc: ở hồ sơ được mời, bấm Nhận việc.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N11.1 | Dòng tóm tắt theo tình hình (số lời mời, số hồ sơ đang chờ, đã có kết quả, chưa gửi) | MUST | `useApp().apps` | L3-R01.a |
| N11.2 | 3 nhóm: lời mời phỏng vấn, đang chờ HR trả lời, kết quả khác | MUST | `displayStatus` | L3-R01.b |
| N11.3 | Mỗi hồ sơ: tên việc, công ty, trạng thái bằng chữ, tiến trình | MUST | `Job`, `displayStatus` | L3-R01.c |
| N11.4 | Đang chờ: hạn trả lời, đếm ngược giờ phút giây, cảnh báo sắp tới hạn | MUST | `deadlineOf`, `fmtLeft` | L3-R02.a, L3-R02.b, LC-07 |
| N11.5 | Câu "quá 24 giờ thì được gợi ý ngay 3 việc khác" | MUST | Chữ cố định | LC-07 |
| N11.6 | Hết hạn: 3 việc thay thế, mỗi việc có lương "/tháng ước tính" | MUST | `JOBS`, `takeHome` | L3-R02.c, LC-04 |
| N11.7 | Bị từ chối: mục "Lý do từ nhà máy" (lý do có sẵn, hoặc câu mặc định nhẹ nhàng) | MUST | Lý do HR chọn ở H06 | L3-R03.a, L3-R03.b, LC-11 |
| N11.8 | Bị từ chối: việc khác hợp với bạn, gợi ý nâng tay nghề, lối cập nhật hồ sơ | MUST | `suggestImprovements` | L3-R03.c |
| N11.9 | Được mời: câu đã qua vòng lọc, giờ phỏng vấn, hình thức (tại nhà máy kèm địa chỉ, nhắc mang thẻ; hoặc gọi video Zalo) | MUST | `INTERVIEW_SLOTS`, `fmtSlot` | L3-R04.a, L3-R04.b |
| N11.10 | Thêm vào lịch, xác nhận nhắc trước 1 giờ qua Zalo OA | MUST | — | L3-R04.c |
| N11.11 | Các mốc sau phỏng vấn: kết quả qua app và Zalo; học an toàn (8 phút, hoặc đã hoàn thành); ngày đi làm "dự kiến"; tháng đánh giá gia hạn | MUST | `earliestStart`, `Job.contractMonths` | L3-R04.d, LC-04 |
| N11.12 | Nút Nhận việc và câu tên chỉ mở cho senpai sau khi nhận việc | MUST | `accepted` | L3-R05.a |
| N11.13 | Đã nhận việc: câu senpai sẽ đón ngày đầu, hoặc Zalo OA gửi hướng dẫn | MUST | `senpaiFor` | L3-R05.b |
| N11.14 | Chưa có hồ sơ: câu mời ứng tuyển, lối sang N06 | MUST | Chữ cố định | L3-R01.d |

**Trạng thái phải có:**
- chưa gửi hồ sơ nào;
- đang chờ;
- sắp tới hạn;
- hết hạn;
- bị từ chối;
- được mời phỏng vấn;
- đã thêm vào lịch;
- đã nhận việc;
- đã học an toàn.

### N12 · Kênh Zalo OA (mô phỏng)
- **Route:** `/zalo-oa` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh. Đây là ngoại lệ của LC-08: kênh Zalo dành cho người Việt, nên giữ đúng như bản đang có, không bắt buộc tiếng Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** mở `/zalo-oa` (có link trong bảng Demo). Dùng "Kịch bản demo" để chạy lần lượt: lần đầu vào OA; đơn đổi trạng thái (chọn từng trạng thái mới); việc mới hợp với bạn; sự kiện. Đổi Việt và Anh bằng nút ngôn ngữ trên màn.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N12.1 | Giới thiệu OA: việc làm cho người Việt tại Aichi, đã xác thực, miễn phí cho người lao động, nhà máy trả lời trong 24 giờ, tiếng Việt 7h–22h | MUST | `app/zalo-oa/page.tsx` | L3-R06.e, LC-02 |
| N12.2 | 3 câu hỏi như N02, có trả lời nhanh, có câu hỏi lại khi trả lời không rõ | MUST | `QUESTIONS` | L3-R06.a |
| N12.3 | Thẻ kết quả: 3 tiêu chí, 3 công ty phù hợp, lối "Xem chi tiết" mở website | MUST | `lib/zalo-oa.ts` | L3-R06.b |
| N12.4 | Tin đổi trạng thái: tên việc, trạng thái cũ → mới, ghi chú, giờ | MUST | `STATUS_UPDATES`, `STATUS_LABEL` | L3-R06.c |
| N12.5 | Gợi ý việc mới chỉ từ mức Rất phù hợp, tối đa 3 lần mỗi tuần | MUST | `RECOMMEND_MIN`, `RECOMMEND_WEEKLY_CAP` | L3-R06.d |
| N12.6 | Sự kiện gần bạn (tham quan nhà máy, hội chợ): địa điểm, nội dung | SHOULD | `EVENTS` | — |
| N12.7 | Câu "số liệu và tên nhà máy là dữ liệu dựng", và chữ "mô phỏng" | MUST | Chữ cố định | LC-12, L3-R06.f |
| N12.8 | Tên mức phù hợp giống trong app (Rất phù hợp, Có thể phù hợp, Chưa phù hợp) | SHOULD | `FIT_LABEL` | L3-Q2 |

**Trạng thái phải có:**
- lần đầu vào OA;
- đang hỏi 3 câu;
- trả lời không rõ (hỏi lại);
- đã có thẻ kết quả;
- từng trạng thái đơn;
- có việc mới;
- có sự kiện.

### N13 · Học an toàn
- **Route:** `/worker/safety` · **Tình trạng:** Có sẵn · **Ngôn ngữ:** Việt, Anh, Nhật. Chữ Kanji trên biển báo giữ nguyên, có nghĩa đi kèm · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** mở `/worker/safety` (link "8"), hoặc từ thẻ được mời ở N11. Lật hết biển báo, trả lời sai một câu, rồi trả lời đúng cả 3 câu.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N13.1 | Tên màn, thời lượng 8 phút, tiếng Việt, bắt buộc | MUST | Chữ cố định | L3-R07.a |
| N13.2 | Câu nói rõ căn cứ: Điều 59 Luật An toàn và Vệ sinh lao động Nhật | MUST | Chữ cố định | L3-R07.a |
| N13.3 | Tiến độ học | MUST | — | L3-R07.a |
| N13.4 | Phần 1: biển báo Kanji, chạm để xem nghĩa, đếm số biển đã xem | MUST | `app/worker/safety/page.tsx` | L3-R07.b |
| N13.5 | Phần 2: 3 câu kiểm tra, báo Đúng hoặc Chưa đúng | MUST | `app/worker/safety/page.tsx` | L3-R07.c |
| N13.6 | Hoàn thành: câu nhà máy sẽ thấy trạng thái, lối gửi kết quả cho nhà máy, lối về N11 | MUST | — | L3-R07.d |

**Trạng thái phải có:**
- chưa học;
- đang học phần 1;
- trả lời sai;
- trả lời đúng;
- hoàn thành.

### N14 · Ví ứng lương
- **Route:** `/worker/wallet` · **Tình trạng:** Có sẵn, thêm lối vào từ N05 · **Ngôn ngữ:** Việt, Anh, Nhật · **Mức của màn:** SHOULD
- **Cách mở để kiểm:**
  1. Reset, mở `/worker/wallet` (bảng Demo chưa có link, gõ thẳng địa chỉ) để thấy trạng thái khoá.
  2. Bấm xem thử với dữ liệu mẫu để thấy ví mẫu.
  3. Làm L3 tới bước Nhận việc, rồi mở lại `/worker/wallet` để thấy ví đã mở.
  4. Chọn "Đối tác ứng lương: Tạm lỗi" trong bảng Demo để thấy trạng thái lỗi.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| N14.1 | Ví là gì: ứng lương những ngày đã làm; lý do (khoảng 2 tháng mới có lương đầu) | MUST | Chữ cố định | L3-R08.a |
| N14.2 | 3 luật: chỉ ca đã xác nhận; tối đa 50%; phí cố định, không lãi, không phải khoản vay | MUST | `FEE` trong `app/worker/wallet/page.tsx` | LC-06, L3-R08.b |
| N14.3 | Khoá: câu ví mở khi nào, lời mời phỏng vấn chưa mở ví, lối sang N11, lối xem ví mẫu | MUST | `accepted` | L3-R08.c |
| N14.4 | Ví mẫu: câu mọi thứ là mô phỏng, lối thoát ví mẫu | MUST | Chữ cố định | LC-12, L3-R08.d |
| N14.5 | Đã mở: công ty, kỳ lương, lương đã làm, số ca đã xác nhận | MUST | Ca đã xác nhận (mẫu, hoặc từ H09) | L3-R09.a |
| N14.6 | 3 phần: Đã ứng, Có thể ứng, Giữ cho thuế và bảo hiểm | MUST | Tính trong ví | L3-R09.a, L3-R09.b |
| N14.7 | Chọn số tiền: các mức nhanh, không vượt số có thể ứng, tối thiểu ¥1.000 | MUST | — | L3-R09.c |
| N14.8 | Phí chuyển cố định, số về tài khoản, số tài khoản bị che (••4821) | MUST | Dữ liệu mẫu | LC-05, LC-06, L3-R09.c |
| N14.9 | Bảng xác nhận: số ứng, phí, số về tài khoản, số trừ vào kỳ lương ngày 25, câu bản demo không chuyển tiền | MUST | — | L3-R09.d |
| N14.10 | Xong: số dư mẫu cập nhật, câu không có tiền nào được chuyển thật | MUST | — | L3-R09.e, LC-12 |
| N14.11 | Câu "Đây là lương bạn đã làm, không phải khoản vay", không lãi, trừ ngày 25 sau thuế và bảo hiểm | MUST | Chữ cố định | LC-06, L3-R09.f |
| N14.12 | Danh sách ca đã xác nhận, lịch sử ứng | SHOULD | — | L3-R09.e |
| N14.13 | Đối tác lỗi: lời trấn an (lương vẫn trả đủ ngày 25, ngày công không mất), lối thử kết nối lại, nút ứng bị khoá | MUST | Cài đặt đối tác trong bảng Demo | L3-R10 |
| N14.14 | Lối gợi ý Plus cho "soi phiếu lương", chỉ mở khi người dùng bấm vào | COULD | — | L4-R07 |

**Trạng thái phải có:**
- khoá;
- ví mẫu;
- đã mở;
- đang chọn số tiền;
- xác nhận;
- đã ứng;
- đối tác lỗi.

### H09 · Xác nhận ca (màn HR mới)
- **Route:** `/hr/attendance` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** SHOULD
- **Cách mở để kiểm:** làm L3 tới bước Nhận việc, rồi mở `/hr/attendance`. Xác nhận 1 ca, rồi mở N14 để so số. Chưa dựng thì ghi "Chưa có màn".

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H09.1 | Danh sách người được nhận qua KINTRA: tên, tin tuyển, ngày bắt đầu | MUST | Hồ sơ có `accepted` | L3-R11.a |
| H09.2 | Mỗi ca: ngày, giờ vào, giờ ra, số giờ, trạng thái (chờ xác nhận, đã xác nhận, vắng) | MUST | Ca làm (dữ liệu mới) | L3-R11.a |
| H09.3 | Xác nhận một ca, xác nhận cả ngày, đánh vắng | MUST | — | L3-R11.b, L3-R11.d |
| H09.4 | Số ca chờ xác nhận | SHOULD | — | — |
| H09.5 | Câu giải thích: xác nhận ca để người lao động ứng đúng phần đã làm; KINTRA không cho vay; trừ vào kỳ lương | MUST | Chữ cố định | LC-06, L3-R11.e |
| H09.6 | Lối về trang tổng quan HR, và có tên trong menu HR | SHOULD | `lib/hr-i18n.ts` | — |
| H09.7 | Dữ liệu là mẫu, có chữ "dữ liệu mẫu" | MUST | — | LC-12 |

**Trạng thái phải có:**
- chưa có ai được nhận (câu báo trống);
- có ca chờ xác nhận;
- đã xác nhận hết;
- có ca vắng.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Không chuyển tiền thật, không nối ngân hàng. Mọi giao dịch là mô phỏng.
- Ví mở dựa trên cờ `accepted`. Số ca: dùng ca mẫu cho tới khi H09 được dựng; khi đã có H09 thì dùng ca do H09 xác nhận.
- Luật ví (50%, phí cố định, trừ ngày 25) giữ ở một chỗ. Không chép số ra nhiều màn.
- Zalo OA giữ dữ liệu riêng trong `lib/zalo-oa.ts`. Không chạy máy chấm điểm thật ở đó.
- Chữ mới: màn người lao động thêm vào `lib/i18n.ts` (Việt, Anh, Nhật); H09 thêm vào `lib/hr-i18n.ts` (Nhật, Anh).

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/store.ts` | Code | `useApp`, `displayStatus`, `deadlineOf`, `isExpired`, `fmtLeft`, `simNow`, `INTERVIEW_SLOTS`, `fmtSlot`, cờ `accepted` |
| `lib/start.ts` | Code | `earliestStart` |
| `lib/senpai.ts` | Code | `senpaiFor`, `isRevealed` |
| `lib/zalo-oa.ts` | Code | Dữ liệu OA |
| `components/worker/Applications.tsx` | Code | Thẻ hồ sơ đã gửi |
| `components/DemoPanel.tsx` | Code | Tốc độ thời gian, hạn trả lời, quyết định HR, đối tác ứng lương |
| L2 | Luồng | Hồ sơ được tạo khi gửi |
| L4 | Luồng | Bị từ chối thì sang N15 |
| L7 | Luồng | HR mời, từ chối, chọn lý do, thấy trạng thái học an toàn |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Ứng lương phải là ứng lương đã làm, không phải cho vay** (LC-06, PH5). Chỉ tính ca đã xác nhận, tối đa 50%, phí cố định, không lãi. Chưa có ý kiến luật sư về mô hình và về đối tác (L3-Q3, 00-chung Q4).
- [x] **Đào tạo an toàn khi tuyển** theo Điều 59 Luật An toàn và Vệ sinh lao động Nhật. KINTRA chỉ hỗ trợ học trước; nghĩa vụ đào tạo vẫn là của nhà máy.
- [x] **Số tài khoản luôn che.** Không hỏi tài khoản trước khi được duyệt (LC-05).
- [x] **Tên người hỏi senpai chỉ lộ sau khi nhận việc.**
- [x] **Có dữ liệu chấm công** ở H09: chỉ nhà máy đó và người lao động đó thấy.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L3-Q1 | Cần trạng thái kết quả phỏng vấn riêng (đạt, không đạt), hay gộp vào nút Nhận việc như prototype | PO team 7 | Chưa có | Mở |
| L3-Q2 | BRD Zalo OA v1.0 lệch với PRD này thì theo bên nào. Ví dụ: OA đang gọi mức giữa là "Phù hợp", app gọi là "Có thể phù hợp" | PO team 7 | Chưa có | Mở |
| L3-Q3 | Đối tác ứng lương thật, phí thật | PO team 7 | Chưa có | Mở |
| L3-Q4 | HR quên xác nhận ca thì sao: tự xác nhận sau một thời gian, hay giữ chờ | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| HR không trả lời trong 24 giờ, người lao động mất lòng tin | Trung bình | Cao | Tự đóng và gợi ý ngay 3 việc khác (LC-07); nhắc HR trước hạn (L7) |
| Ví bị hiểu là cho vay | Thấp | Cao | Luôn có câu "không phải khoản vay", không lãi, chỉ ca đã xác nhận (LC-06) |
| HR quên xác nhận ca nên ví không có tiền | Trung bình | Trung bình | H09 có số ca chờ; L3-Q4 |
| Người lao động bỏ qua học an toàn | Trung bình | Cao | Ghi bắt buộc, nhà máy thấy trạng thái |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L2](L2-tim-viec-ung-tuyen.md), [L4](L4-nang-ho-so-hoc-plus.md), [L7](L7-hr-xu-ly-ho-so.md).
- BRD "KINTRA · Cửa vào Zalo OA" v1.0: chưa có trong repo, chỉ được nhắc trong chú thích code của `lib/zalo-oa.ts` và `app/zalo-oa/page.tsx`.
- `Team 7 - Milestone 1 - Progress Report.md` (PH0, PH4, PH5), `Team 7 - Milestone 2 - Progress Report.md` (24 giờ, 3 việc thay thế).

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Màn riêng "Chuẩn bị ngày 1" | PO chọn giữ như cũ: học an toàn mở từ N11, ví có lối vào ở N05 | Khi demo cần nối "được nhận → ngày đầu" rõ hơn |
| Ứng lương theo hạn mức trước khi có ca | Thành cho vay (PH5) | — |
| Ví mở ngay khi được mời phỏng vấn | Chưa có ca nào để tính | — |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L3 · Theo dõi kết quả, nhận việc, ứng lương"
prd_version: "0.1"
status: "Bản nháp"
screens: [N11, N12, N13, N14, H09]

execution_order:
  - giai_doan_1: [L3-R01, L3-R02, L3-R03, L3-R04, L3-R05]
  - giai_doan_2_nen_co: [L3-R06, L3-R07, L3-R08, L3-R09, L3-R10]
  - giai_doan_3_nen_co: [L3-R11]

hard_constraints:
  - "Quá hạn trả lời thì hồ sơ tự đóng và hiện 3 việc khác đúng visa (LC-07)"
  - "Lý do từ chối lấy từ danh sách có sẵn, lời lẽ nhẹ nhàng (LC-11)"
  - "Ví chỉ tính ca đã xác nhận, tối đa 50%, phí cố định, không lãi, luôn ghi 'không phải khoản vay' (LC-06)"
  - "Không chuyển tiền thật; mọi giao dịch ghi rõ mô phỏng (LC-12)"
  - "Số tài khoản luôn che (LC-05)"
  - "Tên người hỏi senpai chỉ lộ sau khi nhận việc"

undecided_do_not_infer:
  - "Trạng thái kết quả phỏng vấn riêng (L3-Q1)"
  - "Theo BRD Zalo OA hay PRD này khi lệch (L3-Q2)"
  - "Đối tác và phí ứng lương thật (L3-Q3)"
  - "Xử lý ca HR quên xác nhận (L3-Q4)"

ask_before_proceeding:
  - "Thêm kiểu dữ liệu ca làm vào store cho H09"
  - "Đổi cách tính 'Có thể ứng'"

definition_of_done:
  - "Mọi dòng MUST ở §6 của N11 đạt, chấm theo 00-chung §5.4"
  - "N12, N13, N14, H09 đã có thì mọi dòng MUST của chúng đạt"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Không vi phạm LC-02, LC-04, LC-05, LC-06, LC-07, LC-08 (N12 theo ngoại lệ), LC-11, LC-12"
```
