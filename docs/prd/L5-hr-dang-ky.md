# PRD L5 · HR đăng ký và xác minh công ty

## 0. Đọc trước khi vào nội dung

**PRD này giải quyết vấn đề gì:** HR của một nhà máy tự đăng ký công ty trong vài phút: nhập số pháp nhân, khai nhà máy và người liên hệ. KINTRA xác minh xong thì tin của họ mới được lên. Nhờ vậy người lao động chỉ thấy nhà máy có thật.

**Trạng thái:** Bản nháp · v0.1 · 2026-12-20 · Màn HR của KINTRA
Người chốt: chưa có (PO team 7) · Ngày chốt: chưa có
→ Đây là bản nháp: dùng để dựng và QC thử, chưa phải căn cứ cuối.

**Vì sao có PRD này:** Sơ đồ team có nhánh "HR onboarding". Prototype hiện vào thẳng trang HR với tài khoản mẫu (Sato, Mikawa Precision), chưa có bước đăng ký. Nhãn "KINTRA đã xác minh" ở N07 cần một quy trình xác minh đứng sau nó.

**Yêu cầu gốc (nguyên văn):**
> Liệt kê chi tiết mỗi màn cần có những thông tin gì, Viết PRD cho từng luồng, AC và thông tin cần có sẽ giúp AI QC lại màn hình đó đã đủ ổn chưa.

**Ai đọc phần nào:**

| Ai | Đọc bắt buộc | Bỏ qua được | Đọc xong làm gì |
|---|---|---|---|
| Người code prototype | §0B, §5, §6, §7, §12 | §1, §3, §11 | Dựng mới H01 |
| AI QC | §0, §5, §6, và [00-chung](00-chung.md) §4–§5 | §1–§4, §11 | Chấm H01 theo mẫu báo cáo ở 00-chung §5.5 |
| Không cần đọc: designer, giám khảo | — | — | Đọc `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md` |

**Đọc xong thì làm được gì:** biết H01 có những bước nào, mỗi bước cần thông tin gì, và các trạng thái xác minh hiện ra sao.

**Phần chưa quyết:**
- Ai xác minh công ty, mất bao lâu. Prototype giả lập 2 phút (00-chung Q5).
- Mức phí giới thiệu và chính sách hoàn phí. Màn ghi "minh hoạ" (00-chung Q1, Q4).
- Bảng phí và chính sách hoàn phí phải công bố cho HR theo luật Nhật thế nào (00-chung Q4).

→ Không tự suy diễn phần này, hỏi PO.

**Luật chung áp dụng** (định nghĩa ở [00-chung §4](00-chung.md)):
- LC-08: ngôn ngữ (HR dùng Nhật, Anh)
- LC-12: dữ liệu giả lập phải ghi rõ

---

## 0B. Tóm tắt 30 giây

H01 có 3 bước:
1. Số pháp nhân 13 chữ số. Máy tra (mô phỏng) rồi tự điền tên công ty và địa chỉ; không tìm thấy thì nhập tay.
2. Các nhà máy: tên, thành phố ở Aichi, ngành, có ký túc xá không.
3. Người liên hệ, ngôn ngữ làm việc (Nhật hoặc Anh), đồng ý điều khoản và bảng phí.

Gửi xong thì công ty ở trạng thái "Đang xác minh". Trong lúc chờ, HR soạn tin được nhưng chỉ lưu nháp. Sau khoảng 2 phút giả lập, công ty thành "KINTRA đã xác minh" và đăng tin được.

---

## 1. Bối cảnh và vấn đề

### 1.1 Bối cảnh
Nhà máy ở Aichi đang thiếu người, phải trả agency thêm 25–35% trên mỗi giờ lương (PH1). KINTRA thu phí theo người được nhận, rẻ hơn agency. Muốn HR dùng thì bước vào phải nhanh. Muốn người lao động tin thì công ty phải có thật.

