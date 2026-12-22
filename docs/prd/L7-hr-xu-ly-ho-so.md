# PRD L7 · HR xử lý hồ sơ trong 24 giờ

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** HR mở ra là thấy hồ sơ đã lọc visa và xếp theo mức phù hợp, hiểu vì sao người này đứng trên người kia, thấy giấy tờ đã kiểm mà không lộ số thẻ, rồi mời hoặc từ chối trong 24 giờ. Quá hạn thì hồ sơ tự đóng.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn HR của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có nhánh "Quản lý hồ sơ tuyển dụng". Milestone 2 chốt HR quyết định trong 24 giờ, nhắc trước 4 giờ. Bài toán thị trường của prototype: nhà máy mới cần 300 người trong tuần đầu, hợp đồng thử 3 tháng. Prototype đã có H04 và H06 cho một tin chính (`mikawa-cnc`). Luồng này giữ hai màn đó và thêm H05 để xem hồ sơ theo từng tin.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Sửa H04, H06; dựng mới H05 |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm H04–H06 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết H04, H05, H06 phải có thông tin gì, HR mời hay từ chối ra sao, và các luật 24 giờ chạy thế nào.

**Phần chưa quyết:**
- Ngưỡng "Rất phù hợp" là 80 (mặc định trong prototype) hay 85 (Milestone 2 và Zalo OA) (00-chung Q7).
- Có bước nhập kết quả phỏng vấn riêng không (L3-Q1).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-01: visa
- LC-05: giấy tờ riêng tư
- LC-07: 24 giờ
- LC-08: ngôn ngữ (HR dùng Nhật, Anh)
- LC-11: lý do từ chối
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

**H04 Tổng quan** có 3 phần:
- 4 con số: hồ sơ mới trong 24 giờ, chờ quyết định, sắp tới hạn, đã mời phỏng vấn;
- lời nhắc khi có hồ sơ sắp tự đóng;
- kế hoạch tuyển tuần đầu (300 người trong 7 ngày).

Bên dưới là danh sách ứng viên. Người sai visa đã bị loại sẵn và có ghi số người bị loại. Danh sách xếp theo mức phù hợp, có nhãn cho hồ sơ gửi khi chưa đủ tiêu chí.

**H05** (mới) là danh sách đó cho từng tin. **H06** cho thấy:
- vì sao ứng viên xếp ở đây: điểm từng tiêu chí và trọng số;
- giấy tờ đã kiểm: thẻ cư trú, hạn chế làm việc, My Number đã khai, tài khoản lương thu sau khi nhận, học an toàn Điều 59.

HR **mời** (chọn giờ, hình thức, ngày bắt đầu) hoặc **từ chối** (chọn 1 trong 4 lý do có sẵn). Còn ít giờ thì có nhắc. Quá hạn thì hồ sơ tự đóng, người lao động được báo và được gợi ý việc khác. Có thêm **mời theo nhóm** (nên có) khi hồ sơ dồn quá nhiều.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Nhà máy mới cần 300 người trong 7 ngày. HR đang nhận hồ sơ qua agency, phải tự kiểm thẻ cư trú từng người, và trả lời chậm nên mất người tốt. KINTRA hứa người lao động có kết quả trong 24 giờ, nên màn HR phải giúp HR quyết nhanh và đúng.

### 1.2 Vấn đề
> **HR muốn chọn nhanh người làm được việc, nhưng phải tự kiểm visa từng hồ sơ và không biết nên xem ai trước. Vì vậy họ trả lời chậm và mất người vào tay nhà máy khác.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | Kiểm thẻ cư trú bằng tay, mất thời gian | Milestone 1, PH2 | Cao |
| 2 | Hồ sơ không có thứ tự ưu tiên | Milestone 2 (ghép việc bằng AI) | Trung bình |
| 3 | Không có hạn trả lời, nên hồ sơ bị bỏ quên | Milestone 2 (24 giờ, nhắc trước 4 giờ) | Trung bình |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho nhà máy:**
  - không phải kiểm visa bằng tay;
  - xem người hợp nhất trước;
  - quyết định mỗi hồ sơ trong 24 giờ;
  - theo kịp kế hoạch 300 người tuần đầu.
