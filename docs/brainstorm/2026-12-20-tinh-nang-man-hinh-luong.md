# KINTRA (ViệcNhanh Aichi): tính năng, màn hình, luồng đi

> **Ngày:** 2026-12-20
> **Dựa trên:** sơ đồ team chốt (Đối tượng · Business · Platform), prototype trên nhánh `main`, báo cáo Milestone 1 và 2.
> **Dùng để:** dựng thêm các màn còn thiếu trong prototype. Mỗi màn mới ở mục 5 ghi đủ các khối, trạng thái, vào từ đâu và đi ra đâu để code tiếp được.
> **Đã chốt với team:** 2 gói trả phí được **cộng thêm** vào phí giới thiệu và phí ứng lương, không thay chúng. **Giữ cả 4** tính năng cũ: quét thẻ cư trú, học an toàn, ứng lương, báo việc qua Zalo.

---

## 1. Đọc nhanh

File này liệt kê tính năng, màn hình và luồng đi cho bản hoàn thiện, để team biết còn thiếu màn nào và nên dựng màn nào trước.

- **Vòng lõi không đổi.** Người lao động có hồ sơ → AI chấm hồ sơ với từng tin tuyển → người lao động ứng tuyển → HR trả lời trong 24 giờ. Phía người lao động, prototype đã chạy trọn vòng này.
- **Sơ đồ mới thêm 4 mảng chưa có màn nào:** HR đăng ký tài khoản, HR quản lý tin tuyển dụng, gói AI cho người lao động, gói đẩy tin cho HR.
- **3 chỗ tao đề nghị team sửa trong sơ đồ:**
  1. **Gói AI của người lao động không được thu tiền cho việc giới thiệu việc làm.** Luật Nhật cấm bên giới thiệu việc thu tiền người tìm việc cho việc đó. Ngoại lệ chỉ có nghệ sĩ, người mẫu và quản lý lương cao, còn công nhân nhà máy thì không. Vì vậy gói này phải bán thứ khác, như học, ôn thi, giấy tờ (mục 4.1).
  2. **Tin trả tiền của HR không được qua mặt bộ lọc visa và mức phù hợp.** Tin trả tiền chỉ được lên đầu *trong cùng một mức phù hợp* và luôn có nhãn "Tài trợ" (mục 4.2). Không giữ luật này thì lời hứa "AI chấm công bằng" mất giá trị.
  3. **Sơ đồ đang dừng ở bước "AI matching".** Còn thiếu đoạn *được nhận → ngày đi làm đầu tiên → chấm công → ứng lương*. Chính đoạn này nối 3 tính năng team vừa quyết giữ (học an toàn, ứng lương, báo việc qua Zalo). Bằng chứng: màn Ví ứng lương hiện không có đường vào, chỉ mở được từ bảng Demo.
- **Thứ tự dựng tao khuyên:** HR đăng tin bằng AI → HR quản lý tin và hồ sơ theo tin → HR đăng ký → người lao động: Chuẩn bị ngày 1 → 2 gói trả phí → Bản đồ cơ hội → HR xác nhận ca (chi tiết ở mục 7).

---

## 2. Ba vai trong hệ thống: sơ đồ đang thiếu vai thứ 3

| Vai | Dùng trên | Sơ đồ đã có chưa | Ghi chú |
|---|---|---|---|
| Người lao động | Điện thoại, tiếng Việt (có thêm EN, JA) | Có | Vào từ Zalo hoặc link |
| HR / Nhà máy | Máy tính, tiếng Nhật (có thêm EN) | Có | HR là người Nhật, không đọc tiếng Việt |
| Vận hành KINTRA | Nội bộ | **Chưa** | Gắn huy hiệu "KINTRA đã xác minh" cho công ty, duyệt tin trước khi lên, xử lý khiếu nại |

Prototype **không cần màn** cho vai thứ 3, chỉ cần giả lập (ví dụ "Tin được duyệt sau 2 phút"). Nhưng sơ đồ nên vẽ vai này ra, vì huy hiệu "đã xác minh" là thứ người lao động tin nhất. Trong phỏng vấn, Tuấn Anh nói anh tin một dịch vụ khi công ty có địa chỉ rõ ràng.

---

## 3. Bản đồ tính năng: chính và phụ

- **Chính:** thiếu nó thì vòng lõi gãy. Phải demo chạy được.
- **Phụ:** làm vòng lõi tốt hơn, giữ chân người dùng, hoặc kiếm tiền. Có màn minh hoạ là đủ.
- **Để sau:** ghi lại, chưa dựng.

Hai gói trả phí xếp vào **Phụ · kiếm tiền**. Với người dùng, chúng không nằm trên vòng lõi. Với bài thi, chúng là câu trả lời cho câu hỏi "kiếm tiền thế nào", nên vẫn cần có màn.

Cột "Vì sao" nối về 6 phát hiện (PH) trong báo cáo Milestone 1:

| Mã | Phát hiện |
|---|---|
| PH0 | Đổi việc mất khoảng 2 tháng không có lương, phải quẹt thẻ hoặc vay bạn |
| PH1 | Nhà máy ở Aichi thiếu người (1,5–2 chỗ cho 1 người tìm việc), đang trả agency 25–35% |
| PH2 | Muốn đi làm trong 48 giờ thì nút thắt là visa, không phải ghép người với việc |
| PH3 | Đăng ký bằng tin nhắn tự do thì thiếu dữ liệu có cấu trúc mà HR Nhật cần |
| PH4 | Không học an toàn và không đọc được biển báo nên người mới hay nghỉ ngay tuần đầu |
| PH5 | Ứng lương phải là ứng phần lương đã làm. Nếu làm như cho vay thì phạm luật cho vay |

### 3.1 Người lao động

| # | Tính năng | Loại | Vì sao | Prototype |
|---|---|---|---|---|
| 1 | Xem việc khi chưa đăng nhập (chỉ xem, mức phù hợp bị làm mờ) | Chính | Cho xem trước rồi mới hỏi thông tin, người ta bớt ngại | Có (nhánh main) |
| 2 | Đăng nhập bằng Zalo hoặc số điện thoại | Chính | PH3 | Có |
| 3 | Onboarding 3 câu + quét thẻ cư trú, visa sai thì chặn | Chính | PH2, PH3 | Có |
| 4 | AI dựng hồ sơ, chấm mức phù hợp với từng tin, kèm lý do ✓ ✗ | Chính | PH1 | Có |
| 5 | Lương thực nhận gói trong một con số (đã trừ thuế, bảo hiểm, ký túc xá) | Chính | PH0 | Có |
| 6 | Ứng tuyển + trả lời câu hỏi thêm của nhà máy | Chính | PH1 | Có |
| 7 | Theo dõi hồ sơ đã gửi: đồng hồ 24 giờ, kết quả, 3 việc thay thế khi quá hạn | Chính | PH1 | Có |
| 8 | Nâng hồ sơ cho đúng một việc, AI chấm lại | Phụ | PH1 | Có |
| 9 | **Bản đồ cơ hội:** sau onboarding, AI nói kiểu "thêm chứng chỉ xe nâng thì mở thêm 9 việc" | Phụ | PH1 | **Mới** |
| 10 | Hỏi trợ lý AI | Phụ | PH3 | Có |
| 11 | Hỏi senpai ẩn danh (người Việt đang làm ở chính nhà máy đó) | Phụ | PH0 | Có |
| 12 | Báo việc hợp qua Zalo | Phụ | PH3 | Có |
| 13 | **Chuẩn bị ngày 1:** nhận việc → giấy tờ mang theo → học an toàn → lịch ngày đầu | Phụ | PH2, PH4 | **Mới** |
| 14 | Học an toàn (biển báo Kanji, quy tắc 5S) | Phụ | PH4 | Có |
| 15 | Ứng lương trên ca đã làm | Phụ | PH0, PH5 | Có, nhưng **chưa có đường vào** |
| 16 | **Gói KINTRA Plus** (gói AI trả phí) + màn **Học & ôn thi** | Phụ · kiếm tiền | PH1 | **Mới** |

**Để sau:** đánh giá nhà máy sau 30 ngày làm (thêm dữ liệu cho phần senpai) · chat với HR có dịch tự động · đăng nhập LINE cho người không phải người Việt · giới thiệu bạn bè (xem lưu ý ở mục 8).

### 3.2 HR / Nhà máy

| # | Tính năng | Loại | Vì sao | Prototype |
|---|---|---|---|---|
| 1 | **Đăng ký + xác minh công ty** (nhập số pháp nhân, hệ thống tự điền) | Chính | Có nhà máy thật thì mới có tin. Huy hiệu "đã xác minh" làm người lao động tin | **Mới** |
| 2 | **Đăng tin bằng AI** (dán JD tiếng Nhật hoặc tải phiếu tuyển dụng, AI tự điền form) | Chính | AI chỉ chấm được khi tin có cấu trúc (PH3). HR Nhật khỏi phải học một form mới | **Mới** |
| 3 | **Quản lý tin tuyển dụng** (danh sách tin, trạng thái, số chỗ, hồ sơ mới) | Chính | Có trong sơ đồ team. Prototype hiện chỉ có 1 tin chính | **Mới** |
| 4 | Hồ sơ theo từng tin: xếp theo mức phù hợp, người sai visa đã bị loại sẵn | Chính | PH1, PH2 | Có, nhưng đang gộp chung, chưa tách theo tin |
| 5 | Nhận / từ chối có lý do / mời phỏng vấn lẻ hoặc theo nhóm, trong 24 giờ | Chính | PH1 | Có |
| 6 | **Dự báo nguồn ứng viên** trước khi đăng + gợi ý nới yêu cầu | Phụ | Giống màn "Nâng hồ sơ" nhưng cho HR: "hạ JLPT N3 xuống N4 thì có thêm 22 người Rất phù hợp" | **Mới** |
| 7 | Kế hoạch tuyển (300 người trong tuần đầu) | Phụ | Nhà máy mới cần tuyển dồn một lúc (PH1) | Có |
| 8 | **Gói Tuyển nhanh** (đẩy tin, gửi lời mời qua Zalo, nhãn Tuyển gấp) | Phụ · kiếm tiền | Nhà máy thiếu người phù hợp, chứ không thiếu chỗ đăng tin | **Mới** |
| 9 | **Xác nhận ca đã làm** | Phụ | Không có bước này thì "ứng lương trên ca đã làm" không có căn cứ (PH5) | **Mới** |
| 10 | **Gói & thanh toán** (phí giới thiệu theo từng người + gói tháng) | Phụ | Cho HR thấy rẻ hơn thuê qua agency (PH1) | **Mới** |