### 1.2 Vấn đề
> **HR muốn đăng tin tuyển ngay, nhưng nếu đăng ký dài và giấy tờ nhiều thì họ quay về agency. Còn nếu không xác minh thì người lao động gặp công ty ma.**

### 1.3 Nguyên nhân

| # | Nguyên nhân | Bằng chứng | Độ chắc |
|---|---|---|---|
| 1 | HR quen gọi agency một cuộc là xong | Milestone 1, PH1 | Trung bình |
| 2 | Người lao động sợ lừa đảo khi xin việc qua mạng | Giả thuyết | Thấp |
| 3 | Số pháp nhân ở Nhật tra được công khai, nên tự điền được phần lớn thông tin | Kiến thức chung về 法人番号, chưa kiểm cách tra thật | Trung bình |

---

## 2. Mục tiêu và ngoài phạm vi

### 2.1 Mục tiêu
- **Cho KINTRA:** mọi công ty đăng tin đều có số pháp nhân, có ít nhất 1 nhà máy, có người liên hệ, và đã đồng ý bảng phí.
- **Cho HR:**
  - đăng ký trong vài phút, không phải gửi giấy;
  - biết khi nào được đăng tin;
  - soạn tin được ngay trong lúc chờ.

### 2.2 Ngoài phạm vi
- Tra cứu số pháp nhân thật.
- Đăng nhập HR (mật khẩu, đăng nhập một lần của công ty).
- Nhiều người HR trong một công ty, phân quyền.
- Màn cho đội vận hành KINTRA duyệt hồ sơ công ty. Prototype giả lập việc duyệt.

---

## 3. Người dùng

| | Chi tiết |
|---|---|
| Người dùng chính | HR nhà máy ở Aichi, đọc tiếng Nhật, dùng máy tính. Người mẫu: Sato (xem [00-chung §3.1](00-chung.md)) |
| Họ đang làm gì thay thế | Ký hợp đồng với agency, đăng 求人票 lên Hello Work |
| Mức đau | Trung bình |

---

## 4. Hành trình

### 4.1 Hiện tại
Gọi agency → ký hợp đồng → chờ agency gửi người → trả thêm 25–35% trên mỗi giờ lương.

### 4.2 Mong muốn
1. Mở H01.
2. Bước 1: số pháp nhân, máy tự điền.
3. Bước 2: thêm nhà máy.
4. Bước 3: người liên hệ, đồng ý điều khoản và bảng phí.
5. Gửi xong thì sang H02 với trạng thái "Đang xác minh". Soạn tin nháp ở H03 được.
6. Khoảng 2 phút sau (giả lập), công ty thành "KINTRA đã xác minh". Gửi tin đi duyệt được (L6).

### 4.3 Lối vào
- Link "Đăng ký doanh nghiệp" ở khu vực HR, dành cho công ty chưa có tài khoản.
- Gõ thẳng `/hr/signup`.
- Link trong bảng Demo (mới, xem L5-R08).

---

## 5. Yêu cầu và tiêu chí nghiệm thu (AC)

### 5.1 Giai đoạn 1: đăng ký

**[MUST] L5-R01 · Bước 1: số pháp nhân**
- AC:
  - [ ] L5-R01.a Khi mở H01, thì thấy tiến độ 3 bước (số pháp nhân → nhà máy → người liên hệ), và đang ở bước 1.
  - [ ] L5-R01.b Khi ở bước 1, thì có ô số pháp nhân (法人番号), kèm giải thích: 13 chữ số do Cục Thuế Nhật cấp, ai cũng tra được.
  - [ ] L5-R01.c Khi nhập chưa đủ 13 chữ số, hoặc có ký tự không phải số, thì thấy lỗi ngay và chưa đi tiếp được.
  - [ ] L5-R01.d Khi nhập đủ 13 chữ số, thì máy tra (ghi "mô phỏng") và tự điền tên công ty (tiếng Nhật) cùng địa chỉ trụ sở. HR sửa được.
  - [ ] L5-R01.e Khi tra không thấy, thì thấy câu báo, và nhập tay tên công ty, địa chỉ được.