- **Cho người lao động** (gián tiếp): có kết quả đúng hạn; bị từ chối thì có lý do tử tế.

### 2.2 Ngoài phạm vi
- Nhắn tin trực tiếp với ứng viên.
- Đồng bộ lịch phỏng vấn với lịch của công ty.
- Nhập kết quả phỏng vấn (chờ L3-Q1).
- Trang Báo cáo (レポート) và Cài đặt (設定) trong menu HR.
- Đăng tin (L6); gói và đẩy tin (L8).

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | HR nhà máy, người mẫu Sato (佐藤・人事) ở Mikawa Precision |
| Họ đang làm gì thay thế | Nhận danh sách từ agency, gọi điện từng người, chụp thẻ cư trú để kiểm |
| Mức đau | Cao |

---

## 4. Hành trình

### 4.1 Hiện tại
Agency gửi danh sách → HR kiểm thẻ từng người → gọi điện hẹn phỏng vấn → nhiều người đã nhận việc khác.

### 4.2 Mong muốn
1. Mở H04, thấy 4 con số, lời nhắc, kế hoạch tuyển.
2. Danh sách đã lọc visa, xếp theo mức. Bấm vào một ứng viên để sang H06.
3. Ở H06, đọc lý do xếp hạng và giấy tờ đã kiểm, rồi:
   - **Mời:** chọn giờ, hình thức, ngày bắt đầu, gửi. Người lao động thấy ở N11.
   - **Từ chối:** chọn lý do, gửi. Người lao động thấy đúng lý do ở N11.
4. Hồ sơ dồn nhiều thì mời theo nhóm ở H04 hoặc H05.
5. Muốn xem theo tin thì từ H02 sang H05.

### 4.3 Lối vào
- `/hr` (link trong bảng Demo).
- `/hr/candidates/a-c3` (link trong bảng Demo).
- H02 → xem hồ sơ của một tin (H05).
- Lời nhắc sắp tự đóng → xem ngay.

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: xem và xếp hạng

**[MUST] L7-R01 · Tổng quan (H04)**
- AC:
  - [ ] L7-R01.a Khi mở H04, thì đầu trang có tin đang tuyển chính và số người cần tuyển (ví dụ 300).
  - [ ] L7-R01.b Khi mở H04, thì có 4 con số:
    - hồ sơ mới trong 24 giờ;
    - chờ quyết định;
    - sắp tới hạn trong số giờ nhắc;
    - đã mời phỏng vấn.

    Số "chờ quyết định" khớp với số hồ sơ có trạng thái Mới hoặc Đang xem trong danh sách.
  - [ ] L7-R01.c Khi có hồ sơ sẽ tự đóng trong số giờ nhắc (bảng Demo "Nhắc HR khi còn", mặc định 4 giờ), thì có lời nhắc ghi số hồ sơ, số giờ, và lối xem ngay.
  - [ ] L7-R01.d Khi mở H04, thì có kế hoạch tuyển tuần đầu:
    - mục tiêu 300 người trong 7 ngày;
    - số đã tuyển theo từng ngày;
    - hôm nay là ngày thứ mấy;
    - hợp đồng thử 3 tháng.

    Số đã tuyển tăng khi HR mời thêm người.
- Phụ thuộc: không có.
- Ghi chú cho người code: `HIRE_PLAN` (`lib/data.ts`), `hireProgress` (`lib/hire.ts`), `components/hr/HirePlan.tsx`.