**Để sau:** mời đồng nghiệp HR và phân quyền · nối với máy chấm công thật · báo cáo tỉ lệ ở lại chi tiết.

---

## 4. Hai gói trả phí: bán cái gì

### 4.1 Gói AI cho người lao động, tạm gọi "KINTRA Plus"

**Ràng buộc luật (cần người hiểu luật Nhật kiểm lại).** Luật An định Việc làm của Nhật (職業安定法) cấm bên giới thiệu việc có thu phí lấy tiền của người tìm việc *cho việc giới thiệu việc làm*, dưới bất kỳ tên gọi nào. Ngoại lệ chỉ dành cho nghệ sĩ, người mẫu và quản lý có lương cao. Công nhân nhà máy không thuộc ngoại lệ nào.

Từ đó ra 2 hệ quả:

- Mọi thứ thuộc về "tìm việc và được nhận" phải **miễn phí**: xem việc, AI chấm, ứng tuyển, theo dõi hồ sơ, học an toàn, báo việc qua Zalo.
- Plus bán thứ giúp người lao động **tự nâng mình lên**, tách hẳn khỏi việc giới thiệu:

| Quyền lợi của Plus | Ví dụ người dùng thấy | Gắn vào màn nào |
|---|---|---|
| Học và ôn thi chứng chỉ, từ vựng nhà máy, JLPT N4 | "Ôn chứng chỉ xe nâng: 12 bài, 240 câu luyện" | Nâng hồ sơ, Bản đồ cơ hội |
| Tạo 履歴書 (rirekisho, CV theo mẫu Nhật) từ câu trả lời tiếng Việt, tải PDF về | "Tạo CV tiếng Nhật" | Hồ sơ của tôi |
| Luyện nói tiếng Nhật cho phỏng vấn (luyện chung, không gắn với một việc cụ thể) | Ghi âm, AI chấm phát âm và gợi ý câu nói | Hồ sơ của tôi |
| Soi phiếu lương: chụp phiếu lương, AI giải thích từng khoản bị trừ và so với con số đã hứa | "Tháng này có khoản trừ ¥3.200 lạ" | Sau khi đi làm |
| Trợ lý giấy tờ: nhắc hạn thẻ cư trú, danh sách việc cần làm khi đổi tư cách lưu trú | "Thẻ cư trú hết hạn sau 60 ngày" | Hồ sơ của tôi |

**Không bán:** ưu tiên hiển thị hồ sơ với HR, ưu tiên ứng tuyển, "mở khoá" việc tốt. Mấy thứ này vừa đụng luật, vừa phá lời hứa công bằng.

**Ai trả tiền?** Người đổi việc đang có khoảng 2 tháng không lương (PH0), bắt họ trả tiền đúng lúc này là đi ngược nỗi đau chính. Tao khuyên kể theo thứ tự sau:

1. **Nhà máy tặng (câu chuyện chính).** Gói Tuyển nhanh của HR kèm 3 tháng Plus cho người được nhận, coi như phúc lợi nhân viên. Nhà máy được lợi vì người mới học an toàn và tiếng Nhật nên ít nghỉ ngay tuần đầu (PH4).
   *Lưu ý:* không ghi "ứng tuyển là được tặng Plus" lên tin tuyển. Từ 4/2025, luật Nhật cấm bên giới thiệu việc tặng tiền hoặc phiếu quà để lôi kéo người tìm việc. Hãy để nó là phúc lợi *sau khi đã vào làm*.
2. **Người lao động tự mua (phụ).** Dùng thử 1 tháng, sau đó trả theo tháng. Giá do team chốt.

**Chỗ gợi ý Plus xuất hiện:** màn Nâng hồ sơ khi thiếu chứng chỉ · Bản đồ cơ hội · Hồ sơ của tôi (nút tạo CV tiếng Nhật) · sau tháng lương đầu tiên (soi phiếu lương). Mỗi chỗ chỉ là một thẻ nhỏ hoặc một bảng trượt từ dưới lên (bottom sheet), không chặn việc người dùng đang làm.

### 4.2 Gói đẩy tin cho HR, tạm gọi "Tuyển nhanh"