- Phụ thuộc: không có.
- Ghi chú cho người code: dữ liệu tra cứu là bảng mẫu nhỏ. Có ít nhất một số tra ra Mikawa Precision (三河精密工業), và một số không tra ra.

**[MUST] L5-R02 · Bước 2: nhà máy**
- AC:
  - [ ] L5-R02.a Khi ở bước 2, thì mỗi nhà máy có:
    - tên nhà máy;
    - thành phố, chọn trong 18 thành phố của Aichi;
    - ngành: sản xuất hoặc thực phẩm;
    - có ký túc xá không, nếu có thì giá mỗi tháng.
  - [ ] L5-R02.b Khi bấm thêm hoặc xoá, thì thêm hoặc xoá được nhà máy. Phải có ít nhất 1 nhà máy mới đi tiếp được.
  - [ ] L5-R02.c Khi chọn ngành, thì thấy giải thích: ngành quyết định tư cách lưu trú nào được nhận (dùng khi đăng tin, L6-R04).
- Phụ thuộc: L5-R01.
- Ghi chú cho người code: thành phố từ `CITIES`, ngành theo `Job.field` (`mfg`, `food`).

**[MUST] L5-R03 · Bước 3: người liên hệ, điều khoản, bảng phí**
- AC:
  - [ ] L5-R03.a Khi ở bước 3, thì nhập được họ tên, chức vụ, email công việc, số điện thoại, và chọn ngôn ngữ làm việc (日本語 hoặc English). Thiếu mục bắt buộc hoặc email sai định dạng thì báo lỗi.
  - [ ] L5-R03.b Khi xem bảng phí giới thiệu, thì có:
    - phí tính theo người được nhận, chỉ trả khi có người được nhận;
    - mức phí ghi "minh hoạ";
    - chính sách hoàn phí khi người được nhận nghỉ sớm, ghi "minh hoạ".
  - [ ] L5-R03.c Khi xem bảng phí, thì thấy gói Tuyển nhanh là tuỳ chọn, chọn sau được ở H07, và không thay phí giới thiệu.
  - [ ] L5-R03.d Khi chưa đánh dấu đồng ý điều khoản, chính sách bảo mật và bảng phí, thì chưa gửi được.
  - [ ] L5-R03.e Khi gửi đăng ký, thì sang H02, thấy trạng thái công ty "Đang xác minh".
- Phụ thuộc: L5-R02.

### 5.2 Giai đoạn 2: xác minh

**[MUST] L5-R04 · Đang xác minh và đã xác minh**
- AC:
  - [ ] L5-R04.a Khi công ty đang xác minh, thì thấy:
    - KINTRA đang kiểm gì: số pháp nhân, địa chỉ nhà máy, người liên hệ;
    - mất bao lâu: prototype 2 phút, ghi "mô phỏng";
    - trong lúc chờ làm được gì: soạn tin nháp.
  - [ ] L5-R04.b Khi qua khoảng 2 phút theo đồng hồ giả lập (tăng "Tốc độ thời gian" trong bảng Demo để nhanh hơn), thì công ty thành "KINTRA đã xác minh", có lời báo, và có lối đăng tin đầu tiên (H03).
  - [ ] L5-R04.c Khi công ty đã xác minh, thì tin của công ty này khi lên N07 có nhãn "KINTRA đã xác minh".
- Phụ thuộc: L5-R03.

**[MUST] L5-R05 · Trong lúc chờ chỉ lưu nháp**
- AC:
  - [ ] L5-R05.a Khi công ty đang xác minh, thì vào H03 soạn tin được và lưu nháp được.
  - [ ] L5-R05.b Khi công ty đang xác minh, thì nút gửi duyệt ở H03 bị khoá, kèm lý do "công ty đang được xác minh".
  - [ ] L5-R05.c Khi công ty vừa được xác minh, thì nút gửi duyệt mở ra, không cần tải lại trang.