**[MUST] L7-R02 · Danh sách xếp hạng**
- AC:
  - [ ] L7-R02.a Khi xem danh sách, thì chỉ có ứng viên qua cổng visa. Có dòng ghi số người đã bị loại tự động vì tư cách lưu trú không cho làm việc này, kèm câu: đã kiểm bằng thẻ cư trú, HR không cần kiểm tay.
  - [ ] L7-R02.b Khi xem danh sách, thì có câu cho biết danh sách xếp theo mức phù hợp, visa đã kiểm.
  - [ ] L7-R02.c Khi xem một ứng viên, thì có các cột:
    - ứng viên: tên, quốc tịch;
    - mức phù hợp;
    - tư cách lưu trú;
    - kỹ năng;
    - tiếng Nhật;
    - bắt đầu được từ khi nào;
    - thời gian còn lại;
    - trạng thái: Mới, Đang xem, Đã mời phỏng vấn, Đã từ chối, Hết hạn và tự từ chối.
  - [ ] L7-R02.d Khi một hồ sơ được gửi bằng "Vẫn ứng tuyển ngay" (L2-R09), thì hồ sơ đó có nhãn "ứng tuyển khi chưa đủ tiêu chí", ở danh sách và ở H06.
  - [ ] L7-R02.e Khi chọn một trạng thái để lọc, thì danh sách chỉ còn hồ sơ ở trạng thái đó.
  - [ ] L7-R02.f Khi tin chưa có hồ sơ, thì thấy câu "chưa có ứng viên cho tin này".
- Phụ thuộc: L7-R01.
- Ghi chú cho người code: lọc bằng `gate.pass`, xếp theo trạng thái rồi theo `fitOf` (`app/hr/page.tsx`).

**[MUST] L7-R03 · Hồ sơ theo tin (H05, màn mới)**
- AC:
  - [ ] L7-R03.a Khi mở `/hr/jobs/mikawa-cnc`, thì đầu trang có tên tin, trạng thái tin, đã tuyển trên số cần tuyển, và lối sửa tin (H03).
  - [ ] L7-R03.b Khi xem H05, thì danh sách có đủ như L7-R02, nhưng chỉ gồm hồ sơ của tin đó.
  - [ ] L7-R03.c Khi xem H05, thì có tab theo trạng thái, mỗi tab có số đếm.
  - [ ] L7-R03.d Khi tin đang tạm dừng hoặc đã đóng, thì H05 có câu báo, kèm câu nhắc hồ sơ đang chờ vẫn phải trả lời trong hạn (LC-07).
  - [ ] L7-R03.e Khi mở H05 của `kariya-mill`, thì danh sách chỉ có hồ sơ của `kariya-mill`.
- Phụ thuộc: L7-R02, L6-R01.

**[MUST] L7-R04 · Chi tiết ứng viên: vì sao xếp ở đây (H06)**
- AC:
  - [ ] L7-R04.a Khi mở H06, thì thấy tên, quốc tịch, lúc ứng tuyển, mức phù hợp, và lối về danh sách.
  - [ ] L7-R04.b Khi xem H06, thì có phân tích điểm 4 tiêu chí: kỹ năng và chứng chỉ, ngày bắt đầu, khu vực, tiếng Nhật. Mỗi tiêu chí có trọng số và kết quả.
  - [ ] L7-R04.c Khi xem H06, thì có mục "vì sao xếp ở đây" bằng câu ngắn: ví dụ đủ kỹ năng bắt buộc, cách bao nhiêu km hoặc ở được ký túc xá, đi làm được từ ngày nào.
  - [ ] L7-R04.d Khi xem kỹ năng và số năm, thì chúng ghi rõ là người lao động tự khai. Chứng chỉ chưa kiểm thì ghi là chờ kiểm.
  - [ ] L7-R04.e Khi tin có câu hỏi thêm, thì thấy câu trả lời của ứng viên.
- Phụ thuộc: L7-R02.
- Ghi chú cho người code: `scoreMatch`, `DEFAULT_WEIGHTS` và trọng số đang đặt trong bảng Demo.