Nhà máy ở Aichi đang thiếu người (PH1). HR không thiếu chỗ đăng tin, cái họ thiếu là **người phù hợp tới nhanh**. Vì vậy gói này bán "tới được nhiều người phù hợp hơn, sớm hơn", chứ không bán "tin to hơn".

| | Cơ bản: miễn phí, trả phí giới thiệu theo từng người được nhận (như cũ) | Tuyển nhanh: trả theo tháng |
|---|---|---|
| Đăng tin, AI điền form, AI chấm | ✓ | ✓ |
| Hồ sơ đã lọc visa, đồng hồ 24 giờ | ✓ | ✓ |
| Tin nổi bật, có nhãn "Tài trợ" | — | ✓ (chỉ trong cùng mức phù hợp) |
| Gửi lời mời qua Zalo tới người "Rất phù hợp" chưa ứng tuyển | — | ✓ (giới hạn số lượt mỗi tháng) |
| Nhãn "Tuyển gấp" + hiện ngày đi làm sớm nhất | — | ✓ |
| Mời phỏng vấn nhóm số lượng lớn | — | ✓ |
| Tặng Plus cho người được nhận | — | ✓ |

**Luật cho tin "Tài trợ"** (nên nói rõ khi thuyết trình):

- Không bao giờ hiện cho người sai visa.
- Chỉ được đẩy lên đầu **trong cùng mức phù hợp**. Tin Tài trợ ở mức "Có thể phù hợp" không bao giờ nằm trên tin thường ở mức "Rất phù hợp".
- Luôn có nhãn "Tài trợ" mà người dùng nhìn thấy được.

**Giá:** team chốt. Nên neo theo câu "một tháng Tuyển nhanh rẻ hơn tiền agency cho một người".

---

## 5. Màn hình

### 5.1 Màn đã có: giữ lại, sửa nhẹ (route theo nhánh `main`)

| Màn | Route | Sửa gì |
|---|---|---|
| Danh sách việc | `/worker/jobs` | Thêm thẻ Bản đồ cơ hội ở đầu trang. Tin Tài trợ / Tuyển gấp xếp theo luật ở mục 4.2 |
| Chi tiết việc | `/worker/jobs/[id]` | Thêm nhãn Tài trợ / Tuyển gấp. Với khách chưa đăng nhập: giữ kiểu làm mờ + nút "Đăng nhập để AI chấm" |
| AI đang phân tích | `/worker/analyzing` | Kết thúc bằng Bản đồ cơ hội, thay vì nhảy thẳng vào danh sách việc |
| Nâng hồ sơ | `/worker/improve` | Thiếu chứng chỉ thì hiện thẻ "Học & ôn thi" (Plus) |
| Hồ sơ đã gửi | `/worker/applications` | Hồ sơ được nhận thì có nút "Chuẩn bị ngày 1" |
| Hồ sơ của tôi | `/worker/profile` | Thêm thẻ gói Plus, nút "Tạo CV tiếng Nhật", nhắc hạn thẻ cư trú |
| Học an toàn | `/worker/safety` | Mở từ Chuẩn bị ngày 1, và báo % đã học ngược về đó |
| Ví ứng lương | `/worker/wallet` | Hiện chưa có đường vào. Mở từ Chuẩn bị ngày 1 khi ca đầu tiên đã được xác nhận |
| HR tổng quan | `/hr` | Đổi thành trang Tổng quan, thêm thanh menu bên trái (mục 5.3) |
| HR chi tiết ứng viên | `/hr/candidates/[id]` | Giữ nguyên. Thêm dòng "ứng tuyển tin nào" và link về trang hồ sơ theo tin |

### 5.2 Màn mới phía người lao động

#### W1 · Bản đồ cơ hội
Đây là một khối, không cần route riêng. Đặt ở cuối `/worker/analyzing` và đầu `/worker/jobs`.

- **Để làm gì:** thay vì chỉ nói "bạn thiếu gì cho việc A", nói "bổ sung cái gì thì mở thêm bao nhiêu việc", tính trên toàn bộ hồ sơ.
- **Các khối:**
  1. Số việc theo 3 mức: Rất phù hợp · Có thể phù hợp · Chưa phù hợp.
  2. 2–3 gợi ý, xếp theo số việc mở thêm. Ví dụ: "Chứng chỉ xe nâng: +9 việc", "JLPT N4: +6 việc", "Đồng ý chuyển chỗ ở nếu có ký túc xá: +5 việc".
  3. Mỗi gợi ý có 2 nút: "Tôi đã có" (sửa hồ sơ rồi AI chấm lại) và "Học & ôn thi" (Plus).
- **Dữ liệu:** dùng lại `scoring` đang có. Thêm thử từng chứng chỉ hoặc kỹ năng vào một bản sao hồ sơ, rồi đếm lại số việc ở từng mức.
- **Trạng thái:** hồ sơ đã đủ hết thì hiện "Hồ sơ của bạn đang mở được nhiều việc phù hợp nhất".