- Phụ thuộc: L5-R04, L6-R10.

**[SHOULD] L5-R06 · Xác minh chưa qua**
- AC:
  - [ ] L5-R06.a Khi chọn "Kết quả xác minh: Cần bổ sung" trong bảng Demo, thì công ty ở trạng thái "Cần bổ sung", có lý do (ví dụ địa chỉ nhà máy chưa khớp), và lối sửa đúng bước đó.
  - [ ] L5-R06.b Khi sửa xong và gửi lại, thì công ty quay về "Đang xác minh".
- Phụ thuộc: L5-R04.

**[SHOULD] L5-R07 · Lưu dở**
- AC:
  - [ ] L5-R07.a Khi rời H01 giữa chừng rồi quay lại, thì dữ liệu đã nhập vẫn còn, và đang ở đúng bước đã dừng.
- Phụ thuộc: L5-R01.

**[SHOULD] L5-R08 · Lối kiểm trong bảng Demo**
- AC:
  - [ ] L5-R08.a Khi mở bảng Demo, thì có link mở H01 ở trạng thái trống, và lựa chọn kết quả xác minh (Đạt, Cần bổ sung).
  - [ ] L5-R08.b Khi reset dữ liệu demo, thì công ty mẫu Mikawa Precision vẫn ở trạng thái đã xác minh, để không phá các luồng L6–L8.
- Phụ thuộc: L5-R04.