**[MUST] L7-R05 · Giấy tờ đã kiểm trước khi HR thấy**
- AC:
  - [ ] L7-R05.a Khi xem H06, thì có mục giấy tờ đã kiểm với 5 dòng:
    - thẻ cư trú (在留カード): đã đối chiếu chip IC, mô phỏng;
    - hạn chế làm việc: không có;
    - My Number: đã khai;
    - tài khoản lương: thu sau khi nhận;
    - học an toàn Điều 59: đã hoàn thành, hoặc bắt buộc trước ca đầu.
  - [ ] L7-R05.b Khi xem H06, thì không có số thẻ cư trú, số My Number hay số tài khoản nào.
  - [ ] L7-R05.c Khi người lao động vừa hoàn thành N13 (L3-R07), thì dòng học an toàn ở H06 của hồ sơ đó đổi thành đã hoàn thành.
- Phụ thuộc: L7-R04.

### 5.2 Giai đoạn 2: quyết định

**[MUST] L7-R06 · Mời phỏng vấn**
- AC:
  - [ ] L7-R06.a Khi bấm Mời, thì chọn được:
    - giờ phỏng vấn, từ danh sách giờ có sẵn;
    - hình thức: tại nhà máy hoặc online;
    - ngày bắt đầu đi làm.
  - [ ] L7-R06.b Khi gửi lời mời, thì trạng thái thành "Đã mời phỏng vấn", có báo đã gửi, và số đã mời ở H04 tăng.
  - [ ] L7-R06.c Khi đã mời, thì N11 của người lao động có đúng giờ, đúng hình thức đó (L3-R04).
- Phụ thuộc: L7-R04.
- Ghi chú cho người code: `decide(appId, "approved", { interview: { slot, mode }, startDate })`, `INTERVIEW_SLOTS`. Store đã nhận `startDate`, nhưng H06 hiện chưa có chỗ chọn ngày bắt đầu: phần này phải thêm.

**[MUST] L7-R07 · Từ chối với lý do có sẵn**
- AC:
  - [ ] L7-R07.a Khi bấm Từ chối, thì chọn được đúng 1 trong 4 lý do: kinh nghiệm chưa đủ, vị trí đã đủ người, ngày bắt đầu không khớp, lý do khác.
  - [ ] L7-R07.b Khi chọn lý do, thì thấy câu nói lý do sẽ được gửi tới người lao động bằng lời lẽ nhẹ nhàng.
  - [ ] L7-R07.c Khi gửi, thì trạng thái thành "Đã từ chối", và N11 của người lao động hiện đúng lý do đó bằng tiếng Việt (L3-R03).
  - [ ] L7-R07.d Khi từ chối, thì không có ô viết lý do tự do.
- Phụ thuộc: L7-R04.
- Ghi chú cho người code: `REJECT_REASONS` (`lib/labels.ts`).

**[MUST] L7-R08 · Hạn quyết định, nhắc, tự đóng**
- AC:
  - [ ] L7-R08.a Khi hồ sơ đang chờ, thì H06 có đếm ngược thời gian còn lại để quyết định, kèm câu: không quyết thì hồ sơ tự đóng, người lao động được gợi ý việc khác.
  - [ ] L7-R08.b Khi còn ít hơn số giờ nhắc, thì hồ sơ được đánh dấu sắp tới hạn ở danh sách và có trong lời nhắc ở H04.
  - [ ] L7-R08.c Khi quá hạn, thì trạng thái thành "Hết hạn · tự từ chối", có câu đã báo người lao động và gợi ý việc khác, và không mời hay từ chối được nữa.
  - [ ] L7-R08.d Khi đổi "HR phải quyết định trong" ở bảng Demo, thì đếm ngược ở H04, H05, H06 và N11 khớp nhau.
- Phụ thuộc: L7-R02.
- Ghi chú cho người code: `deadlineOf`, `isExpired`, `fmtLeft`; cài đặt `deadlineH`, `reminderH`.

