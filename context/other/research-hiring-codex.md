---
title: Chuẩn UI/UX tuyển dụng nhà máy (Codex)
type: Research
ban_goc: viết tay
nguon: ~/codex-runs/20261223-0015-hiring-uiux/report.md
dong_bo: 2026-12-23
---

# Chuẩn UI/UX tuyển dụng nhà máy tại Aichi

> Bản gốc của Codex, giữ nguyên nội dung. Kết luận đã đối chiếu nằm ở `ui-hien-trang.md`; hai bên lệch nhau thì theo file đó.
> Hai chỗ không nên dẫn lại: tin tuyển YOLO JAPAN số 35148 (không mở được để kiểm), và chữ "tự khai" gán cho trang của Cục Lao động Aichi (trang đó chỉ hướng dẫn xác nhận miệng).

Ngày 23/12/2026 · Nghiên cứu để lên kế hoạch chỉnh UI · Worker 375×812 · HR 1440×900

## §0. Tóm tắt 10 dòng

1. Thẻ việc giữ thứ tự PO. Thêm thành phố và ca dưới tên công ty. Hiện mốc bắt đầu nếu có căn cứ. [B1], [B5], [R1]
2. Chi tiết mở bằng lương, nơi làm, giờ ca, ngày bắt đầu và nút ứng tuyển. Dùng 1 cột, lề 16 px. [L1], [D5]
3. HR nhập việc hằng ngày, giờ ca, giờ nghỉ và ngày nghỉ trước khi gửi duyệt. Dữ liệu hiện chỉ có loại ca. [L1], [src/lib/data.ts:175](../../viecnhanh-prototype/src/lib/data.ts#L175)
4. Tin công khai phải đọc được khi chưa đăng nhập. Hiện đầy đủ điều kiện tuyển trước khi ứng tuyển. [L1], [L2]
5. Sàng lọc bằng tư cách lưu trú tự khai. Kiểm tra thẻ cư trú sau khi có quyết định tuyển. [L3], [L4]
6. Xác nhận gửi cho thấy dữ liệu chia sẻ, bên nhận và hạn 24 giờ. Tách lời mời phỏng vấn, offer và đã nhận việc. [B3], [B8]
7. Mục tiêu ở 375×812 là 3 thẻ thường đầy đủ. HR dùng hàng 48 px, khung nội dung tối đa 1.128 px. [D1], [D2], [D5]
8. Dùng 4 bậc bo góc số và 1 dạng tròn. Giữ chip cao 28 px, vùng chạm danh sách 44×44 px. [D4], [D7], [D8]
9. Thân bài Việt/Nhật tối thiểu 16 px, giãn chữ mặc định 0. Bỏ đếm điểm, nảy và shimmer. [D6], [D8], [D9]
10. Ưu tiên dữ liệu tin, quyền, hạn xử lý và phục hồi gửi. Sau đó chỉnh mật độ, bo góc, chữ và chuyển động. [L1], [D8], [D11]

**Cách đọc bằng chứng.** [đã đọc] là nội dung đã mở và xem trong trang công khai, tài liệu chính chủ hoặc repo. [suy luận] là quyết định thiết kế, ngân sách kích thước hoặc diễn giải từ các nguồn dẫn sau đoạn. “Đầu bề mặt” của benchmark là thứ tự nội dung trong HTML hoặc luồng mô tả. Chưa đo pixel trên trang đối thủ. Chưa đăng nhập, gửi hồ sơ hay đăng tin thật. Dẫn `src/…:dòng` tính từ `viecnhanh-prototype/`. Sitemap và audit mô tả một phiên bản trước. Khi khác code hiện tại, dùng code làm mốc. [S1], [S2], [S3], [S4]

## §A. Thứ tự thông tin

### A1. Tám sản phẩm đã đối chiếu

| Nhóm và sản phẩm | Đầu bề mặt quan sát được | Sau thao tác hoặc ở phần dưới |
|---|---|---|
| Nhật · Baitoru | [đã đọc] Thẻ xưởng ở Tokai có việc, địa điểm, ga/đường đi khi có, lương và khung giờ. | Có liên kết vào tin. Không mở được tin chi tiết đã thử. [B1] |
| Nhật · Indeed Japan | [đã đọc] Danh sách đã lưu và đã ứng tuyển. Tin gửi qua Indeed có thể tự vào danh sách. | Cập nhật hoặc lưu trữ đơn. Một số đơn nộp ngoài Indeed không theo dõi được. [B2] |
| Nhật · Timee | [đã đọc] Từ chi tiết sang đăng ký, có hành động xác nhận cuối. HR tạo mẫu có tên và nội dung việc. | Có lưu ý đường đi, yêu cầu và vật dụng. Xác nhận trong Timee là chốt việc theo ngày. [B3], [B4] |
| Người nước ngoài ở Nhật · Guidable Jobs | [đã đọc] Mẫu Toyota đưa loại việc, hình thức tuyển, thành phố, lương giờ và tiếng Nhật lên đầu. | Phía dưới có hai khung giờ, nhiệm vụ, ngày nghỉ, bảo hiểm và phòng hút thuốc. Hai mục visa trong cùng tin ghi khác nhau. [B5] |
| Người nước ngoài ở Nhật · YOLO JAPAN | [đã đọc] Danh mục có nghề, địa điểm và lương. Chi tiết có công ty, loại hợp đồng, ga và mức tiếng Nhật. | Tin Ibaraki có việc hằng ngày, lịch làm và phỏng vấn ở phần dưới. Có nhãn dịch máy. [B6], [B7] |
| Phổ thông · Apna, Ấn Độ | [đã đọc] Tên việc, công ty, nơi làm, khoảng lương. Ca ngày nằm trong thông tin việc, trước mục điều kiện. | FAQ có hạn ứng tuyển và câu về đặt cọc. Điều kiện giới tính từ mẫu không áp dụng cho Nhật. [B9], [L5] |
| Đông Nam Á · Glints | [đã đọc] Có trạng thái trong danh sách đã chat hoặc ứng tuyển. Hồ sơ được dùng lại để tạo CV. | Bấm từng đơn để xem hoạt động. Thứ tự onboarding chưa quan sát được. [B8], [B10] |
| Quốc tế · LinkedIn Recruiter | [đã đọc] Ứng viên được truy cập theo tin, có số mới, lọc và nhắn. | Tài liệu mobile mô tả mở hồ sơ để lưu/từ chối, rồi mở thêm ghi chú và nhắn. Bố cục desktop sau đăng nhập chưa quan sát được. [B11] |

[suy luận] Mẫu nhất quán nhất là đưa ca, nơi làm và lương lên trước khi người lao động quyết định. Timee xác nhận việc ngay. App này nhận hồ sơ rồi chờ HR, nên dùng nhãn “Gửi hồ sơ”. Apna dùng khoảng lương, còn Guidable và YOLO cho lương giờ. Chọn lương cơ bản theo đơn vị hợp đồng làm mốc so sánh tại Aichi. Giữ thực nhận ước tính trong cùng khối lương. [B1], [B3], [B5], [B7], [B9], [L1]

### A2. Người tìm việc ưu tiên gì

| Nghiên cứu gốc | Kết quả đã đọc | Quyết định áp dụng |
|---|---|---|
| En Baito · 1.917 người dùng ở Nhật · 24/12/2024–27/01/2025 | [đã đọc] 91% có điều kiện khó nhượng bộ. Trong nhóm đó, 76% chọn nơi làm, 61% chọn lương giờ, 48% chọn nội dung việc. Câu hỏi cho chọn tối đa 5. | [suy luận] Hiện thành phố, ca và lương ngay trên thẻ. Ở chi tiết, cho biết ga và phương tiện nếu có dữ liệu. [R1] |
| Shufu JOB · 918 người đăng ký · 2021 | [đã đọc] 87,0% chọn giờ làm, 85,6% nơi làm, 76,4% số ngày làm, 54,1% lương. Mẫu là người nội trợ đang tìm việc. | [suy luận] Ca và lịch nghỉ cần hiển thị ngay ở chi tiết. Giữ cấu trúc lương của PO. Thứ hạng khác En Baito vì câu hỏi và mẫu khác. [R1], [R2] |
| MHLW · khảo sát việc làm người nước ngoài 2024 · 11.568 lao động, 3.623 cơ sở | [đã đọc] 32,4% lao động là người Việt. Trong nhóm trước khi nhận việc đã ở Nhật, 35,2% nhận việc qua người quen/bạn và 19,7% qua tin tuyển. 10,9% lao động báo có vấn đề. Trong nhóm đó, 18,6% nêu phí giới thiệu cao và 14,9% không biết hỏi ai. | [suy luận] Cho thấy bên tuyển, công khai phí và có đường báo tin. Đây là dữ liệu đường vào việc và trải nghiệm sau tuyển. [R3] |

[suy luận] Hai khảo sát Nhật đo điều kiện tự báo, chưa đo click thực tế của người Việt làm ca ở Aichi. Không biết tác động riêng của thương hiệu công ty, mức phù hợp AI, quãng đường tính theo phút hay ngày bắt đầu lên tỷ lệ bấm. Đề xuất test nhanh với 8 người Việt đang hoặc từng làm xưởng ở Aichi, gồm ca ngày và ca đêm. Mỗi người chọn 2/6 tin cùng nghề và nói lý do bỏ từng tin. Đo thời gian chọn, hiểu đúng ca, hiểu đúng thu nhập, rồi mở chi tiết để dò sai kỳ vọng. Ngưỡng thử nghiệm ban đầu là ≥6/8 người tìm đúng cả nơi làm, giờ ca và lương cơ bản trong 30 giây. [R1], [R2], [R3]

### A3. Biên pháp lý và quyết định hiển thị

| Chủ đề | Đã đọc | Quyết định cho sản phẩm |
|---|---|---|
| Quảng cáo tuyển trực tiếp · 職業安定法 Điều 5-4 | [đã đọc] MHLW yêu cầu quảng cáo giữ chính xác, cập nhật và có 6 thông tin. Tên bên tuyển, địa chỉ, liên hệ, nội dung việc, nơi làm và lương. Thông báo giải thích phải có trong chính quảng cáo, kể cả đăng qua SNS. Khi dùng dịch vụ môi giới/trung gian, xem ngoại lệ theo vai trò. [L2], [L7] | [suy luận] Cho 6 mục trong tin công khai. Nếu một thẻ/tin chat được phát hành như quảng cáo độc lập của bên tuyển, đảm bảo bản đó đủ 6 mục. Chat có thể báo trạng thái bằng mã đơn và mở app. Cần xác định mô hình pháp lý trước khi phát hành tính năng quảng bá. [L2], [L7] |
| Điều kiện làm việc · Điều 5-3 và quy tắc 01/04/2024 | [đã đọc] Nêu công việc, kỳ hạn, thử việc, nơi làm, giờ làm/nghỉ giữa ca, ngày nghỉ, tăng ca, lương, bảo hiểm, phòng chống hút thuốc thụ động, tên bên tuyển. Ghi rõ nếu là lao động phái cử. Từ 01/04/2024 thêm phạm vi thay đổi công việc và nơi làm, tiêu chí gia hạn hợp đồng có thời hạn và giới hạn tổng thời hạn hoặc số lần nếu có. Phạm vi tính trong thời hạn hợp đồng. Điều kiện thay đổi cần nêu sớm. [L1], [L7] | [suy luận] Mỗi tin có phần “Điều kiện tuyển dụng” công khai trong thân trang. Hiện nội dung chính ngay. Chi tiết mở rộng trong một lần bấm và trước khi gửi. Cho phép giá trị khai rõ “Không thay đổi” hoặc “Không có giới hạn” theo từng trường. Form không tự điền mặc định cho trường pháp lý. [L1] |
| Quảng cáo ngắn và tin đầy đủ | [đã đọc] Thông báo 5-4 lấy nơi làm ban đầu làm ví dụ có thể đủ ở quảng cáo. Tờ hướng dẫn 5-3 yêu cầu thêm phạm vi thay đổi ở điều kiện tuyển và có ngoại lệ khi bất khả kháng về chỗ hiển thị, với mốc nguyên tắc là lần tiếp xúc đầu tiên. [L1], [L2] | [suy luận] Áp dụng cả hai theo bề mặt. Danh sách nội bộ dẫn tin công khai. Trang chi tiết công khai có 6 mục nhận diện và toàn bộ điều kiện. Không trì hoãn tới phỏng vấn. [L1], [L2] |
| 固定残業代 · tăng ca cố định | [đã đọc] Nêu lương cơ bản chưa gồm khoản cố định, khoản cố định bao nhiêu yên cho bao nhiêu giờ và trả thêm phần vượt. Khoản cố định trả kể cả khi không tăng ca. Giờ tăng ca bình quân là dữ liệu khác. [L1] | [suy luận] Có ô “Có lương tăng ca cố định?”. Nếu có, buộc đủ tiền, giờ, phạm vi và nội dung trả vượt. Lương chính trên thẻ ghi rõ cơ sở. Phía dưới có bảng lương đầy đủ và ví dụ tính. [L1] |
| Hút thuốc thụ động · 受動喫煙防止措置 | [đã đọc] Điều kiện tuyển cần ghi biện pháp cụ thể. Ví dụ cấm hút trong nhà hoặc bố trí phòng hút thuốc. [L1] | [suy luận] HR khai theo nơi làm thực tế. Hiện cùng bảo hiểm và điều kiện an toàn. Không gán “cấm hút” mặc định. [L1], [B5] |
| 公正な採用選考 · dữ liệu và tiêu chí | [đã đọc] MHLW yêu cầu đánh giá năng lực phù hợp công việc, kể cả khi dùng AI. Tránh thu thập/hỏi về hộ tịch, nơi sinh, quốc tịch, gia đình/nghề cha mẹ, nhà ở/tài sản, tôn giáo, tư tưởng, đảng phái, công đoàn. Không điều tra lý lịch hoặc khám sức khỏe thiếu lý do khách quan. Luật cấm phân biệt theo giới khi tuyển và nhìn chung cấm giới hạn tuổi, có ngoại lệ theo luật. [L3], [L4], [L5], [L6] | [suy luận] Bỏ quốc tịch, quê quán, giới, tuổi khỏi sàng lọc, xếp hạng và giao diện ra quyết định. Không suy từ tên, ảnh hay nơi ở. Hỏi trực tiếp về ca có thể làm, năng lực tiếng Nhật gắn với nhiệm vụ và điều kiện làm việc. Cho HR xem lý do, sửa lỗi dữ liệu và chịu trách nhiệm quyết định. [L3], [L4] |
| Tư cách lưu trú | [đã đọc] Giai đoạn tuyển dùng tự khai bằng lời hoặc văn bản. Sau quyết định tuyển, yêu cầu xuất trình thẻ để xác minh quyền làm việc. Cục Lao động Aichi phân biệt bước chọn người với bước thu dữ liệu để khai báo việc làm người nước ngoài. Cổng ISA liệt kê nghiệp vụ đủ điều kiện của 特定技能1号 trong ngành chế tạo. Khi đổi công ty, ISA hướng dẫn hoàn tất thủ tục tư cách trước khi bắt đầu ở nơi mới. [L3], [L4], [L9], [L10] | [suy luận] Tự khai loại, phạm vi quyền làm việc, hạn và giấy phép ngoài tư cách khi có liên quan. Đối chiếu với việc thực tế. Sau quyết định tuyển, bộ phận được phân quyền kiểm tra thẻ, hạn, giới hạn, giấy phép bổ sung và điều kiện ngành đối với 特定技能. Trường hợp cần đổi nơi tiếp nhận hoặc thiếu thông tin cho vào “Cần kiểm tra”. Không xem điểm AI hay mốc còn 90 ngày của prototype là xác nhận pháp lý. [L3], [L4], [L9], [L10], [src/lib/scoring.ts:28](../../viecnhanh-prototype/src/lib/scoring.ts#L28) |

### A4. Bốn mức ưu tiên trên từng bề mặt

[suy luận] “Thấy ngay” là trong cụm đầu hoặc thanh thao tác dính. “Nên có” ở luồng đọc bình thường. “Sau 1 lần bấm” là một thao tác từ bề mặt hiện tại. Trường điều kiện pháp lý luôn đọc được trước khi nộp. Các bề mặt HR có Nhật/Anh. Worker và bản xem trước cho Worker có Việt/Nhật. [L1], [B3], [B5], [B11], [S2]

| Bề mặt | Bắt buộc thấy ngay · Nên có | Sau 1 lần bấm · Bỏ |
|---|---|---|
| 1. Thẻ việc | **Ngay** · Tên việc → công ty, thành phố và ca dưới công ty → tiếng Nhật, tăng ca/ký túc xá, kỹ năng → lương → đề xuất bổ sung nếu liên quan. Nhãn Tài trợ khi áp dụng. **Nên** · Ngày/mốc bắt đầu khi tin có căn cứ. Lương cơ bản kèm đơn vị và dòng thực nhận ghi “ước tính”. Dấu xác minh nhỏ cạnh công ty. | **Sau bấm** · Giờ ca chi tiết, đường đi, bảng khấu trừ và đầy đủ điều kiện. **Bỏ** · Ảnh trang trí ở thẻ thường, điểm %, lời mời đăng nhập đầu danh sách. [B1], [B5], [B6], [R1], [R2] |
| 2. Chi tiết việc | **Ngay** · Tên việc, công ty, thành phố/nơi làm, loại và giờ ca chính, lương cơ bản, thực nhận ước tính, mốc bắt đầu có nhãn dự kiến, CTA Ứng tuyển. **Nên** · 2–4 việc hằng ngày, giờ nghỉ/đổi ca, ngày nghỉ, địa chỉ/ga, điều kiện visa và tiếng Nhật, loại hợp đồng, ngày đăng/cập nhật, thông tin bên tuyển, mục điều kiện. | **Sau bấm** · Bảng lương/khấu trừ, phạm vi điều chuyển, gia hạn, bảo hiểm, hút thuốc, ảnh thực, lý do phù hợp và điều kiện chi tiết, chỉ đường, báo tin. **Bỏ** · Địa điểm lặp trong top bar, hero, ô số liệu và khối công ty. Bỏ tuyên bố ưu đãi không có chính sách hoặc dữ liệu. [B5], [B7], [L1], [L2] |
| 3. Xác nhận gửi | **Ngay** · Việc và nhà tuyển, tóm tắt thông tin chia sẻ, câu hỏi bắt buộc chưa trả lời, 24 giờ từ lúc gửi thành công, CTA Gửi hồ sơ và lối quay lại. **Nên** · Trạng thái “Tư cách lưu trú tự khai”, kênh báo đã kết nối và cờ thiếu tiêu chí nếu đủ quyền ứng tuyển. | **Sau bấm** · Xem hoặc sửa dữ liệu sẽ gửi. Quay về đúng việc và giữ câu trả lời. **Bỏ** · Quét/tải ảnh thẻ trước quyết định tuyển, trả lời thay người dùng, quảng cáo Plus, gợi ý việc khác trước khi gửi. [B3], [L3], [L4], [S2] |
| 4. Trạng thái hồ sơ | **Ngay** · Việc/công ty, trạng thái và bước tiếp theo. Đơn chờ có hạn JST cụ thể. Lời mời có lịch, hình thức, địa điểm/link và CTA. **Nên** · Lịch sử cập nhật, lý do từ chối theo mẫu, 3 việc thay thế khi quá hạn nếu có đủ, trạng thái đồng bộ chat. | **Sau bấm** · Hoạt động đơn, bản tin đã ứng tuyển, đổi lịch hoặc phản hồi theo trạng thái. **Bỏ** · Lời chào lớn, đếm giây, nhãn chung “Được duyệt”. [B2], [B8], [S2] |
| 5. Dựng hồ sơ lần đầu | **Ngay** · Bước 1/3 tư cách lưu trú tự khai. Bước 2/3 kỹ năng, chứng chỉ và tiếng Nhật. Bước 3/3 thời điểm sẵn sàng, thành phố và khả năng chuyển chỗ. Giải thích ngắn vì sao mỗi thông tin cần thiết. **Nên** · “Chưa rõ”, cho bỏ qua phần tùy chọn, lưu tiến độ, tiếp tục. | **Sau bấm** · Tra cứu loại tư cách, chỉnh thông tin liên hệ, thêm chứng chỉ, xem dữ liệu chia sẻ. **Bỏ** · Scan thẻ, quê quán/quốc tịch trong hồ sơ dùng tuyển, chọn mặc định khai thay visa hoặc ngày sẵn sàng. [B10], [L3], [L4], [S2] |
| 6. Danh sách HR | **Ngay** · Tin đang xem, số chờ/sắp quá hạn, tên → trạng thái và hạn → tư cách tự khai → mức phù hợp và lý do ngắn → mở hồ sơ. **Nên** · Kỹ năng/JLPT, ngày sẵn sàng, lọc theo tin/trạng thái và thứ tự hạn, mời nhóm khi hợp lệ. | **Sau bấm** · Trường hợp cần xác minh kèm lý do, lịch sử, chi tiết tiêu chí, ghim ghi chú. **Bỏ** · Quốc tịch, ảnh trang trí, nhãn demo trong dữ liệu thật, bar điểm chiếm một dòng riêng. [B11], [L3], [D2] |
| 7. Chi tiết ứng viên HR | **Ngay** · Tên, tin, hạn/trạng thái, tư cách tự khai và lý do cần kiểm tra, kỹ năng chính, mốc sẵn sàng, hành động theo trạng thái. **Nên** · Câu trả lời liên quan ca, 4 tiêu chí và căn cứ, lịch sử quyết định, lý do từ chối hợp lệ. | **Sau bấm** · Chứng chỉ, ghi chú quyền hạn, quy trình kiểm tra thẻ khi đã có quyết định tuyển. **Bỏ** · Quốc tịch ở header, ảnh/số thẻ giai đoạn tuyển, nút hoặc nhãn chung “Duyệt”. [B11], [L3], [L4], [S2] |
| 8. Form đăng tin HR | **Ngay** · Nguồn JD, công ty, trạng thái xác minh/nháp, lỗi có đường dẫn. Nhóm nhập theo thứ tự: vị trí và nhiệm vụ → nơi làm → ca/giờ → lương → hợp đồng/điều kiện → xét duyệt. **Nên** · Điểm AI không chắc, câu gốc để kiểm, nhãn lưu nháp, đối chiếu VI/JA trước khi gửi. | **Sau bấm** · Xem trước Worker, mở trích đoạn nguồn, preview dự báo ứng viên, cài câu hỏi tùy chọn. Trường pháp lý hiện trong nhóm nhập tương ứng trước khi gửi. **Bỏ** · Bắt nhập tiêu đề tiếng Anh để xuất bản cho Worker. Không tự xác nhận dữ liệu pháp lý AI suy ra. [B4], [L1], [L2], [L3] |

### A5. Đối chiếu dữ liệu hiện có

| Cụm | Có và đang hiện hoặc chưa dùng | Cần bổ sung để đủ chuẩn |
|---|---|---|
| Tin, nơi làm, nhiệm vụ | [đã đọc] `Job` có tên, công ty VI/quốc tế và JA, ngành, thành phố, verified. Thẻ Row có tên/công ty, chưa hiện thành phố. Featured và Compact đã có thành phố. `perks` là mô tả tiện ích ngắn. Hồ sơ Company có địa chỉ và email/điện thoại liên hệ. Plant mới có thành phố. Các trường này chưa nối thành thông tin công khai theo tin. [src/lib/hr-state.ts:7](../../viecnhanh-prototype/src/lib/hr-state.ts#L7) [src/lib/data.ts:175](../../viecnhanh-prototype/src/lib/data.ts#L175), [src/components/JobSummaryCard.tsx:80](../../viecnhanh-prototype/src/components/JobSummaryCard.tsx#L80) | [suy luận] Tham chiếu Company và Plant theo tin. Dùng địa chỉ và liên hệ tuyển được phép công bố từ Company. Bổ sung địa chỉ nơi làm cụ thể, ga/xe đưa đón, nhiệm vụ hằng ngày và phạm vi thay đổi công việc/nơi làm. [L1], [L2], [B5] |
| Ca và bắt đầu | [đã đọc] `shift`, `otHours`, `startWithinDays` có trong Job. Row không đọc ca và mốc bắt đầu. Chi tiết hiển thị nhãn ca và mốc tính bằng hồ sơ, không phải ngày nhà máy cam kết. HR đã có mốc số ngày trong preview. [src/lib/data.ts:183](../../viecnhanh-prototype/src/lib/data.ts#L183), [src/app/worker/jobs/[id]/page.tsx:59](../../viecnhanh-prototype/src/app/worker/jobs/%5Bid%5D/page.tsx#L59), [src/components/hr/JobForm.tsx:532](../../viecnhanh-prototype/src/components/hr/JobForm.tsx#L532) | [suy luận] Giờ bắt đầu/kết thúc từng ca, ca qua nửa đêm, nghỉ giữa ca, chu kỳ luân phiên, ngày nghỉ, đích bắt đầu của bên tuyển hoặc ngày dự kiến cùng nguồn/mốc neo. Giữ riêng mốc sẵn sàng của ứng viên. [L1], [B5], [R2] |
| Lương và hợp đồng | [đã đọc] Có `hourly`, `dorm`, `attendanceBonus`, `contractMonths?` và `renewable?`. Thẻ thường hiện số net/tháng thiếu nhãn sát số. `takeHome` dùng 168 giờ/tháng, phụ cấp đêm ước, tỷ lệ thuế/bảo hiểm và điện nước mẫu. `contractMonths` đang được gọi là thử việc ở chi tiết. [src/lib/pay.ts:6](../../viecnhanh-prototype/src/lib/pay.ts#L6), [src/components/JobSummaryCard.tsx:105](../../viecnhanh-prototype/src/components/JobSummaryCard.tsx#L105), [src/app/worker/jobs/[id]/page.tsx:173](../../viecnhanh-prototype/src/app/worker/jobs/%5Bid%5D/page.tsx#L173) | [suy luận] Loại lương, dữ liệu ca và giờ thực để tính, chế độ cố định/vượt, kỳ hạn hợp đồng tách thử việc, tiêu chí/giới hạn gia hạn, phái cử, từng loại bảo hiểm, biện pháp hút thuốc. Khi thiếu đầu vào, hiện lương cơ bản và trạng thái chưa đủ để ước tính. [L1] |
| Hồ sơ và đơn | [đã đọc] `Profile` có visa/hạn, kỹ năng, JLPT, nơi ở, khả năng chuyển. `Application` có các mốc, lý do, lịch phỏng vấn, câu trả lời và cờ accepted. Store nhận trạng thái open và trả ID đơn hiện có. `approved` dùng cho mời phỏng vấn và điều kiện nhận offer. [src/lib/data.ts:154](../../viecnhanh-prototype/src/lib/data.ts#L154), [src/lib/store.ts:21](../../viecnhanh-prototype/src/lib/store.ts#L21), [src/lib/store.ts:169](../../viecnhanh-prototype/src/lib/store.ts#L169), [src/lib/store.ts:197](../../viecnhanh-prototype/src/lib/store.ts#L197) | [suy luận] Mô hình tư cách tự khai/cần kiểm/đã kiểm sau quyết định tuyển. Không đưa bản chụp thẻ vào dữ liệu AI. Tách vòng phỏng vấn, đề nghị tuyển và đã nhận. Lưu sự kiện có thời điểm, bản điều kiện đã gửi cho ứng viên, kết quả từng kênh báo và mã gửi để đối soát khi mạng chập chờn. [B8], [L3], [L4] |
| Form và nội dung | [đã đọc] Draft và JobForm có nguồn nhập tay/dán/đọc mẫu, cờ cần kiểm, thiếu trường, xác minh công ty và lưu nháp. Bộ REQUIRED vẫn có `titleEn`. Bản xem trước đã có loại ca, mốc tương đối và tiền. [src/components/hr/JobForm.tsx:28](../../viecnhanh-prototype/src/components/hr/JobForm.tsx#L28), [src/components/hr/JobForm.tsx:298](../../viecnhanh-prototype/src/components/hr/JobForm.tsx#L298), [src/components/hr/JobForm.tsx:510](../../viecnhanh-prototype/src/components/hr/JobForm.tsx#L510) | [suy luận] Phân biệt gợi ý AI/thông tin HR xác nhận. Lưu trường có cấu trúc từ Draft → Job → bản công khai. Tin cũ thiếu dữ liệu phải được rà lại trước khi sửa/đăng mới. Nội dung thiếu trong demo cần ghi rõ. [B4], [L1], [L2] |

## §B. Khoảng cách và mật độ

[đã đọc] Atlassian dùng nhịp khoảng cách dựa trên 8 px, có các mức nhỏ hơn cho nhóm chặt. SmartHR khuyến nghị lề chính 16 px mobile và 32 px desktop, cùng nhóm icon–chữ 4/8 px. Digital Agency tách khoảng trong phần tử và giữa các phần tử. Polaris Stack dùng khoảng cách theo nhóm. Carbon có hàng 40, 48 và 64 px trong dải kích thước. Baitoru đặt nhiều dữ liệu quyết định cạnh nhau trong mỗi tin. [D1], [D2], [D3], [D5], [D14], [B1]

| Hạng mục | Worker · 375 px | HR · 1440 px |
|---|---|---|
| Lề ngang màn | 8 px mỗi bên danh sách việc. 16 px chi tiết, hồ sơ, onboarding và nội dung sheet. | 32 px mỗi bên vùng chính sau sidebar 248 px. |
| Padding thẻ | Thẻ việc 12 px. Thẻ hồ sơ 12 px. Khối chi tiết phẳng 0 px thêm. Khung cảnh báo riêng 12 px. | Khung bảng 0 px thêm. Ô bảng ngang 12 px. Card độc lập và form 16 px. |
| Giữa thẻ hoặc hàng | 8 px giữa thẻ việc, 12 px giữa thẻ hồ sơ. | 8 px giữa thẻ ngang. Dòng bảng dùng đường phân cách, gap 0. |
| Giữa hai khối | 20 px chi tiết. 16 px giữa nhóm của danh sách. | 24 px giữa nhóm form hoặc bảng. 16 px giữa các vùng trong 1 nhóm. |
| Trong một nhóm | 4 px icon–chữ, 8 px giữa dữ liệu cùng nhóm, 12 px giữa ô nhập. | 4 px icon–chữ, 8 px trong nhóm, 12 px giữa ô nhập. |
| Chiều cao hàng | Bảng không dùng ở 375 px. Hàng thao tác tối thiểu 48 px. Nhãn chip lọc cao 28 px, đặt trong vùng tương tác 44 px. | Header bảng và hàng chuẩn 48 px. Hàng hai dòng tăng lên tối thiểu 64 px. Ô nhập/nút chính 40 px. |
| Thanh dính đáy | Điều hướng 56 px + safe area. Thanh CTA 64 px + safe area, gồm nút 48 px và đệm 8+8. Chi tiết có một thanh đáy hoạt động. | Thanh thao tác form 56 px. Không thêm thanh dính cho danh sách nếu không có chọn hàng. |
| Bề rộng và nội dung khung đầu | Thẻ ngoài rộng 359 px. Phần trong khoảng 335 px trước viền. Chi tiết phẳng có 343 px. | Khu nội dung tối đa 1.128 px. Cột đọc/form chính tối đa 720 px. Rail xem trước tối đa 360 px, gap 24 px. |

[suy luận] Ngân sách 375×812 ở cỡ chữ mặc định: header 56 + tìm kiếm 48 + lọc 44 + tiêu đề/lề/gap 44 = 192 px. Điều hướng 56 và giả lập safe area đáy 24 còn 540 px. Ba thẻ thường dài tối đa 168 px mỗi thẻ cùng hai gap 8 px dùng 520 px. Mục tiêu **3 thẻ đầy đủ** trên fixture chuẩn, gồm khách và đã đăng nhập, với Việt/Nhật. Nếu safe inset trên chưa nằm trong 56 px hoặc người dùng tăng chữ, chấp nhận 2 thẻ đầy đủ. Tên việc xuống dòng, thông tin chính không bị cắt để đạt số thẻ. Thiết kế chưa đo runtime. Quyết định lề 8 px cho danh sách có ưu tiên cao hơn mẫu lề 16 px của SmartHR. [D1], [D5], [D7], [D8], [B1]

[suy luận] Chỉ dùng thẻ có nền/viền cho một thực thể độc lập như một tin, một đơn hoặc cảnh báo có hành động. Khối lương, nhiệm vụ, giờ làm và hồ sơ trên chi tiết dùng tiêu đề và dòng phân cách, không có thẻ bọc từng giá trị. Tối đa một lớp thẻ tại một điểm. Cho thanh điều hướng, nền lọc cuộn ngang, đường phân cách và ảnh thật tràn sát mép. Chữ và vùng thao tác giữ lề nội dung. Bỏ ảnh hero khỏi ngân sách khung đầu. Chừa khoảng cuộn sau CTA để phần tử cuối và focus không bị che. [D4], [D5], [D8], [D13]

[suy luận] Worker dùng hàng tương tác lớn và nhiều khoảng thở trong nhóm có hành động. HR quét nhiều đối tượng bằng bảng, cột căn thẳng, ô hẹp hơn và khoảng cách rõ giữa nhóm. Dùng chung nhịp 4/8/12/16/24 px, trật tự trạng thái, vạch focus và cách ghi tiền. Dùng 20 px cho đoạn đọc Worker và 32 px cho mép vùng chính HR. [D1], [D2], [D5], [D8]

## §C. Bo góc

[đã đọc] Lớp CSS nền hiện có 10 cỡ số 2–36 px chưa kể tròn. Nút dùng biến nhóm action tròn. Thẻ thường dùng 24 px và sheet lấy 28 px. Digital Agency xem bo góc như thuộc tính phân nhóm bề mặt. Tài liệu Material hỗ trợ kích thước theo phần tử. [src/styles/zen-tokens.css:432](../../viecnhanh-prototype/src/styles/zen-tokens.css#L432), [src/app/globals.css:130](../../viecnhanh-prototype/src/app/globals.css#L130), [src/styles/kintra-tokens.css:117](../../viecnhanh-prototype/src/styles/kintra-tokens.css#L117), [D4], [D9]

| Bậc đề xuất | Dùng cho | Luật |
|---|---|---|
| 4 px | Ô vuông nhỏ, trạng thái nhỏ có nền | Vùng chạm độc lập với kích thước hình. |
| 8 px | Ô nhập và nút HR 40 px, khung thông báo trong trang | Đồng bộ ô nhập và nút nằm trên cùng hàng. |
| 12 px | Nút Worker 48 px, thẻ danh sách, khung bảng | Nút ứng tuyển bo vừa. Giữ nhãn trực tiếp và tương phản. |
| 16 px | Dialog và hai góc trên của sheet | Sheet chạm đáy dùng góc dưới 0. |
| Tròn | Chip lọc 28 px, avatar, nút icon tròn, thanh tiến độ | Chip r = 14 px theo chiều cao. Nhãn tĩnh giữ hình dễ phân biệt với chip bấm được. |

[suy luận] Khi hai bề mặt cùng tâm và cùng khoảng lùi, bo trong tối đa bằng bo ngoài trừ khoảng lùi, làm tròn xuống một mức có sẵn. Ví dụ khung 16 px và inset 8 px cho góc trong 8 px. Nếu khoảng lùi ≥ bán kính ngoài, dùng góc 0 hoặc bỏ viền trong. Công thức áp dụng cho bề mặt lồng nhau. Nút và chip là phần tử tương tác độc lập, dùng kích thước của chính chúng. Không có bằng chứng cho thấy bo nút 12 px làm người dùng tin hơn. Đây là quy ước để phân biệt nút gửi, bộ lọc và thẻ dữ liệu. [D4], [D9]

## §D. Chuyển động

[đã đọc] Code hiện có reveal 800 ms/stagger 45 ms, success 800 ms có back, gọi chuyển trang và shimmer 1.400 ms lặp. CSS và helper đã có một số nhánh giảm chuyển động. Cấu hình demo “slow” vẫn có thể chạy khi hệ điều hành bật giảm chuyển động do cách tính ở helper. Material mô tả easing theo loại chuyển đổi. Apple Developer nêu cách thay thế hiệu ứng chuyển động khi giảm chuyển động. [src/lib/motion.ts:10](../../viecnhanh-prototype/src/lib/motion.ts#L10), [src/lib/motion.ts:42](../../viecnhanh-prototype/src/lib/motion.ts#L42), [src/app/globals.css:364](../../viecnhanh-prototype/src/app/globals.css#L364), [D9], [D10]

| Tình huống | Thời lượng · easing · quãng dịch | Giữ hay bỏ |
|---|---|---|
| Nhấn nút | 80 ms · ease-out · 0 px | Giữ đổi nền/viền. Không co CTA. |
| Đổi lựa chọn | 120 ms · ease-out · 0 px | Giữ đổi nền, viền hoặc dấu chọn. Trạng thái chọn cập nhật ngay. |
| Mở bảng trượt | 220 ms · cubic-bezier(0,0,0.2,1) · 16 px dọc | Giữ một mặt và lớp nền mờ bằng opacity. |
| Đóng bảng trượt | 160 ms · cubic-bezier(0.4,0,1,1) · 16 px dọc | Giữ, trả focus về nút mở. |
| Chuyển trang | 0 ms · không easing · 0 px | Bỏ chuyển cảnh giữa danh sách và chi tiết. Giữ vị trí cuộn khi quay lại. |
| Hiện danh sách | 0 ms · không easing · 0 px | Bỏ reveal, stagger và hoạt ảnh khi lọc. |
| Chạy số điểm | 0 ms · không easing · 0 px | Bỏ đếm số. Hiện giá trị cuối cho HR, mức bằng chữ cho Worker. |
| Thanh tiến độ | 160 ms · ease-out · 0 px vị trí | Giữ thay đổi độ dài trên giá trị thực. Bộ đếm hạn hiển thị theo phút, không nảy. |
| Thông báo gửi/xong | 120 ms hiện, 100 ms ẩn · ease-out · 0 px | Giữ opacity. Lỗi và hành động cần thiết ở lại trong trang đến khi xử lý. |
| Khung chờ | 0 ms · không easing · 0 px | Giữ skeleton tĩnh nếu biết cấu trúc. Bỏ shimmer. |

[suy luận] Khi bật giảm chuyển động, đưa mọi chuyển cảnh trang, sheet, toast, thanh tiến độ và hiệu ứng chọn về 0 ms. Giữ thông báo, trạng thái bận, focus và tiến độ bằng chữ. Áp dụng biến đổi cài đặt khi đang mở app, ưu tiên cấu hình hệ điều hành. Thao tác trên máy yếu chỉ dùng opacity/transform nếu cần. Tối đa một chuyển cảnh phụ cùng lúc, tối đa 220 ms. Bỏ hiệu ứng lặp và blur khi cuộn. Khi mạng chậm, hiển thị dữ liệu khả dụng ngay, ảnh tải sau. Pilot trên Android tầm trung thật và Chrome mô phỏng CPU 4×, mạng 400 kb/s, RTT 400 ms. Mục tiêu mỗi tương tác chính ≤200 ms từ input tới phản hồi đầu tiên, đo riêng với thời gian API. [D8], [D9], [D10], [D12], [D13]

## §E. Chữ

[đã đọc] Body hiện 14 px, tracking −0,32 px. Body 16 px có tracking −0,36 px. Body nhỏ còn 12 px. CSS Text áp letter spacing giữa các đơn vị chữ, dấu tổ hợp gắn với ký tự nền. Giá trị âm có thể làm chữ gần nhau và dấu giữa hai cụm chữ khó đọc hơn tùy font, fallback và độ lớn. Chưa có bằng chứng lỗi dấu trong font hiện tại. Digital Agency khuyên chiều cao dòng ít nhất 1,5× với văn bản đọc. WCAG yêu cầu nội dung chịu được tùy chỉnh khoảng cách, không ấn định một cỡ chữ mặc định cho mọi site. [src/styles/zen-tokens.css:493](../../viecnhanh-prototype/src/styles/zen-tokens.css#L493), [D6], [D8], [D15], [D16]

| Bậc | Worker VI/JA | HR JA/EN |
|---|---|---|
| Nhãn phụ, metadata | 14/20 px. Dùng cho timestamp, chip và đơn vị. | 14/20 px. Bảng và label. |
| Thân bài, nút và nhập | 16/24 px. Đoạn mô tả Nhật dài có thể dùng 16/26 px. | 16/24 px trong form và chi tiết. |
| Tiêu đề nhóm/tên thẻ | 18/26 px | 18/26 px |
| Tiêu đề màn, lương thẻ | 22/30 px | 22/30 px |
| Số lương chi tiết hoặc tiêu đề lớn | 28/36 px | 28/36 px |

[suy luận] Giữ **5 bậc cỡ chữ**. Dùng tracking 0 cho Việt/Nhật, kể cả nút và số tiền. Kiểm trên Android thật, font mặc định và fallback, với “Trưởng ca”, “đã ứng tuyển”, “lương thực nhận”, “時給・休憩・就業場所”. Kiểm 200% zoom, màn 320 CSS px và phép thử text spacing của WCAG: line-height 1,5×, đoạn 2×, chữ 0,12em, từ 0,16em khi áp dụng cho ngôn ngữ. Không cắt dấu, nội dung hay focus. [D6], [D8], [D15], [D16], [D17]

[suy luận] Hiện yên Nhật và đơn vị ngay cạnh số. VI “1.480 ¥/giờ” và “Ước tính 205.000 ¥/tháng”. JA “時給1,480円” và “手取り目安 月205,000円”. Đây là số minh họa. Dùng số cùng bề rộng trong bảng, canh phải, cho cả cụm tiền xuống dòng khi thiếu chỗ. Tách lương cơ bản, tăng ca/phụ cấp có điều kiện, khấu trừ, ký túc xá/điện nước. Quy đổi VND nếu có nguồn và thời điểm tỷ giá, đặt trong phần giải thích. [B5], [B7], [L1], [src/lib/pay.ts:65](../../viecnhanh-prototype/src/lib/pay.ts#L65)

## §F. Trạng thái và lối thoát

[suy luận] Các trạng thái dưới đây là yêu cầu thiết kế để kiểm trong vòng kế tiếp. Giữ dữ liệu đang nhập và vị trí cuộn. Với dữ liệu cache, ghi thời điểm lần cuối. Khi phát lệnh mà mất kết nối, đối soát mã giao dịch trước khi báo thành công hoặc cho gửi lại. Khi quyền bị từ chối, ẩn dữ liệu nhạy cảm ngay cả khi có cache. Tải >300 ms dùng phản hồi tĩnh tại vùng đích. Thông báo trạng thái qua live region gọn, không đọc từng giây. Nút tải lại, sửa, đăng nhập và xin quyền có đích rõ. [D8], [D11], [D13], [D18]

| Bề mặt | Tải · Trống · Lỗi · Mất mạng | Hết hạn · Quyền · Xong một phần |
|---|---|---|
| Thẻ việc/danh sách | **Tải:** 3 khung tĩnh giữ chỗ. **Trống:** phân biệt không có tin và lọc ra 0. Cho xóa lọc hoặc mở hồ sơ nếu thiếu điều kiện. **Lỗi:** thử lại giữ bộ lọc. **Mất mạng:** tin đã xem gần đây kèm giờ cập nhật, hoặc nút thử lại. | **Hết hạn:** đánh dấu riêng tin lưu đã đóng, mở việc tương tự. **Quyền:** khách xem được, chỉ yêu cầu đăng nhập khi vào thao tác cần tài khoản. **Một phần:** có lương cơ bản, ca chưa rõ thì ghi rõ. Không hiện số ước tính thiếu dữ liệu. [B2], [D11], [D18] |
| Chi tiết việc | **Tải:** giữ chỗ tiêu đề/ca/lương. **Trống:** không tìm thấy tin, về danh sách. **Lỗi:** thử lại và giữ ID tin. **Mất mạng:** xem bản lưu và thời điểm, tạm khóa gửi. | **Hết hạn/tạm dừng:** nhãn và lý do, gợi ý tin đang mở. Hồ sơ đã gửi có lối xem riêng. **Quyền:** khách xem tin công khai, tin nháp không lộ dữ liệu. **Một phần:** phần ảnh/bản đồ lỗi vẫn đọc được chữ. Điều kiện tuyển thiếu thì có lối báo sai; tin chưa đủ để phát hành trả về HR. [B5], [L1], [D11] |
| Xác nhận gửi | **Tải:** “Đang gửi”, giữ câu trả lời và chặn nhấn lặp. **Trống:** thiếu bản hồ sơ hoặc dữ liệu việc, mở đúng chỗ để bổ sung. **Lỗi:** lỗi kiểm tra hiện cạnh trường, lỗi gửi giữ form. **Mất mạng:** nếu chưa gửi thì lưu câu trả lời. Nếu chưa rõ kết quả, kiểm tra đơn trước khi gửi lại. | **Hết hạn:** tin vừa đóng, giữ nội dung có thể dùng lại và mở tin khác. **Quyền:** đăng nhập xong quay lại. Visa chưa đủ hoặc chưa rõ có lý do và lối tự khai lại/tra cứu. **Một phần:** đơn đã nhận mà chat lỗi vẫn hiện mã đơn và hạn, cho kết nối lại chat. [B3], [L3], [D11], [D13] |
| Hồ sơ đã gửi | **Tải:** khung tĩnh, không hiện trống sớm. **Trống:** “Chưa gửi hồ sơ nào” và CTA xem việc. **Lỗi:** thử lại và giữ nhóm đang xem. **Mất mạng:** trạng thái cũ có giờ đồng bộ, khóa quyết định cần dữ liệu mới. | **Hết hạn:** nêu lý do quá 24 giờ, mở tối đa 3 tin khác. **Quyền:** đăng nhập lại, chỉ xem đơn của mình. **Một phần:** có lời mời nhưng thiếu giờ/link, ghi cần HR cập nhật và lối hỗ trợ. Nếu chat lỗi, cập nhật trong app vẫn đọc được. [B2], [B8], [D11], [S2] |
| Dựng hồ sơ | **Tải:** tiến trình khi khôi phục nháp, không mặc định câu trả lời. **Trống:** vào bước 1. **Lỗi:** lỗi theo trường, thử lại hoặc tiếp tục nháp. **Mất mạng:** lưu từng bước ở thiết bị nếu có khả năng, hiện trạng thái chưa đồng bộ. | **Hết hạn:** phiên hoặc tư cách hết hạn, vào lại đúng bước hoặc tra quyền làm việc. **Quyền:** cần tài khoản khi lưu lên hệ thống. Không chặn luồng vì quyền camera. **Một phần:** nháp 1/3 hoặc 2/3, cho tiếp tục và chỉnh. AI lỗi thì vẫn xem việc. [B10], [L3], [D11] |
| Danh sách HR | **Tải:** khung cột và hàng tĩnh. **Trống:** tách chưa có đơn và bộ lọc ra 0, mở tin hoặc xóa lọc. **Lỗi:** thử lại giữ bộ lọc. **Mất mạng:** chỉ hiện cache khi phiên và quyền còn hợp lệ, khóa thao tác hàng loạt. | **Hết hạn:** đưa hàng vào nhóm hết hạn, ghi thời điểm và khóa quyết định. **Quyền:** không thuộc công ty/tin, về danh sách được cấp quyền hoặc xin quyền. **Một phần:** nếu mời nhóm chỉ thành công một phần, hiện X/Y thành công và lý do từng dòng lỗi, chỉ thử lại dòng lỗi. [B11], [D2], [D11] |
| Chi tiết ứng viên HR | **Tải:** khung dữ liệu và panel quyết định ở trạng thái bận. **Trống:** hồ sơ bị gỡ hoặc không có, về đúng tin. **Lỗi:** giữ lịch/lý do đã chọn, kiểm kết quả rồi thử lại. **Mất mạng:** khóa quyết định, giữ nháp thao tác nếu còn quyền. | **Hết hạn:** hiện giờ hết hạn và dòng thời gian. **Quyền:** đọc/ra quyết định được kiểm riêng; sang hồ sơ được phép. **Một phần:** quyết định lưu được nhưng lịch hoặc chat lỗi, hiện đúng phần đã lưu và nút gửi lại phần lỗi. [B11], [D11], [D13] |
| Form HR | **Tải:** đọc JD đang xử lý, có lối nhập tay. **Trống:** chọn nguồn hoặc tạo nháp. **Lỗi:** tóm tắt lỗi đầu form, link tới từng trường. **Mất mạng:** giữ nội dung nháp, báo trạng thái lưu, chờ kết nối để gửi duyệt. | **Hết hạn:** nháp cũ hoặc phiên hết hạn, tải bản mới và xử lý xung đột trước khi gửi. **Quyền:** công ty chưa xác minh chỉ được lưu nháp theo quyền. **Một phần:** AI đọc được một phần thì gắn “Cần kiểm tra”, dẫn câu nguồn và cho hoàn tất tay. Sau submit có mã và trạng thái chờ duyệt. [B4], [L1], [D11] |

[suy luận] State hồ sơ theo thứ tự **Đã gửi → HR đang xem → Mời phỏng vấn → Đề nghị tuyển → Đã nhận việc**, với nhánh **Từ chối** và **Quá hạn**. Cam kết 24h áp cho phản hồi đầu tiên theo quy tắc nghiệp vụ của sản phẩm. Một lần mở hồ sơ của HR không dừng hạn. Mời phỏng vấn có giờ và hình thức, còn offer có điều kiện chấp nhận. Gửi theo JST từ phía server. Báo qua chat theo kênh đã nối, app giữ trạng thái gốc khi chat lỗi. [B2], [B8], [S2], [src/lib/store.ts:21](../../viecnhanh-prototype/src/lib/store.ts#L21)

## §G. Độ tin cậy

| Tín hiệu | Vị trí và số lần | Điều kiện hiển thị |
|---|---|---|
| Công ty đã xác minh | [suy luận] 1 dấu cạnh tên trên thẻ, 1 lần có chữ ở đầu chi tiết. Mở thông tin xác minh bằng 1 lần bấm. | Chỉ hiện khi quy trình đã xác minh, nêu rõ phạm vi xác minh và thời điểm. Địa chỉ/người tuyển và liên hệ công khai theo vai trò. [L2], [R3] |
| Phí, đặt cọc và chi phí khác | [suy luận] 1 lần ở chi tiết, nhắc 1 dòng khi xác nhận gửi nếu chính sách “Ứng tuyển miễn phí” áp dụng. | Chỉ cam kết phần do nền tảng và nhà tuyển kiểm soát. Tách tiền ký túc xá, điện nước, chi phí chuyển nhà và đơn vị thu. Cho báo yêu cầu chuyển tiền. Quy định thu phí giới thiệu có điều kiện theo mô hình. [L8], [B9], [R3] |
| Lương nhìn thấy và đối chiếu được | [suy luận] 1 khối ở mỗi bề mặt thẻ và chi tiết. Bảng chi tiết mở bằng 1 lần bấm. | Cơ sở tính, kỳ trả, phụ cấp có điều kiện, khoản cố định và vượt, khấu trừ. Ghi ước tính sát số. Không lấy tiền tăng ca đỉnh để làm lương chính. [L1], [B5], [R1] |
| Nhà máy và đường đi | [suy luận] Thành phố 1 lần trên thẻ, nơi làm và đường đi 1 khối chi tiết. Ảnh ở bên dưới. | Dùng ảnh thật có nguồn và gắn đúng site khi có. Đánh dấu ảnh minh họa. Khoảng cách đường chim bay ghi đúng loại, không đổi sang phút đi làm. [L2], [B1], [B4], [R1] |
| Cam kết 24h và quyền riêng tư | [suy luận] 1 dòng trước gửi, 1 hạn thực trên thẻ đơn. Nêu bên nhận và dữ liệu chia sẻ ngay trước nút gửi. | Có trạng thái quá hạn và đường thoát. Tình trạng tự khai tách khỏi xác minh giấy tờ. Thông báo chat mở về đúng đơn và tránh để lộ dữ liệu cá nhân. [L3], [L4], [B8], [R3] |
| Xếp hạng và tài trợ | [suy luận] 1 nhãn chữ trên thẻ tài trợ, lý do phù hợp trong chi tiết. | Tin tài trợ chỉ lên đầu trong cùng mức phù hợp. Tuyển gấp là nhãn. Nêu tiêu chí việc, dữ liệu đã dùng và cách sửa dữ liệu. Không dùng “Tài trợ” hoặc điểm AI thay dấu xác minh. [L3], [S2] |

## §H. Kế hoạch chỉnh

[suy luận] Thứ tự phụ thuộc là trường tin bắt buộc → form và xuất bản → chi tiết và thẻ → gửi và trạng thái → hoàn thiện giao diện. Mốc hình học đo ở 375×812 và 1440×900, cả hai ngôn ngữ của từng vai. Các địa chỉ file bên dưới là mốc đã đọc. Việc kiểm là tiêu chí cho vòng triển khai. [S1], [S2], [L1], [D8]

| Mức · bề mặt | Hiện tại · file:dòng | Đích và cách kiểm |
|---|---|---|
| Must 01 · Dữ liệu tin / form | Thiếu giờ cụ thể, ngày nghỉ, mô tả và các trường luật. `src/lib/data.ts:175`, `src/components/hr/JobForm.tsx:28` | Đủ 6 mục quảng cáo và điều kiện §A3. Nháp được lưu thiếu. Ca qua nửa đêm, hữu hạn có/không gia hạn, cố định tăng ca và phái cử phải đi trọn form → preview → chi tiết ở cả VI/JA. [L1], [L2] |
| Must 02 · Thẻ việc | Row thiếu city, shift, start. `src/components/JobSummaryCard.tsx:80` | Giữ thứ tự 4 cụm PO. Lề 8, đệm 12. Ba fixture chuẩn thấy đủ 3 thẻ 375×812. Kiểm ca luân phiên, kèm mốc có dữ liệu và mốc chưa rõ. [B1], [R1], [R2] |
| Must 03 · Chi tiết | Hai lớp lề/đệm 20+24 và khu facts chia đôi. `src/app/worker/jobs/[id]/page.tsx:69`, `:167` | 1 cột, 343 px đọc ở 375. Nơi làm chỉ 1 khối, ca có giờ, 2–4 nhiệm vụ, CTA 64 px + safe area. Kiểm đọc không cuộn ngang và focus cuối trang không bị che. [L1], [D5], [D8] |
| Must 04 · Lương | Thẻ chỉ net/tháng. Mô hình dựa trên giờ/thuế mẫu. `src/components/JobSummaryCard.tsx:105`, `src/lib/pay.ts:6` | 1 lương cơ bản rõ đơn vị và 1 thực nhận có nhãn nếu đủ đầu vào. Kiểm ca đêm, tăng ca cố định, có/không ở ký túc. Đối chiếu số và dấu phân cách VI/JA. [L1], [B5] |
| Must 05 · Onboarding và gửi | Quét thẻ, đã chọn sẵn câu trả lời. `src/app/worker/onboarding/page.tsx:61`, `src/app/worker/jobs/[id]/page.tsx:319` | 3 bước tự khai, 0 ảnh/số thẻ trong giai đoạn chọn. Câu hỏi phải tự xác nhận. Kiểm khách từ detail quay đúng tin, camera bị chặn và thiếu dữ liệu vẫn có lối tiếp tục. [L3], [L4] |
| Must 06 · Gửi hồ sơ | Gate store chỉ tránh trùng đơn đang mở và kiểm tin open. `src/lib/store.ts:169` | 1 quyết định gửi có đối soát ID, kiểm quyền và dữ liệu sát thời điểm gửi. Kiểm nhấn đôi, refresh, mất mạng sau khi server nhận, HR đóng tin cùng lúc. Mỗi lượt gửi hợp lệ có 1 đơn. [L3], [D11] |
| Must 07 · Hồ sơ và quyết định | `approved` dùng cho phỏng vấn và nhận offer. `src/lib/store.ts:21`, `:197`, `src/app/hr/candidates/[id]/page.tsx:54` | 5 trạng thái tiến trình §F và 2 nhánh cuối. Hạn 24h theo JST. Chỉ mở ngày đầu sau chấp nhận offer. Kiểm đúng quanh mốc 23:59 và 24:00 với hai vai. [B8], [S2] |
| Must 08 · 8 bề mặt / trạng thái | Có empty một số nơi. Nhiều nhánh gửi/lỗi gộp. `src/app/worker/jobs/layout.tsx:143`, `src/app/worker/jobs/[id]/page.tsx:296`, `src/components/hr/CandidateTable.tsx:83` | Kiểm 7 nhóm trạng thái §F khi áp dụng và luồng thành công. Mỗi lỗi có 1 lối phục hồi. Đối soát thực tế trễ, lỗi server, offline, tin đóng và sai quyền. [D8], [D11] |
| Must 09 · HR công bằng | Quốc tịch ở danh sách và header. Dữ liệu Match được tính cho resume. `src/components/hr/CandidateTable.tsx:51`, `src/app/hr/candidates/[id]/page.tsx:65` | 0 quốc tịch/giới/tuổi/quê quán trong danh sách, chi tiết quyết định và xếp hạng. Kiểm hai hồ sơ cùng năng lực, khác thuộc tính cá nhân, có cùng kết quả. Hạn, visa và lý do xếp hạng đọc được. [L3], [L4], [L5], [L6] |
| Must 10 · Khách, ngôn ngữ và bộ lọc | Lọc nhanh 5 cấu hình và 4 picker. Worker config còn EN. Chatbot đã có trong nav. `src/app/worker/jobs/layout.tsx:28`, `:109`, `src/lib/store.ts:46`, `src/components/worker/Shell.tsx:14` | 4 bộ lọc chính, 2 locale Worker và có Chatbot. Khách mở list/detail trực tiếp. 0 khối mời đăng nhập ở đầu list. Kiểm deep link EN cũ về VI/JA và HR vẫn chọn JA/EN. [S1], [S2], [D8] |
| Must 11 · Form đăng tin và preview | Thiếu/flag báo ở khối cuối. Có bản preview, nhưng REQUIRED có EN. `src/components/hr/JobForm.tsx:28`, `:314`, `:510`, `:624` | 1 bảng lỗi đầu form có link theo trường, 2 bản preview Worker. Tin chưa xác minh chỉ lưu nháp. Kiểm dữ liệu flag chưa duyệt, văn bản mâu thuẫn, trường luật bị bỏ và đổi ngôn ngữ giữ nội dung. [B4], [L1], [D11] |
| Should 12 · Mật độ list | OpportunityMap và Featured đứng trước thẻ thường. `src/app/worker/jobs/layout.tsx:157` | Ngân sách phần đầu ≤192 px. Đưa diễn giải bản đồ cơ hội vào mở rộng, dùng cùng chiều cao thẻ thường cho tin nổi bật đầu. Đo 2 locale, khách và đã đăng nhập. [D1], [D5], [B1] |
| Should 13 · HR danh sách và chi tiết | Dashboard khóa vào tin mẫu, kế hoạch tuyển và 4 KPI đứng trước bảng. Cột điểm có meter riêng. `src/app/hr/page.tsx:27`, `src/app/hr/page.tsx:69`, `src/components/hr/CandidateTable.tsx:64`, `src/app/hr/layout.tsx:74`, `src/app/hr/candidates/[id]/page.tsx:60` | Bảng 48/64 px, khung 1.128 px, lọc theo tin, thấy hạn và trạng thái. Kế hoạch tuyển mở từ tóm tắt. Kiểm hai tin của HR, tên dài, mở hàng bằng bàn phím và 20 ứng viên không cuộn ngang ở 1440. [D2], [D5], [B11] |
| Should 14 · Bo góc và chạm | Mười bậc số, nút tròn. `src/styles/zen-tokens.css:432`, `src/app/globals.css:130`, `:225` | 4 bậc số + tròn, chip cao 28, vùng bấm 44×44 px. Quan sát Computed Styles và bounding box, kiểm focus/chạm chip liền kề. [D4], [D7], [D8], [D9] |
| Should 15 · Chữ | Cỡ thân bài 14 px và tracking âm. `src/styles/zen-tokens.css:478`, `src/app/globals.css:68` | 5 bậc, thân bài 16/24, tracking 0. Kiểm VI/JA 375 px, long string, 200% và text spacing WCAG. [D6], [D8], [D15] |
| Should 16 · Motion | Reveal 800 ms, success nảy và shimmer lặp. `src/lib/motion.ts:15`, `src/app/worker/jobs/[id]/page.tsx:290`, `src/app/globals.css:364` | Hiệu ứng ≤220 ms. 0 stagger, 0 shimmer, giảm chuyển động 0 ms. Quay luồng trên Android thật hoặc dùng trace. Kiểm thay đổi cài đặt khi sheet đang mở. [D9], [D10], [D12] |
| Should 17 · Tín hiệu tin cậy | Có verified boolean, nhà máy/ảnh minh họa, chưa có phạm vi xác minh hoặc lối báo tin ở thẻ. `src/lib/data.ts:195`, `src/components/JobSummaryCard.tsx:95`, `src/app/worker/jobs/[id]/page.tsx:78` | 1 dấu trên thẻ, 1 giải thích ở chi tiết, 1 mục công khai phí và lối báo trong 1 lần bấm. Kiểm tin verified, đang xác minh và đã thu hồi. [L2], [R3] |
| Could 18 · Đi làm và xác thực nghiên cứu | Distance tính từ tọa độ thành phố. `src/app/worker/jobs/layout.tsx:73`, `src/app/worker/jobs/[id]/page.tsx:109` | Test 8 người theo §A2, ghi lý do bỏ và thời gian hiểu. Chỉ hiển thị phút theo tuyến khi có dữ liệu tuyến; kiểm ca kết thúc sau giờ phương tiện hoạt động. [R1], [R2], [B1] |

## §9. Phản biện quyết định PO

Không đề xuất lật quyết định đã chốt. Hai điểm cần hiểu khi triển khai:

- [suy luận] Chip **28 px là chiều cao nhìn thấy**. Vùng chạm 44 px. WCAG 2.2 AA nói ngưỡng 24 CSS px với các ngoại lệ cụ thể. Android khuyến nghị 48 dp cho target native. Chọn 44 CSS px cho web trên danh sách dày, 48 px cho CTA và hàng thao tác. Kiểm bằng máy thật. Các đơn vị và mục đích của hai nguồn khác nhau. [D7], [D8]
- [suy luận] Thành phố/ca nằm cùng cụm nhận diện dưới công ty. Mốc bắt đầu nằm cuối cụm đó nếu đáng tin cậy. Thứ tự điều kiện → lương → đề xuất giữ nguyên. Bảy tầng DS, bảng màu Global và thang brand 12 bậc từ `#1b22a7` giữ theo brief. Các con số ở báo cáo là chuẩn đề xuất để kiểm. [B1], [R1], [R2], [S3]

## §10. Nguồn

### Repo chỉ đọc

- [đã đọc] [S1] · Sitemap. [S2] · Luồng. [S3] · Tổng hợp DS. [S4] · Kết luận và A của audit. Code hiện tại đã bổ sung Chatbot, 4 picker, lề danh sách 8 px và dữ liệu tin HR nối về Worker. File thẻ thực tế nằm ở `src/components/JobSummaryCard.tsx`. [src/app/worker/jobs/layout.tsx:109](../../viecnhanh-prototype/src/app/worker/jobs/layout.tsx#L109), [src/components/worker/Shell.tsx:10](../../viecnhanh-prototype/src/components/worker/Shell.tsx#L10), [src/lib/store.ts:341](../../viecnhanh-prototype/src/lib/store.ts#L341)

### Sản phẩm

- [đã đọc] [B1] · Baitoru, danh sách sản xuất Tokai. [B2] · Indeed Japan, quản lý việc đã lưu/đã nộp. [B3] · Timee, xác nhận đăng ký. [B4] · Timee, tạo mẫu tuyển. [Hướng dẫn Worker Timee](https://worker-help.timee.co.jp/hc/ja/articles/16772964627353)
- [đã đọc] [B5] · Guidable Jobs, việc Toyota. [B6] · YOLO JAPAN, danh mục lắp ráp. [B7] · YOLO JAPAN, tin 35148. [B9] · Apna, thợ xưởng.
- [đã đọc] [B8] · Glints, hoạt động đơn. [B10] · Glints, tạo CV từ hồ sơ. [B11] · LinkedIn Recruiter, quản lý ứng viên.
- Không mở được tin chi tiết Townwork, Baitoru ID 163585886, YOLO WORK mẫu Toyohashi và TopCV mẫu Taisun. Không đoán nội dung và không tính những trang lỗi vào benchmark. [Townwork](https://townwork.net/viewjob/jobid_4e4f834d2289125d/), [Baitoru chi tiết](https://www.baitoru.com/jobdetail/163585886), [YOLO WORK](https://work.yolo-japan.com/en/jobs/01a16323-ecff-7751-91f8-1e54eb8aeca1), [TopCV](https://www.topcv.vn/viec-lam/cong-nhan-dong-goi-lam-viec-theo-ca-san-xuat/2294232.html)

### Luật và nghiên cứu

- [đã đọc] [L1] · Cục Lao động Kanagawa/MHLW, điều kiện tuyển và sửa đổi 4/2024. [L2] · MHLW, sáu trường quảng cáo. [L7] · 職業安定法. [Phân loại mô hình cung cấp tin và giới thiệu việc](https://www.mhlw.go.jp/stf/shoukaibosyuukubun.html)
- [đã đọc] [L3] · MHLW, hỏi đáp tuyển dụng công bằng và AI. [L4] · Cục Lao động Aichi, tự khai và xuất trình thẻ sau quyết định tuyển. [L5] · Điều 5 Luật Cơ hội việc làm bình đẳng. [L6] · MHLW, giới hạn tuổi. [L8] · MHLW, phí giới thiệu. [L9] · ISA, ngành 工業製品製造業 cho 特定技能1号. [L10] · ISA, trình tự hợp đồng và tư cách lưu trú.
- Một số trang trên moj.go.jp không tải được trong lượt tra cứu. Dùng cổng ssw.go.jp của Cục Xuất nhập cảnh cho quy trình 特定技能 và MHLW/Aichi cho mốc kiểm thẻ. [FAQ ISA không mở được](https://www.moj.go.jp/isa/policies/ssw/faq.html)
- [đã đọc] [R1] · En Baito, khảo sát điều kiện. [R2] · Shufu JOB, khảo sát việc làm. [R3] · MHLW, khảo sát lao động nước ngoài 2024.

### Thiết kế và khả năng tiếp cận

- [đã đọc] [D1] · Atlassian Spacing. [D2] · Carbon Data Table. [D3] · Shopify Polaris Stack. [D4] · Digital Agency Card. [D5] · SmartHR spacing layout. [D6] · Digital Agency Typography. [Digital Agency Spacing](https://design.digital.go.jp/dads/foundations/spacing/), [Digital Agency Corner Shapes](https://design.digital.go.jp/dads/foundations/corner-shapes/)
- [đã đọc] [D7] · Android touch targets. [D8] · WCAG 2.2. [D9] · Tài liệu triển khai Material Android. [D10] · Apple Developer Reduced Motion. [D11] · Carbon Empty States. [D12] · web.dev animation. [D13] · WAI-ARIA Dialog. [D14] · Digital Agency spacing. [D15] · CSS Text. [D16] · W3C Japanese Layout Requirements. [D17] · Apple Larger Text. [D18] · Atlassian Skeleton. [Material Shape](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Shape.md)
- Apple HIG Layout, Buttons, Motion và trang Material 3 Motion chỉ trả vỏ JS hoặc không có thân bài trong lượt mở. Dùng tài liệu Apple Developer và Material Android đã đọc để đối chiếu. Các con số riêng của báo cáo được đánh dấu [suy luận]. [Apple Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Apple Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion), [Material 3 Motion](https://m3.material.io/styles/motion/easing-and-duration)

[S1]: ../../context/other/sitemap.md
[S2]: ../../context/other/user-flow.md
[S3]: ../../context/other/ds-kintra-tong-hop.md
[S4]: ../../context/other/audit-ux-codex.md
[B1]: https://www.baitoru.com/tokai/jlist/production/
[B2]: https://jp.indeed.com/help/job-seekers/articles/205332490?hl=ja
[B3]: https://timee.co.jp/
[B4]: https://timee.co.jp/client/step/step02/
[B5]: https://jobs.guidable.co/en/offers/2680
[B6]: https://www.yolo-japan.com/en/sitemap/job-category/181
[B7]: https://www.yolo-japan.com/en/recruit/job/details/35148
[B8]: https://help.glints.com/hc/en-us/articles/38979250512025-See-the-Job-Application-Status-on-the-Glints-App
[B9]: https://www.apna.co/job/sangamner/factory-worker-692035139
[B10]: https://help.glints.com/hc/en-us/articles/49175868569369-Generate-Your-CV-from-Your-Profile-on-the-Glints-App
[B11]: https://www.linkedin.com/help/recruiter/answer/a414566
[L1]: https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/content/contents/002134773.pdf
[L2]: https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/haken-shoukai/r0604anteisokukaisei1_00006.html
[L3]: https://kouseisaiyou.mhlw.go.jp/question.html
[L4]: https://jsite.mhlw.go.jp/aichi-roudoukyoku/hourei_seido_tetsuzuki/shokugyou_taisaku/_79409/kousei_answer_5508.html
[L5]: https://www.mhlw.go.jp/web/t_doc?dataId=73075000&dataType=0&pageNo=1
[L6]: https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/topics/tp070831-1.html
[L7]: https://www.mhlw.go.jp/web/t_doc?dataId=75001000&dataType=0&pageNo=1
[L8]: https://www.mhlw.go.jp/content/11650000/001377232.pdf#page=7
[L9]: https://www.ssw.go.jp/about/visa/industrial_product_manufacturing_1/
[L10]: https://www.ssw.go.jp/en/about/step/
[R1]: https://corp.en-japan.com/newsrelease/2025/40778.html
[R2]: https://www.bstylegroup.co.jp/news/27806/
[R3]: https://www.mhlw.go.jp/stf/newpage_61317.html
[D1]: https://atlassian.design/foundations/spacing/
[D2]: https://carbondesignsystem.com/components/data-table/style/
[D3]: https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/stack
[D4]: https://design.digital.go.jp/dads/components/card/usage/
[D5]: https://smarthr.design/products/design-patterns/spacing-layout-pattern/
[D6]: https://design.digital.go.jp/dads/foundations/typography/
[D7]: https://developer.android.com/guide/topics/ui/accessibility/views/apps-views
[D8]: https://www.w3.org/TR/WCAG22/
[D9]: https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md
[D10]: https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria/
[D11]: https://carbondesignsystem.com/patterns/empty-states-pattern/
[D12]: https://web.dev/articles/animations-guide
[D13]: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
[D14]: https://design.digital.go.jp/dads/foundations/spacing/
[D15]: https://www.w3.org/TR/css-text-3/
[D16]: https://www.w3.org/TR/jlreq/
[D17]: https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria/
[D18]: https://atlassian.design/components/skeleton/usage