**[WON'T] L5-R09 · Không làm lần này:** tra cứu số pháp nhân thật, đăng nhập HR, nhiều tài khoản HR trong một công ty, màn duyệt của đội KINTRA.

---

## 6. Thông tin bắt buộc trên từng màn

> Bảng chỉ nói màn phải có dữ liệu gì, không nói màn trông thế nào. Cột "Mức" tính trong phạm vi màn đó (cách chấm ở 00-chung §5.4). Chữ trên màn là tiếng Nhật hoặc tiếng Anh; bảng mô tả nội dung bằng tiếng Việt.

### H01 · Đăng ký HR (màn mới)
- **Route:** `/hr/signup` · **Tình trạng:** Mới · **Ngôn ngữ:** Nhật, Anh · **Mức của màn:** MUST
- **Cách mở để kiểm:**
  1. Mở `/hr/signup`. Chưa dựng thì ghi "Chưa có màn" và bỏ qua các mã H01.
  2. Bước 1: nhập "12345" để thấy lỗi định dạng; nhập số mẫu tra ra Mikawa; nhập một số 13 chữ số không có trong bảng mẫu để thấy trường hợp nhập tay.
  3. Bước 2: thêm 2 nhà máy, xoá 1 nhà máy.
  4. Bước 3: bỏ trống email để thấy lỗi; chưa tích đồng ý để thấy nút khoá.
  5. Gửi, rồi tăng "Tốc độ thời gian" trong bảng Demo để thấy trạng thái đã xác minh.
  6. Đổi "Ngôn ngữ HR" sang tiếng Anh, kiểm lại các dòng MUST.

| Mã | Thông tin phải có | Mức | Lấy từ đâu | Luật / AC |
|---|---|---|---|---|
| H01.1 | Tiến độ 3 bước, bước đang làm | MUST | — | L5-R01.a |
| H01.2 | Ô số pháp nhân (法人番号), giải thích 13 chữ số, Cục Thuế cấp, tra công khai | MUST | Chữ cố định | L5-R01.b |
| H01.3 | Lỗi định dạng số pháp nhân | MUST | — | L5-R01.c |
| H01.4 | Kết quả tra: tên công ty tiếng Nhật, địa chỉ trụ sở, ghi "mô phỏng", sửa được | MUST | Bảng tra mẫu (mới) | L5-R01.d, LC-12 |
| H01.5 | Tra không thấy: câu báo, ô nhập tay tên và địa chỉ | MUST | — | L5-R01.e |
| H01.6 | Mỗi nhà máy: tên, thành phố ở Aichi, ngành, ký túc xá (có hay không, giá/tháng); thêm, xoá; ít nhất 1 | MUST | `CITIES`, `Job.field` | L5-R02.a, L5-R02.b |
| H01.7 | Giải thích ngành quyết định tư cách lưu trú được nhận | SHOULD | Chữ cố định | L5-R02.c |
| H01.8 | Người liên hệ: họ tên, chức vụ, email, số điện thoại, ngôn ngữ làm việc; lỗi khi thiếu hoặc sai | MUST | — | L5-R03.a |
| H01.9 | Bảng phí: theo người được nhận, chỉ trả khi có người; mức phí và chính sách hoàn phí ghi "minh hoạ" | MUST | Chưa có (00-chung Q1, Q4) | L5-R03.b, LC-12 |
| H01.10 | Gói Tuyển nhanh là tuỳ chọn, chọn sau ở H07, không thay phí giới thiệu | SHOULD | Chữ cố định | L5-R03.c |
| H01.11 | Đồng ý điều khoản, chính sách bảo mật, bảng phí; chưa đồng ý thì chưa gửi được | MUST | — | L5-R03.d |
| H01.12 | Đang xác minh: kiểm gì, mất bao lâu ("mô phỏng"), trong lúc chờ soạn tin nháp được | MUST | Trạng thái công ty (mới) | L5-R04.a |
| H01.13 | Đã xác minh: nhãn "KINTRA đã xác minh", lời báo, lối đăng tin đầu tiên | MUST | Trạng thái công ty (mới) | L5-R04.b |
| H01.14 | Cần bổ sung: lý do, lối sửa đúng bước | SHOULD | Bảng Demo | L5-R06 |

**Trạng thái phải có:**
- trống;
- lỗi số pháp nhân;
- tra ra công ty;
- tra không thấy;
- nhiều nhà máy;
- thiếu thông tin người liên hệ;
- chưa đồng ý;
- đang xác minh;
- đã xác minh;
- cần bổ sung.

---

## 7. Dữ liệu và ràng buộc kỹ thuật

### 7.1 Ràng buộc
- Thêm dữ liệu công ty vào store: số pháp nhân, tên, địa chỉ, danh sách nhà máy, người liên hệ, ngôn ngữ, trạng thái xác minh (đang xác minh, đã xác minh, cần bổ sung), thời điểm gửi.
- Công ty mẫu Mikawa Precision có sẵn ở trạng thái đã xác minh. Không làm hỏng `/hr` và `/hr/candidates/a-c3` đang chạy.
- Đồng hồ xác minh dùng `simNow` (cùng tốc độ thời gian với bảng Demo).
- Không gửi dữ liệu ra ngoài.
- Chữ mới thêm vào `lib/hr-i18n.ts`, đủ tiếng Nhật và tiếng Anh.

### 7.2 Phụ thuộc

| Phụ thuộc | Loại | Dùng gì |
|---|---|---|
| `lib/data.ts` | Code | `CITIES`, kiểu `Job.field` |
| `lib/store.ts` | Code | `useApp`, `simNow`, cài đặt tốc độ thời gian |
| `lib/hr-i18n.ts` | Code | Chữ tiếng Nhật, tiếng Anh |
| `app/hr/layout.tsx` | Code | Khung trang HR, menu |
| L6 | Luồng | H02, H03 đọc trạng thái xác minh để khoá hoặc mở việc gửi duyệt |
| L8 | Luồng | Bảng phí và gói Tuyển nhanh |

---

## 8. Pháp lý và dữ liệu cá nhân

- [x] **Có dữ liệu cá nhân của người liên hệ:** họ tên, email, số điện thoại. Cần chính sách bảo mật.
- [x] **Bảng phí và chính sách hoàn phí:** KINTRA là dịch vụ giới thiệu việc làm có thu phí từ nhà máy. Cách công bố phí theo luật Nhật chưa kiểm (00-chung Q4).
- [x] **Số pháp nhân là thông tin công khai.** Tra cứu trong prototype chỉ là mô phỏng.

---

## 9. Phát hành

Không áp dụng: đây là prototype cho bài thi, không phát hành thật.

---

## 10. Câu hỏi mở và rủi ro

### 10.1 Câu hỏi mở

| # | Câu hỏi | Người quyết | Hạn | Trạng thái |
|---|---|---|---|---|
| L5-Q1 | Ai xác minh công ty, mất bao lâu (cùng 00-chung Q5) | PO team 7 | Chưa có | Mở |
| L5-Q2 | Mức phí giới thiệu, chính sách hoàn phí (cùng 00-chung Q1, Q4) | PO team 7 | Chưa có | Mở |

### 10.2 Rủi ro

| Rủi ro | Khả năng | Ảnh hưởng | Cách giảm |
|---|---|---|---|
| HR bỏ ngang vì phải chờ xác minh | Trung bình | Trung bình | Cho soạn tin nháp ngay trong lúc chờ |
| Công ty có số pháp nhân thật nhưng nhà máy không có thật | Thấp | Cao | Xác minh cả địa chỉ nhà máy (L5-R04.a) |
| Demo bị hỏng vì công ty mẫu mất trạng thái đã xác minh | Trung bình | Cao | Reset giữ Mikawa đã xác minh (L5-R08.b) |

---

## 11. Phụ lục

### 11.1 Tài liệu liên quan
- [00-chung.md](00-chung.md), [L6](L6-hr-dang-tin.md), [L8](L8-hr-goi-day-tin.md).
- `docs/brainstorm/2026-12-20-tinh-nang-man-hinh-luong.md`, mục màn H1.

### 11.2 Phương án đã loại

| Phương án | Vì sao loại | Khi nào đáng xem lại |
|---|---|---|
| Cho đăng tin công khai ngay, xác minh sau | Người lao động có thể gặp công ty chưa kiểm | Khi việc xác minh thật nhanh tới mức không cần chờ |
| Bắt tải giấy đăng ký kinh doanh | Chậm; số pháp nhân đã tra được công khai | Khi cách tra số pháp nhân không đủ tin cậy |

### 11.3 Lịch sử sửa

| Phiên bản | Ngày | Thay đổi | Người viết |
|---|---|---|---|
| 0.1 | 2026-12-20 | Bản nháp đầu | Claude, theo yêu cầu của PO team 7 |

---

## 12. Ghi chú bàn giao cho AI

```yaml
prd: "L5 · HR đăng ký và xác minh công ty"
prd_version: "0.1"
status: "Bản nháp"
screens: [H01]

execution_order:
  - giai_doan_1: [L5-R01, L5-R02, L5-R03]
  - giai_doan_2: [L5-R04, L5-R05]
  - giai_doan_3_nen_co: [L5-R06, L5-R07, L5-R08]

hard_constraints:
  - "Chưa xác minh xong thì không gửi tin đi duyệt được, chỉ lưu nháp"
  - "Tra cứu số pháp nhân, xác minh, phí đều ghi rõ mô phỏng hoặc minh hoạ (LC-12)"
  - "Reset demo vẫn giữ Mikawa Precision ở trạng thái đã xác minh"
  - "Mọi chữ mới có đủ tiếng Nhật và tiếng Anh (LC-08)"

undecided_do_not_infer:
  - "Ai xác minh, mất bao lâu (L5-Q1)"
  - "Mức phí và chính sách hoàn phí (L5-Q2)"

ask_before_proceeding:
  - "Thêm đăng nhập HR"
  - "Đổi số bước hoặc thứ tự bước đăng ký"

definition_of_done:
  - "H01 đã dựng thì mọi dòng MUST ở §6 đạt, chấm theo 00-chung §5.4"
  - "Mọi AC mức MUST ở §5 đạt trên prototype nhánh main"
  - "/hr và /hr/candidates/a-c3 vẫn chạy như trước"
  - "Không vi phạm LC-08, LC-12"
```