### 5.3 Giai đoạn 3: nên có

**[SHOULD] L7-R09 · Mời theo nhóm**
- AC:
  - [ ] L7-R09.a Khi số hồ sơ chờ vượt sức xử lý trước hạn (khoảng 12 hồ sơ mỗi giờ), thì có lời gợi ý mời theo nhóm.
  - [ ] L7-R09.b Khi chọn người để mời theo nhóm, thì chỉ chọn được người đủ 3 điều kiện: qua cổng visa, mức Rất phù hợp, đang ở trạng thái Mới hoặc Đang xem. Người khác không chọn được, kèm lý do.
  - [ ] L7-R09.c Khi mời theo nhóm, thì chọn một giờ, một hình thức cho cả nhóm. Gửi xong thì mọi người trong nhóm thành "Đã mời phỏng vấn".
- Phụ thuộc: L7-R06.
- Ghi chú cho người code: `needsBatch`, `batchEligible` (`lib/hire.ts`), `decideMany` (`lib/store.ts`).

**[SHOULD] L7-R10 · Menu HR đủ mục mới**
- AC:
  - [ ] L7-R10.a Khi mở menu HR, thì có lối tới: ứng viên (H04), tin tuyển dụng (H02), xác nhận ca (H09), gói và thanh toán (H07), kèm tên tiếng Nhật và tiếng Anh.
  - [ ] L7-R10.b Khi mở menu HR, thì góc trên có tên người dùng mẫu (Sato · HR) và tên công ty, kèm nhãn đã xác minh.
- Phụ thuộc: L6-R01, L3-R11, L8-R01.