#### W2 · Chuẩn bị ngày 1 — `/worker/start?app=<id>`
- **Để làm gì:** nối bước "được nhận" với ngày đi làm đầu tiên, và gom 3 tính năng đang nằm rời (học an toàn, ứng lương, giấy tờ) về một chỗ.
- **Các khối:**
  1. **Thẻ việc đã nhận:** nhà máy, vị trí, ngày bắt đầu **dự kiến** (lấy từ `earliestStart`). Phải ghi chữ "dự kiến", vì đổi tư cách lưu trú mất khoảng 45 ngày. Có nút "Xác nhận nhận việc".
  2. **Danh sách 4 bước, bước nào cũng có trạng thái:**
     - Xác nhận nhận việc.
     - Giấy tờ mang theo ngày 1: thẻ cư trú (đã quét ✓), thẻ My Number (thẻ mã số cá nhân ở Nhật), sổ ngân hàng. App chỉ nhắc mang theo, **không** cho nhập các số này vào.
     - Học an toàn: link tới `/worker/safety`, hiện % đã học.
     - Lịch ngày đầu: giờ có mặt, điểm đón ở ga, ký túc xá, số điện thoại liên hệ, senpai cùng quê nếu có.
  3. **Ô Ứng lương:** bị khoá cho tới khi ca đầu tiên được nhà máy xác nhận, sau đó mở link tới `/worker/wallet`.
- **Vào từ:** `/worker/applications` (hồ sơ được nhận) và tin Zalo "Bạn đã được nhận".
- **Trạng thái:** chưa có việc nào được nhận thì đưa người dùng về danh sách việc.

#### W3 · Gói KINTRA Plus — `/worker/plus`
- **Các khối:** bảng so sánh Miễn phí và Plus (theo bảng ở mục 4.1, ghi rõ dòng "Tìm việc và ứng tuyển luôn miễn phí") → giá (team chốt) → nút "Dùng thử 1 tháng".
- **Trạng thái:** chưa dùng · đang dùng thử · được [tên nhà máy] tặng (kèm ngày hết hạn) · đã hết hạn.
- **Component dùng lại:** một bottom sheet gợi ý Plus, dùng chung cho các chỗ gợi ý ở mục 4.1.

#### W4 · Học & ôn thi (màn Plus để demo) — `/worker/learn?cert=forklift`
- **Vì sao chọn màn này để demo Plus:** nó nằm ngay trên nhánh "Chưa phù hợp → Nâng hồ sơ" của luồng chính, và rõ ràng là dịch vụ học, không dính tới chuyện giới thiệu việc.
- **Các khối:**
  1. Mục tiêu: "Chứng chỉ xe nâng → mở thêm 9 việc".
  2. Lộ trình 3 chặng, mỗi chặng có %: học lý thuyết bằng tiếng Việt · làm câu luyện · đăng ký khoá thi ở Aichi.
  3. Một câu luyện mẫu: chọn đáp án, xem giải thích.
  4. Nút "Tôi đã có chứng chỉ" → cập nhật hồ sơ → AI chấm lại → quay về việc đang xem.
- **Dữ liệu:** nơi học, lịch học, học phí đều là dữ liệu giả, ghi rõ "dữ liệu minh hoạ".

### 5.3 Màn mới phía HR (giao diện tiếng Nhật, có tiếng Anh giống `/hr` hiện tại)

**Khung chung:** mọi màn HR có thanh menu bên trái: Tổng quan `/hr` · Tin tuyển dụng `/hr/jobs` · Xác nhận ca `/hr/attendance` · Gói & thanh toán `/hr/plan` · Công ty `/hr/company`.

#### H1 · Đăng ký HR — `/hr/signup` (3 bước + 1 màn chờ)
1. **Công ty:** nhập số pháp nhân 13 chữ số (法人番号, mã công ty do Cục Thuế Nhật cấp, ai cũng tra được). Hệ thống tự điền tên và địa chỉ (giả lập), HR chỉ bấm "Đúng".
2. **Nhà máy:** tên nhà máy, thành phố (lấy từ danh sách `CITIES`), ngành (sản xuất công nghiệp hoặc thực phẩm), có ký túc xá không, ảnh (không bắt buộc). Thêm được nhiều nhà máy.
3. **Người phụ trách:** tên, email, ngôn ngữ giao diện (日本語 / English), đồng ý điều khoản phí giới thiệu.
4. **Màn chờ:** trạng thái "Đang xác minh" (huy hiệu này đã có sẵn trên tin) + nút "Soạn tin đầu tiên trong lúc chờ". Giả lập: 2 phút sau đổi thành "KINTRA đã xác minh".

- **Vào từ:** link mời do sales KINTRA gửi, hoặc nút "Dành cho nhà tuyển dụng" ở `/hub`.

#### H2 · Tin tuyển dụng — `/hr/jobs`
- **Bảng tin, mỗi dòng gồm:** tên vị trí · nhà máy · trạng thái (Nháp · Chờ duyệt · Đang tuyển · Tạm dừng · Đủ người) · đã nhận / cần tuyển · số hồ sơ mới · số hồ sơ sắp quá 24 giờ (tô đỏ) · nhãn Tuyển nhanh nếu tin đang được đẩy.
- **Nút trên mỗi dòng:** Xem hồ sơ · Sửa · Nhân bản · Tạm dừng · Đẩy tin.
- **Trạng thái:** chưa có tin nào thì hiện nút lớn "Đăng tin bằng AI". Công ty chưa được xác minh thì tin dừng ở "Chờ duyệt".

#### H3 · Đăng tin bằng AI — `/hr/jobs/new` (sửa tin: `/hr/jobs/[id]/edit`)
1. **Nguồn:** dán JD tiếng Nhật, tải 求人票 (kyujinhyo, phiếu tuyển dụng theo mẫu Hello Work, file PDF), hoặc nhân bản một tin cũ.
2. **AI điền form:** hiện lần lượt các việc AI đang làm (đọc → tách thông tin → dịch → tính lương), dùng lại kiểu hiệu ứng ở `/worker/analyzing`. Sau đó ra form đã điền sẵn. Ô nào AI không chắc thì tô vàng, ghi "要確認 / cần kiểm".
   Form khớp đúng kiểu dữ liệu `Job` đang có: vị trí, ngành, thành phố, lương giờ, ca (ngày / xoay ca / đêm), giờ tăng ca mỗi tháng, phí ký túc xá, thưởng chuyên cần, kỹ năng bắt buộc và ưu tiên, chứng chỉ, JLPT tối thiểu, đi làm trong bao nhiêu ngày, số người cần, hợp đồng thử việc, phúc lợi, câu hỏi thêm.
3. **Visa nhận:** AI gợi ý theo ngành (ví dụ tin ngành thực phẩm thì không nhận visa Kỹ năng đặc định ngành sản xuất công nghiệp). Visa không được làm trên dây chuyền (kỹ sư, thực tập sinh) bị khoá, kèm lý do.
4. **Xem trước như người lao động thấy:** thẻ việc tiếng Việt + lương thực nhận trong một con số (dùng `pay.ts`), để HR thấy tin của mình hiện ra thế nào.
5. **Dự báo:** "Hiện có khoảng 37 người Rất phù hợp và 58 người Có thể phù hợp trong bán kính 30 km" + 1–2 gợi ý nới yêu cầu ("Hạ JLPT N3 xuống N4: thêm 22 người Rất phù hợp"). Nút phụ: "Đẩy tin để gửi Zalo tới 37 người này" (gói Tuyển nhanh).
6. **Đăng:** trạng thái chuyển Chờ duyệt → Đang tuyển.

- **Dữ liệu cho bước 5:** chạy `scoring` đang có với tin nháp trên tập ứng viên demo (`SEED_CANDIDATES`). Tập này ít người, nên nhân thêm một hệ số cho ra số giống thật, và luôn ghi chữ "ước tính".

#### H4 · Hồ sơ theo tin — `/hr/jobs/[id]`
- Dùng lại danh sách ứng viên đang có ở `/hr`, chỉ lọc theo một tin.
- **Tab:** Mới · Đã xem · Phỏng vấn · Đã nhận · Từ chối / Quá hạn.
- **Thanh trên cùng:** đồng hồ 24 giờ, đã nhận / cần tuyển, nút mời phỏng vấn nhóm (đã có).
- Bấm vào một người thì mở `/hr/candidates/[id]` (đã có).

#### H5 · Gói & thanh toán — `/hr/plan` + bottom sheet "Đẩy tin"
- **Các khối:** gói đang dùng → so sánh Cơ bản và Tuyển nhanh (theo bảng ở mục 4.2) → phí giới thiệu của từng người đã nhận (tên, tin, ngày vào làm, phí) → hoá đơn tháng.
- Thêm một dòng so sánh "Nếu tuyển qua agency: khoảng ¥…", tính theo mức 25–35% ở PH1, để HR thấy khoản tiết kiệm.
- **Bottom sheet Đẩy tin** (mở từ H2 hoặc H3): chọn tin → chọn thời gian đẩy → số lượt gửi Zalo → xem trước chỗ tin Tài trợ sẽ nằm trong danh sách của người lao động → xác nhận.

#### H6 · Xác nhận ca — `/hr/attendance`
- **Để làm gì:** làm căn cứ cho "ứng lương trên ca đã làm" (PH5). Không có màn này thì Ví của người lao động không biết lấy số tiền từ đâu.
- **Các khối:** chọn ngày → danh sách người vào làm qua KINTRA, kèm ca và giờ vào/ra → tích "Xác nhận" từng người hoặc "Xác nhận tất cả" → (không bắt buộc) tải file từ máy chấm công.
- **Kết quả:** bên người lao động, Ví cập nhật ngay dòng "Có thể ứng: ¥…".

---

## 6. Luồng đi

### 6.1 Người lao động: luồng chính, có nhánh đăng nhập