**[WON'T] L7-R11 · Không làm lần này:** nhắn tin trực tiếp, đồng bộ lịch, nhập kết quả phỏng vấn, trang Báo cáo, trang Cài đặt.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4). Chữ trên màn là tiếng Nhật hoặc tiếng Anh; bảng mô tả nội dung bằng tiếng Việt.

### H04 · Tổng quan HR
- **Route:** `/hr` · **Tình trạng:** Có sẵn, sửa nhẹ (menu mới, lối sang H05) · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Shift + D, reset, mở `/hr` (link trong bảng Demo).
  2. Lời nhắc: tăng "Nhắc HR khi còn" trong bảng Demo để có hồ sơ rơi vào khoảng nhắc.
  3. Hết hạn: tăng "Tốc độ thời gian", chờ qua hạn.
  4. Nhãn chưa đủ tiêu chí: kéo "Ngưỡng 'Rất phù hợp'" lên cao hơn mức của Tuấn Anh, gửi hồ sơ `mikawa-cnc` bằng "Vẫn ứng tuyển ngay", rồi mở `/hr`.
  5. Đổi "Ngôn ngữ HR" giữa Nhật và Anh.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H04.1 | Tin đang tuyển chính, số người cần tuyển | MUST | `KEY_JOB_ID`, `Job.headcount` | L7-R01.a |
| H04.2 | 4 con số: mới trong 24 giờ, chờ quyết định, sắp tới hạn, đã mời phỏng vấn | MUST | `useApp().apps`, `deadlineOf` | L7-R01.b |
| H04.3 | Lời nhắc hồ sơ sắp tự đóng: số hồ sơ, số giờ, lối xem ngay | MUST | Cài đặt `reminderH` | L7-R01.c, LC-07 |
| H04.4 | Kế hoạch tuyển tuần đầu: 300 người, 7 ngày, số theo ngày, hôm nay, hợp đồng thử 3 tháng | MUST | `HIRE_PLAN`, `hireProgress`, `HirePlan.tsx` | L7-R01.d |
| H04.5 | Số người bị loại tự động vì visa, câu đã kiểm bằng thẻ cư trú | MUST | `gate.pass` | LC-01, L7-R02.a |
| H04.6 | Câu "xếp theo mức phù hợp, visa đã kiểm" | MUST | Chữ cố định | L7-R02.b |
| H04.7 | Mỗi ứng viên: tên và quốc tịch, mức phù hợp, tư cách lưu trú, kỹ năng, tiếng Nhật, bắt đầu được, thời gian còn lại, trạng thái | MUST | `SEED_CANDIDATES`, `scoreMatch`, `fitOf`, `displayStatus` | L7-R02.c |
| H04.8 | Nhãn "ứng tuyển khi chưa đủ tiêu chí" | MUST | Cờ `flagged` của hồ sơ | L7-R02.d |
| H04.9 | Lọc theo trạng thái | MUST | — | L7-R02.e |
| H04.10 | Gợi ý và thao tác mời theo nhóm | SHOULD | `needsBatch`, `batchEligible` | L7-R09 |
| H04.11 | Menu HR có đủ mục mới | SHOULD | `lib/hr-i18n.ts`, `app/hr/layout.tsx` | L7-R10 |
| H04.12 | Lối sang H05 cho các tin khác | SHOULD | — | L7-R03 |

**Trạng thái phải có:**
- bình thường;
- có lời nhắc;
- có hồ sơ hết hạn;
- có hồ sơ gắn nhãn;
- đang lọc;
- dồn nhiều hồ sơ (mời theo nhóm).

### H05 · Hồ sơ theo tin (màn mới)
- **Route:** `/hr/jobs/[id]` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Mở `/hr/jobs/mikawa-cnc` và `/hr/jobs/kariya-mill`, hoặc bấm xem hồ sơ ở H02. Chưa dựng thì ghi "Chưa có màn".
  2. Gửi hồ sơ cho `kariya-mill` từ phía người lao động, rồi mở lại H05 của `kariya-mill`.
  3. Tạm dừng tin ở H02, rồi mở lại H05.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H05.1 | Tên tin, trạng thái tin, đã tuyển trên số cần tuyển, lối sửa tin | MUST | `Job`, trạng thái tin (L6) | L7-R03.a |
| H05.2 | Danh sách ứng viên của riêng tin này, đủ cột như H04.7 | MUST | Như H04 | L7-R03.b, L7-R03.e |
| H05.3 | Tab theo trạng thái, có số đếm | MUST | `displayStatus` | L7-R03.c |
| H05.4 | Số người bị loại vì visa của tin này | MUST | `gate.pass` | LC-01 |
| H05.5 | Nhãn "ứng tuyển khi chưa đủ tiêu chí" | MUST | Cờ `flagged` | L7-R02.d |
| H05.6 | Tin tạm dừng hoặc đã đóng: câu báo, nhắc vẫn phải trả lời hồ sơ đang chờ | MUST | Trạng thái tin | L7-R03.d, LC-07 |
| H05.7 | Chưa có hồ sơ: câu báo | MUST | — | L7-R02.f |

**Trạng thái phải có:**
- có hồ sơ;
- chưa có hồ sơ;
- tin tạm dừng;
- tin đã đóng.

### H06 · Chi tiết ứng viên
- **Route:** `/hr/candidates/[id]` · **Tình trạng:** Có sẵn, thêm chọn ngày bắt đầu · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Mở `/hr/candidates/a-c3` (link trong bảng Demo): đang chờ, có đếm ngược.
  2. Bấm Mời, chọn giờ, hình thức, ngày bắt đầu, gửi. Rồi mở N11 phía người lao động để so.
  3. Reset, mở lại, bấm Từ chối với từng lý do. Rồi mở N11 để so.
  4. Hết hạn: tăng "Tốc độ thời gian" cho qua hạn, rồi mở lại.
  5. Học an toàn: người lao động làm xong N13, rồi mở H06 của hồ sơ đó.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H06.1 | Tên, quốc tịch, lúc ứng tuyển, mức phù hợp, lối về danh sách | MUST | Hồ sơ, `Profile.nationality` | L7-R04.a |
| H06.2 | Nhãn "ứng tuyển khi chưa đủ tiêu chí" (khi có) | MUST | Cờ `flagged` | L7-R02.d |
| H06.3 | Phân tích điểm 4 tiêu chí, có trọng số | MUST | `scoreMatch`, trọng số | L7-R04.b |
| H06.4 | Vì sao xếp ở đây, bằng câu ngắn | MUST | `scoreMatch` | L7-R04.c |
| H06.5 | Kỹ năng và năm ghi "tự khai"; chứng chỉ chưa kiểm ghi "chờ kiểm"; khoảng cách đi làm hoặc ký túc xá | MUST | `Profile` | L7-R04.d |
| H06.6 | Câu trả lời câu hỏi thêm (khi tin có câu hỏi) | MUST | Hồ sơ, `Job.questions` | L7-R04.e |
| H06.7 | Giấy tờ đã kiểm: thẻ cư trú (chip IC, mô phỏng), hạn chế làm việc, My Number đã khai, tài khoản lương thu sau khi nhận, học an toàn Điều 59 | MUST | `lib/hr-i18n.ts`, trạng thái học an toàn | L7-R05.a, L7-R05.c |
| H06.8 | Không có số thẻ, số My Number, số tài khoản | MUST | — | LC-05, L7-R05.b |
| H06.9 | Đếm ngược hạn quyết định và câu tự đóng | MUST | `deadlineOf`, `fmtLeft` | L7-R08.a, LC-07 |
| H06.10 | Mời: giờ, hình thức (tại nhà máy, online), ngày bắt đầu, gửi | MUST | `INTERVIEW_SLOTS` | L7-R06 |
| H06.11 | Từ chối: 4 lý do có sẵn, câu lý do được gửi nhẹ nhàng, gửi | MUST | `REJECT_REASONS` | L7-R07, LC-11 |
| H06.12 | Đã quyết: báo đã gửi và nội dung đã gửi (giờ phỏng vấn, hoặc lý do) | MUST | Hồ sơ | L7-R06.b, L7-R07.c |
| H06.13 | Hết hạn: câu đã báo người lao động và gợi ý việc khác; không thao tác được | MUST | `isExpired` | L7-R08.c |

**Trạng thái phải có:**
- đang chờ;
- sắp tới hạn;
- đang chọn mời;
- đang chọn từ chối;
- đã mời;
- đã từ chối;
- hết hạn;
- có nhãn;
- đã học an toàn.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- H05 dùng lại logic danh sách của H04 (`app/hr/page.tsx`), chỉ khác bộ lọc theo tin. Không viết thuật toán xếp hạng thứ hai.
- Quyết định của HR đi qua `decide` trong store để N11 thấy ngay.
- Lý do từ chối chỉ từ `REJECT_REASONS`.
- Chữ mới thêm vào `lib/hr-i18n.ts` (Nhật, Anh).

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/store.ts` | Code | `useApp`, `decide`, `decideMany`, `deadlineOf`, `isExpired`, `displayStatus`, `fmtLeft`, `INTERVIEW_SLOTS`; cài đặt `deadlineH`, `reminderH`, `threshold` |
| `lib/scoring.ts` | Code | `scoreMatch`, `fitOf`, `DEFAULT_WEIGHTS` |
| `lib/hire.ts` | Code | `hireProgress`, `batchEligible`, `needsBatch` |
| `lib/labels.ts` | Code | `REJECT_REASONS` |
| `lib/data.ts` | Code | `SEED_CANDIDATES`, `KEY_JOB_ID`, `JOBS`, `HIRE_PLAN` |
| `app/hr/page.tsx`, `app/hr/candidates/[id]/page.tsx`, `components/hr/HirePlan.tsx` | Code | Màn đang có |
| L2 | Luồng | Hồ sơ và cờ `flagged` khi gửi |
| L3 | Luồng | N11 hiện quyết định; N13 đổi trạng thái học an toàn |
| L6 | Luồng | Trạng thái tin cho H05 |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **HR không thấy số thẻ cư trú, số My Number, số tài khoản** (LC-05). Chỉ thấy trạng thái "đã kiểm", "đã khai", "thu sau khi nhận".
- [x] **Lọc visa trước khi HR thấy** (LC-01). Tránh nhận người không được phép làm ngành đó.
- [x] **Lý do từ chối có sẵn và nhẹ nhàng** (LC-11). Không có ô viết tự do, để tránh lời lẽ phân biệt.
- [x] **Đào tạo an toàn Điều 59:** HR thấy trạng thái, nhưng nghĩa vụ đào tạo vẫn là của nhà máy.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L7-Q1 | Ngưỡng "Rất phù hợp" là 80 hay 85 (cùng 00-chung Q7) | PO team 7 | Chưa có | Mở |
| L7-Q2 | Có bước nhập kết quả phỏng vấn riêng không (cùng L3-Q1) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| HR chỉ mời người xếp đầu, bỏ qua người có nhãn dù hợp | Trung bình | Trung bình | Phân tích điểm và lý do rõ; nhãn chỉ để biết, không để chặn |
| HR không quyết kịp khi hồ sơ dồn | Cao | Cao | Lời nhắc trước hạn; mời theo nhóm |
| Lý do có sẵn quá ít, HR chọn "lý do khác" quá nhiều | Trung bình | Thấp | Xem lại danh sách lý do sau buổi thử với HR |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L2](L2-tim-viec-ung-tuyen.md), [L3](L3-theo-doi-nhan-viec-ung-luong.md), [L6](L6-hr-dang-tin.md).
- `Team 7 - Milestone 2 - Progress Report.md` (24 giờ, nhắc trước 4 giờ, các trạng thái).

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| HR viết lý do từ chối tự do | Dễ có lời lẽ khó nghe hoặc phân biệt (LC-11) | Khi có kiểm tự động lời lẽ |
| Cho HR thấy người sai visa để tự quyết | Nhận nhầm là phạm luật | — |
| Không có hạn trả lời | Mất lời hứa 24 giờ với người lao động | — |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L7 · HR xử lý hồ sơ trong 24 giờ"
prd_version: "0.1"
status: "Bản nháp"
screens: [H04, H05, H06]

execution_order:
  - giai_doan_1: [L7-R01, L7-R02, L7-R03, L7-R04, L7-R05]
  - giai_doan_2: [L7-R06, L7-R07, L7-R08]
  - giai_doan_3_nen_co: [L7-R09, L7-R10]

hard_constraints:
  - "HR không thấy hồ sơ sai visa (LC-01)"
  - "Không hiện số thẻ cư trú, số My Number, số tài khoản (LC-05)"
  - "Quá hạn thì tự đóng; không mời hay từ chối được nữa (LC-07)"
  - "Lý do từ chối chỉ từ danh sách có sẵn, không có ô tự do (LC-11)"
  - "Mọi chữ mới có đủ tiếng Nhật và tiếng Anh (LC-08)"
  - "H05 dùng lại logic danh sách của H04"

undecided_do_not_infer:
  - "Ngưỡng Rất phù hợp 80 hay 85 (L7-Q1)"
  - "Bước nhập kết quả phỏng vấn (L7-Q2)"

ask_before_proceeding:
  - "Thêm hoặc đổi lý do từ chối"
  - "Đổi cách xếp hạng"

definition_of_done:
  - "Mọi dòng MUST ở §6 của H04, H06 đạt, chấm theo 00-chung §5.4"
  - "H05 đã dựng thì mọi dòng MUST của H05 đạt"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "Quyết định ở H06 hiện đúng ở N11"
  - "Không vi phạm LC-01, LC-05, LC-07, LC-08, LC-11, LC-12"
```