```mermaid
flowchart TD
  A["Mở link từ Zalo hoặc web"] --> B["Danh sách việc (chỉ xem)"]
  B --> C["Chi tiết việc: lương thực nhận, ca, ký túc xá"]
  C --> D{"Đã đăng nhập?"}
  D -- "Chưa" --> E["Mức phù hợp bị làm mờ, nút: Đăng nhập để AI chấm"]
  E --> F["Đăng nhập Zalo / số điện thoại"]
  F --> G["Onboarding 3 câu + quét thẻ cư trú"]
  G --> H{"Visa có được làm ngành này?"}
  H -- "Không" --> H1["Báo lý do + gợi ý việc hợp pháp khác"]
  H -- "Được" --> I["AI dựng hồ sơ + Bản đồ cơ hội"]
  I --> C2["Quay lại đúng việc đang xem, có mức phù hợp + lý do ✓ ✗"]
  D -- "Rồi" --> C2
  C2 --> J{"Mức phù hợp?"}
  J -- "Rất phù hợp" --> K["Ứng tuyển + trả lời câu hỏi thêm"]
  J -- "Có thể / Chưa phù hợp" --> L["Nâng hồ sơ cho đúng việc"]
  L -- "Thiếu chứng chỉ" --> L2["Học & ôn thi (Plus)"]
  L2 --> L
  L -- "AI chấm lại" --> C2
  J -- "Vẫn muốn gửi" --> K
  K --> M["Hồ sơ đã gửi, HR trả lời trong 24 giờ"]
  M --> N{"Kết quả?"}
  N -- "Được nhận / mời phỏng vấn" --> O["Chuẩn bị ngày 1: giấy tờ, học an toàn, lịch ngày đầu"]
  N -- "Bị từ chối" --> P["Lý do + gợi ý nâng tay nghề"]
  N -- "Quá 24 giờ" --> Q["Gợi ý 3 việc thay thế"]
  O --> R["Đi làm, nhà máy xác nhận ca"]
  R --> S["Ví: ứng tối đa 50% lương các ca đã làm"]
```

### 6.2 HR: từ đăng ký tới chấm công

```mermaid
flowchart TD
  A["Đăng ký: số pháp nhân → nhà máy → người phụ trách"] --> B["Trạng thái: Đang xác minh"]
  B --> C["Đăng tin bằng AI: dán JD tiếng Nhật hoặc tải PDF"]
  C --> D["AI điền form, tô vàng ô cần kiểm"]
  D --> E["Chọn visa nhận + câu hỏi thêm"]
  E --> F["Xem trước như người lao động thấy + lương thực nhận"]
  F --> G["Dự báo: bao nhiêu người phù hợp đang tìm việc"]
  G --> G1{"Muốn tuyển nhanh hơn?"}
  G1 -- "Có" --> G2["Đẩy tin (gói Tuyển nhanh)"]
  G1 -- "Không" --> H["Đăng → KINTRA duyệt → Đang tuyển"]
  G2 --> H
  H --> I["Hồ sơ theo tin: xếp theo mức phù hợp, người sai visa đã bị loại"]
  I --> J["Xem hồ sơ: lý do ✓ ✗, câu trả lời, thẻ cư trú"]
  J --> K{"Quyết định trong 24 giờ"}
  K -- "Nhận / mời phỏng vấn" --> L["Chọn lịch (lẻ hoặc nhóm), báo người lao động qua Zalo"]
  K -- "Từ chối" --> M["Chọn lý do có sẵn, người lao động nhận gợi ý"]
  L --> N["Ngày 1: người lao động đến làm"]
  N --> O["Xác nhận ca hằng ngày, người lao động được ứng lương"]
```

### 6.3 Hai bên gặp nhau ở đâu (dùng được cho slide thuyết trình)

```mermaid
sequenceDiagram
  participant HR as HR nhà máy
  participant K as KINTRA (AI)
  participant W as Người lao động
  HR->>K: Đăng tin bằng JD tiếng Nhật
  K->>K: Tách thông tin, dịch, tính lương thực nhận
  K->>W: Báo việc hợp qua Zalo (gói Tuyển nhanh thì gửi chủ động)
  W->>K: Xem việc, ứng tuyển
  K->>HR: Hồ sơ đã kiểm visa, xếp theo mức phù hợp
  HR->>K: Nhận hoặc từ chối trong 24 giờ
  K->>W: Kết quả + bước tiếp theo
  W->>K: Chuẩn bị ngày 1, học an toàn
  HR->>K: Xác nhận các ca đã làm
  K->>W: Mở ứng lương trên ca đã xác nhận
```

### 6.4 Hai gói trả phí xuất hiện ở đâu

| Lúc nào | Ai thấy | Thấy gì | Đi tới đâu |
|---|---|---|---|
| Nâng hồ sơ, thiếu chứng chỉ | Người lao động | Thẻ "Ôn chứng chỉ xe nâng với Plus" | Học & ôn thi |
| Bản đồ cơ hội | Người lao động | Nút "Học & ôn thi" cạnh mỗi gợi ý | Học & ôn thi |
| Hồ sơ của tôi | Người lao động | "Tạo CV tiếng Nhật" | Gói Plus |
| Được nhận vào nhà máy có gói Tuyển nhanh | Người lao động | "[Nhà máy] tặng bạn 3 tháng Plus" | Gói Plus (trạng thái "được tặng") |
| Bước Dự báo khi đăng tin | HR | "Đẩy tin để gửi Zalo tới 37 người này" | Bottom sheet Đẩy tin |
| Danh sách tin, tin ít hồ sơ | HR | Nút "Đẩy tin" trên dòng | Bottom sheet Đẩy tin |
| Gói & thanh toán | HR | So sánh 2 gói + khoản tiết kiệm so với agency | Nâng gói |

---

## 7. Thứ tự dựng màn

| Thứ tự | Màn | Vì sao đứng ở vị trí này | Dùng lại gì |
|---|---|---|---|
| 1 | H3 · Đăng tin bằng AI | Lỗ hổng lớn nhất so với sơ đồ team, và cho thấy AI làm việc cả ở phía HR | kiểu `Job`, `scoring`, `pay.ts`, hiệu ứng ở `/worker/analyzing` |
| 2 | H2 · Tin tuyển dụng + H4 · Hồ sơ theo tin | Hoàn thiện nhánh "Quản lý tin → Quản lý hồ sơ" trong sơ đồ | danh sách ứng viên ở `/hr` |
| 3 | H1 · Đăng ký HR | Nhánh "HR onboarding" trong sơ đồ, chỉ 3 bước nên nhanh | huy hiệu "Đang xác minh" đã có |
| 4 | W2 · Chuẩn bị ngày 1 | Nối 3 tính năng team vừa giữ, và cho Ví một đường vào | `earliestStart`, `/worker/safety`, `/worker/wallet` |
| 5 | H5 + W3 + W4 · Hai gói trả phí | Nhánh "Business" trong sơ đồ. Demo bằng một câu chuyện: nhà máy mua Tuyển nhanh, người được nhận có Plus | bảng so sánh, bottom sheet |
| 6 | W1 · Bản đồ cơ hội | Cho người lao động lý do để dùng Plus. Ít code vì chỉ đếm lại bằng `scoring` | `scoring` |
| 7 | H6 · Xác nhận ca | Đóng vòng ứng lương. Để cuối vì lúc demo ít ai hỏi tới | — |

**Lưu ý khi dựng:** làm trên nhánh `main` (bản KINTRA mới nhất, đã có xem việc không cần đăng nhập), không làm trên `feat/worker-header`.

---

## 8. Giả định rủi ro nhất và câu hỏi còn mở

- **Rủi ro lớn nhất: người lao động có chịu trả tiền cho Plus không.** Cách thử nhanh: hỏi lại Tuấn Anh và 4–5 người cùng nhóm, "Ôn chứng chỉ xe nâng bằng tiếng Việt thì bạn trả bao nhiêu một tháng?". Nếu đa số trả lời 0 đồng, dồn câu chuyện vào hướng "nhà máy tặng".
- **Luật:** cần người hiểu luật Nhật kiểm 3 chỗ: thu tiền người lao động (mục 4.1), tặng Plus có bị coi là quà lôi kéo không, nhãn Tài trợ.
- **Vận hành:** ai xác minh công ty, ai duyệt tin, mất bao lâu. Prototype chỉ giả lập.
- **Giá 2 gói:** team chốt, neo theo phí agency cho một người.
- **Giới thiệu bạn bè:** Tuấn Anh tìm việc qua bạn bè nên đây là kênh mạnh. Nhưng từ 4/2025, tặng tiền hoặc quà cho người tìm việc bị cấm. Nếu làm, phần thưởng phải là thứ khác (ví dụ thêm 1 tháng Plus), và cũng cần kiểm luật.

---

## 9. Nguồn đã tra (2026-12-20)

Tra nhanh bằng công cụ tìm kiếm, mới đọc phần tóm tắt, **chưa đọc hết từng văn bản**:

- **Cấm thu phí người tìm việc, và các ngoại lệ:** tài liệu của Bộ Y tế, Lao động và Phúc lợi Nhật (MHLW) về phí của bên giới thiệu việc có thu phí, và tài liệu cải cách quy định năm 2013 của Văn phòng Nội các Nhật.
  - <https://www.mhlw.go.jp/content/11650000/001497513.pdf>
  - <https://www8.cao.go.jp/kisei-kaikaku/kaigi/meeting/2013/wg/koyo/130411/item4.pdf>
- **Cấm tặng tiền, phiếu quà cho người tìm việc từ 1/4/2025:** các tài liệu của MHLW và Sở Lao động Hiroshima tìm được khi tra chủ đề này.
  - <https://www.mhlw.go.jp/content/001317893.pdf>
  - <https://jsite.mhlw.go.jp/hiroshima-roudoukyoku/content/contents/002732544.pdf>

Trước khi đưa vào bài nộp, cần đọc lại chính các văn bản này (hoặc điều luật trên e-Gov) hoặc hỏi người hiểu luật Nhật.
