---
title: Audit UX đầy đủ tính năng, màn, component, trạng thái, màu nhấn (Codex)
type: Research
ban_goc: viết tay
nguon: ~/codex-runs/2026-12-21-1530-kintra-audit-ux/result.md
dong_bo: 2026-12-21
---

# Audit độ đầy đủ UX của KINTRA

**21/12/2026 · Worker 375 px · HR 1440 px · Phục vụ quyết định trước khi build Design System**

## Kết luận

| Câu hỏi | Điểm | Quyết định |
|---|---:|---|
| 1. Đủ tính năng | 39/52 | Đã có nhiều tính năng để demo. Ưu tiên nối dữ liệu tin tuyển, tư cách lưu trú, quyết định tuyển và ca làm giữa hai vai. |
| 2. Đủ màn và nhánh | 13/22 | Luồng chính và nhiều nhánh nghiệp vụ đã có. Cần thêm các trạng thái phục hồi và hoàn thiện các điểm chuyển giữa hai vai. |
| 3. Đủ component | 21/28 | Có thể bắt đầu định nghĩa token và primitive dùng chung. Form field, feedback và bảng thao tác cần chuẩn hóa trước khi đóng thư viện v1. |
| 4. Đủ state component | 12/28 | Chưa đủ để lấy từng màn demo làm chuẩn component. Các state local đã có nhiều hơn các state được định nghĩa và tái sử dụng. |
| 5. Màu nhấn và hierarchy | 28/40 | Phần lớn task có thể tìm được trọng tâm. Ba hero mobile chiếm nhiều diện tích nhấn. Zalo có cặp màu cần sửa tương phản. |

**Bốn việc P0** gồm nối trạng thái tin HR với Worker, kiểm tra điều kiện tại thời điểm gửi hồ sơ, làm rõ lời mời phỏng vấn và offer, bảo toàn số dư theo ca xác nhận. Chốt các hợp đồng nghiệp vụ này trước khi tạo variant cho các luồng tương ứng. Có thể làm nền tảng DS song song.

### Phạm vi và độ tin cậy

- Đã xem [sitemap](input/sitemap.md), [user flow](input/user-flow.md), [luật chung](input/prd/00-chung.md), 8 PRD L1–L8, [brainstorm](input/2026-12-20-tinh-nang-man-hinh-luong.md), 11 file flow, 20 ảnh và mã nguồn đọc tại `/Users/vangau/Designathon-team7/viecnhanh-prototype/src`. Tên file code bên dưới tính từ `src/`.
- Flow viewer mô tả **92 mục màn/trạng thái, 89 URL phân biệt**. Nhãn tổng quan ghi **24 trang**. Đếm theo file nguồn được **26 `page.tsx`**, gồm 14 Worker, 9 HR, `/hub`, `/zalo-oa` và `/` redirect. `/hr/signup?view=status` dùng cùng route đăng ký. Dùng mục màn/trạng thái để đánh giá độ phủ, không dùng số route làm mẫu số.
- **Ảnh** xác minh nội dung và hierarchy ở thời điểm chụp. **Code** xác minh nhánh đã viết hoặc sai lệch dữ liệu có thể suy ra. **Flow** xác minh kịch bản được mô tả. **Cần thử** dùng cho thao tác browser, accessibility tree, đồng bộ giữa thiết bị, timeout và locale end-to-end. Web fetch và browser host đều không tải được bản Vercel trong lượt audit. Ảnh HR ứng viên có sidebar khác với `app/hr/layout.tsx` hiện tại. Giữ bằng chứng ảnh và code theo từng ngữ cảnh.
- P0 ảnh hưởng điều kiện ứng tuyển, trạng thái tuyển hoặc tiền. P1 ảnh hưởng hoàn thành, phục hồi hoặc khả năng dùng lại DS. P2 là tối ưu có thể theo sau. Tích hợp thật đã được loại khỏi scope demo theo các mục WON'T và LC-12.

## A. Bộ tiêu chí chấm

| Tiêu chí | Định nghĩa và cách đo | Thang 0–2 | Nguồn |
|---|---|---|---|
| C1 · Feature coverage | Dùng 26 mục §3.1–3.2 của brainstorm làm đơn vị. Đối chiếu PRD mới hơn, LC và route/code. Kiểm entry, thao tác, kết quả và handoff nếu feature đi qua hai vai. Benchmark dùng để phát hiện cơ hội, chấm riêng phần ngoài scope. | 0 thiếu hành động trọng tâm. 1 có phần demo hoặc một đầu nhưng thiếu outcome/handoff hay AC quan trọng. 2 có entry, thao tác và outcome chính trong phạm vi mô phỏng. | [NN/g Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/), [Indeed Job Search](https://jp.indeed.com/help/job-seekers/articles/204652920?hl=ja), [Indeed Employer Dashboard](https://www.indeed.com/help/employers/articles/how-to-use-the-indeed-scheduling-tool-to-schedule-interviews) |
| C2 · Screen coverage | Với mỗi luồng, kiểm sáu nhóm trạng thái áp dụng được **H** happy path/success, **E** lỗi và phục hồi, **Ø** dữ liệu trống/zero, **L** loading/đang xử lý, **G** gate/quyền, **X** ngoại lệ nghiệp vụ. Sheet/inline/redirect có giải thích đều có thể đạt. Đếm fixture để tìm và tái kiểm, chấm theo hậu quả của nhánh còn thiếu. | 0 happy path thiếu điểm đến. 1 có happy path, thiếu ít nhất một nhánh cần thiết hoặc nhánh không có lối ra. 2 có happy path và các nhánh cần cho demo với lý do và bước tiếp theo. | [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/), [Atlassian Empty State](https://atlassian.design/components/empty-state), [Atlassian Skeleton](https://atlassian.design/components/skeleton/usage), [Carbon Empty States](https://carbondesignsystem.com/patterns/empty-states-pattern/) |
| C3 · Component coverage | Dùng 14 họ component tối thiểu ở Phần B. Đối chiếu Worker, HR, và channel Zalo khi áp dụng. Xác nhận qua import/usage, HTML có semantics, token và khả năng dùng chung ở những màn cần cùng hành vi. | 0 thiếu pattern có thể dùng. 1 có UI nhưng rải inline hoặc thiếu một primitive quan trọng. 2 có primitive/pattern dùng lại ở phạm vi cần thiết. | [Atlassian component inventory](https://atlassian.design/components/), [Material 3 Components](https://m3.material.io/components), [Polaris Empty State](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/empty-state) |
| C4 · State coverage | Cho từng họ, rà state áp dụng theo input modality và nghiệp vụ. Với control, kiểm default, hover desktop, focus bàn phím, pressed, disabled, selected và busy khi có tác vụ async. Với dữ liệu, kiểm loading/empty/error. Với form, kiểm invalid, read-only, lỗi có hướng sửa và thông báo qua công nghệ hỗ trợ. | 0 chưa có state contract tương ứng. 1 một phần state hoặc một số màn có state. 2 đã có hành vi, style và semantics cho tập state áp dụng trong prototype. | [Material 3 Applying States](https://m3.material.io/foundations/interaction/states/applying-states), [Apple HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| C5 · Emphasis và tương phản | Đo % pixel xanh đậm và xanh nhạt trong khung nhìn đầu và toàn ảnh. Đếm cụm nhấn thị giác ở khung đầu, đối chiếu nhiệm vụ của màn và đo cặp màu quan trọng. Báo riêng lỗi tương phản, texture che chữ và thứ tự đọc. | 0 có lỗi tương phản ở CTA/thông tin chính hoặc không tìm được hành động thiết yếu. 1 thấy được tác vụ nhưng cụm màu cạnh tranh, che nội dung hoặc thứ bậc yếu. 2 có trọng tâm rõ và không phát hiện lỗi nghiêm trọng trong mẫu. | [NN/g Color](https://www.nngroup.com/articles/color-enhance-design/), [Apple HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [WCAG Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [WCAG Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |

Mỗi câu cộng độc lập, không tính điểm trung bình chung vì mẫu số và rủi ro khác nhau. Điểm 2 xác nhận độ phủ thiết kế hoặc triển khai có bằng chứng, không thay cho kiểm thử end-to-end hay chứng nhận WCAG. Việc không áp dụng loại khỏi danh sách state của từng component. Điểm C1 theo bundle thay vì kiểm từng acceptance criterion trong 49 MUST, 34 SHOULD và 3 COULD cấp yêu cầu của PRD.

### Benchmark có chọn lọc

| Sản phẩm | Hành vi công bố | Hàm ý cho KINTRA |
|---|---|---|
| Indeed Japan · Worker | Tìm và lưu việc, mở lại danh sách đã lưu/đã ứng tuyển. | KINTRA có lưu/bỏ lưu trên thẻ. List đã lưu có empty, việc đã đóng và lối gỡ lưu giúp hoàn thành nhu cầu “xem sau”. Ưu tiên P2. [Indeed Saved and Applied Jobs](https://jp.indeed.com/help/job-seekers/articles/205332490?hl=ja) |
| Indeed · HR | Dashboard quản lý ứng viên và lên lịch phỏng vấn. Có trạng thái hired riêng. | Chuẩn hóa ranh giới giữa mời phỏng vấn, gửi offer và đã nhận việc. P0 vì state này mở quyền sau tuyển. [Indeed Employer Tools](https://www.indeed.com/hire/resources/howtohub/hiring-guide-using-employer-tools?hl=en) |
| Timee · Gig Nhật | Kiểm giờ, điều kiện, đường đi trước khi đăng ký. Hướng dẫn trường hợp tiền về chậm vì lỗi tài khoản hoặc lịch ngân hàng. | Bổ sung pending, failed và bước xử lý khi ứng lương. Giữ chính sách phí và cách tính riêng của KINTRA. [Timee Worker Flow](https://worker-help.timee.co.jp/hc/ja/articles/16772964627353), [Timee Payout](https://worker-help.timee.co.jp/hc/ja/articles/16769784372249) |
| Baitoru · Tìm việc Nhật | Lọc theo ga/tuyến, ca, thời gian và lương. Một số tin có nội dung xem môi trường làm việc. | KINTRA có khoảng cách, ký túc xá và ảnh minh họa. Thử mức hữu ích của ga/tuyến ở Aichi, nhất là ca tối. P2. [Baitoru Features](https://www.baitoru.com/about/) |
| Glints · Worker | Xem trạng thái hồ sơ và có Chat to Apply ở các thị trường được hỗ trợ. | Dùng chuẩn nhìn thấy status và bước tiếp theo. Chat với HR nằm ngoài phạm vi L2/L7. [Glints Application Status](https://help.glints.com/hc/en-us/articles/38979250512025-See-the-Job-Application-Status-on-the-Glints-App), [Glints Chat Availability](https://help.glints.com/hc/en-us/articles/20326926268569-The-Chat-to-Apply-Feature-Availability) |

## B1. Tính năng × màn · 39/52

Thứ tự W01–W16 và H01–H10 dưới đây theo hai bảng brainstorm. Mã này phục vụ đối chiếu, không thay mã màn N/H trong PRD. Số thứ tự ảnh tham chiếu bảng B5.

| Tính năng | Màn và bằng chứng | Điểm | Thiếu / ưu tiên |
|---|---|---:|---|
| W01 · Khách xem việc | `/worker/jobs?demo=guest`, `/worker/jobs/mikawa-cnc?demo=guest`, L2-R01. Shortlist từ `jobs/layout.tsx` và CTA đăng nhập trong JD. | 2 | P2 · Giữ từ khóa và filter khi quay lại từ JD. Query từ khóa đã nằm trên URL, filter ở local state. |
| W02 · Đăng nhập và quay lại | `/worker?demo=guest`, sheet `zalo/line/phone`, `app/worker/page.tsx`, L1-R01–02. | 1 | P1 · Có 3 cách mô phỏng. Cần đường phục hồi khi hủy OAuth, OTP hết hạn/sai hoặc gửi lại, giữ return URL. |
| W03 · Hồ sơ 3 câu và giấy tờ | `/worker/onboarding?demo=new` và `?demo=scanned&step=1/2`, L1-R03–05, ảnh 02. | 1 | P0 · `Scanner.tsx` luôn trả dữ liệu mẫu khi chọn ảnh. Preview ảnh người dùng là ảnh nguyên bản trong khi nội dung nói đã che số. Dùng tài liệu mẫu được ghi nhãn và trạng thái rõ. |
| W04 · AI dựng hồ sơ và fit | `/worker/analyzing?demo=profile` → JD, `lib/scoring.ts`, ảnh 01, 05, 06. | 2 | P1 · Sau kết quả, đổi eyebrow khỏi “AI đang dựng hồ sơ”. Hiển thị đủ khác biệt giữa hồ sơ tự khai và dữ liệu đã kiểm. |
| W05 · Lương thực nhận | `/worker/jobs/mikawa-cnc` và `/worker/jobs/kariya-mill`, `PayCard` + `lib/pay.ts`, ảnh 05–06. | 2 | P1 · Đưa “đã/chưa trừ chỗ ở” sát giá ở danh sách thường và kết quả lọc, để so hai tin cùng cơ sở. |
| W06 · Gửi hồ sơ | `/worker/jobs/mikawa-cnc?demo=profile&sheet=apply` → sent, L2-R07–10, ảnh 04. | 1 | P0 · CTA, sheet và store dùng các điều kiện khác nhau. Dùng một rule kiểm visa, giấy tờ, trạng thái tin và hồ sơ hiện có tại thời điểm gửi. Câu hỏi quan trọng nên yêu cầu xác nhận có chủ ý. |
| W07 · Theo dõi 24h | `/worker/applications?demo=sent/viewed/approved/rejected/expired` theo flow 03. `Applications.tsx`, ảnh 07. | 2 | P1 · Thống nhất copy giữa N11 và Plus. 24h là hạn phản hồi với nhánh tự đóng. Duy trì đúng lý do và bước tiếp theo ở từng trạng thái. |
| W08 · Nâng hồ sơ từng tin | `/worker/improve?job=kariya-mill&demo=profile` → JD, L4-R01–02. JD ở ảnh 05. | 2 | P1 · Kiểm lại nhánh sửa xong điểm không đổi và nhánh hủy giữ dữ liệu. |
| W09 · Bản đồ cơ hội | `/worker/analyzing`, list `/worker/jobs`, `OpportunityMap.tsx`, `lib/opportunity.ts`, L1-R09. | 2 | P2 · Tách cách đọc “mở thêm 0 việc” với “chưa đủ dữ liệu để ước tính”. |
| W10 · Trợ lý AI | `/worker/ask`, `lib/ask.ts`, L2-R12. Code có gửi, chờ và link tin theo câu trả lời. | 1 | P1 · Sitemap ghi Ask cần đăng nhập, L2-R12.a cho phép khách hỏi. Chốt entry của trợ lý và Senpai theo intent. Kiểm nhánh thiếu nguồn trên 375 px. |
| W11 · Hỏi Senpai | `SenpaiSheet.tsx`, `worker/ask?demo=accepted`, JD và `Bento.tsx`, ảnh 03, 05–06. | 2 | P1 · Điểm chuyển từ ẩn danh sang lộ tên phải phụ thuộc đúng trạng thái đã nhận offer. |
| W12 · Báo việc/kết quả Zalo | `/zalo-oa?scenario=...`, flow 06, `lib/zalo-oa.ts`, ảnh 11. Có hỏi lại, kết quả, recommend pass/below, giới hạn tuần. | 1 | P1 · Kịch bản OA và app dùng trải nghiệm mô phỏng riêng. Chứng minh liên kết hồ sơ từ OA sang web và xác nhận đã bật/tắt thông báo theo loại tin. |
| W13 · Chuẩn bị ngày 1 | `/worker/start?demo=approved/accepted/shift-ok/plus-gifted`, ảnh 17. | 1 | P0 · `start/page.tsx` dùng `approved` để chọn hồ sơ offer. HR dùng cùng state khi mời phỏng vấn. L3-R04–05 cũng nối hai bước này trong demo, trong khi brainstorm mô tả mốc được nhận. Chốt state offer riêng và mốc ngày giờ trước khi chuẩn hóa UI. |
| W14 · Học an toàn | `/worker/safety?demo=accepted`, `?from=start`; câu hỏi, tiến độ, chứng nhận và đường về checklist. | 2 | P1 · Kiểm nộp câu sai, thoát giữa chừng và quay lại. PRD cho phép học trước trong nhánh mời phỏng vấn, ghi quy tắc mở bài học rõ. |
| W15 · Ứng lương | `/worker/wallet?demo=accepted/shift-ok`, ảnh 08, `app/worker/wallet/page.tsx` và `lib/store.ts`. | 1 | P0 · Mẫu và ví mở theo ca dùng cùng lịch sử ứng. Lương tính mặc định 8h/ca, không theo ca/kỳ của bản ghi. Cần đối chiếu cả max, phí và phần làm tròn. |
| W16 · Plus và học | `/worker/learn?cert=forklift`, `/worker/plus` và sheet, flow 11, ảnh 19–20. | 1 | P1 · Có hành trình học mẫu và gói. Gift cần nối từ HR. Phân biệt quyền lợi đang demo được với quyền lợi mới mô tả như CV/soi phiếu lương. |
| H01 · Đăng ký/xác minh | `/hr/signup`, `?view=status`, flow 07, L5-R01–08, ảnh 12. Lookup, 3 bước, pending, needs-info, verified. | 2 | P1 · Bổ sung state loading/service error cho lookup. Đối chiếu L5-R07.a khi refresh và quay lại đúng bước. |
| H02 · Tạo tin bằng AI | `/hr/jobs/new?step=form&sample=flawed`, `JobForm.tsx`, ảnh 14. Có nguồn, reading, flags, kiểm trường, preview và review. | 1 | P0 · HR lưu vào `customJobs/posts`, Worker list dùng `JOBS`, Worker detail dùng `jobById`. Tin mới được duyệt chưa nối sang Worker theo L6-R09.c–d. |
| H03 · Quản lý tin | `/hr/jobs`, `/hr/jobs/mikawa-cnc/edit`, `JobsTable.tsx`, ảnh 13. | 1 | P0 · Pause/Close của tin seed chưa làm Worker phản ánh trạng thái tin theo L6-R11.a. `findJob` ưu tiên job seed trước phiên bản đã sửa cùng ID. |
| H04 · Hồ sơ theo tin | `/hr/jobs/mikawa-cnc?demo=sent`, `/hr/jobs/mikawa-assy`, `CandidateTable.tsx`, L7-R02–03, ảnh 10 là màn tổng quan liên quan. | 2 | P1 · Dùng chung cột, status và bộ lọc với overview. Kiểm CTA chuyển tin, empty tuy không có hồ sơ và empty do filter. |
| H05 · Quyết định HR 24h | `/hr?demo=sent`, `/hr/candidates/a-me-mikawa-cnc-demo?demo=sent`, mode approve/decline, ảnh 09–10. | 1 | P0 · Mời, từ chối, nhóm và hết hạn có demo. Bổ sung hợp đồng outcome cho offer, quyết định đã đổi, và trường hợp hết hạn khi đang chọn lịch. |
| H06 · Dự báo nguồn | `/hr/jobs/new?step=preview&sample=clean` → tab Applicant forecast, `JobForm.tsx`, L6-R08. | 2 | P1 · Khi input còn thiếu, hiển thị “chưa đủ dữ liệu”. Không hiển thị 0 như kết quả dự báo hợp lệ. |
| H07 · Kế hoạch tuyển | `/hr`, `HirePlan.tsx`, ảnh 10. | 2 | P1 · Rà tên KPI và mẫu số giữa overview/list tin. Hai ảnh ghi 159 placed và 158 hired trong ngữ cảnh khác nhau. |
| H08 · Fast Hire/Boost | `/hr/plan?boost=mikawa-cnc&demo=hr-fast`, `BoostSheet.tsx`, ảnh 15. | 1 | P1 · Có config và quota mô phỏng. Worker chỉ đọc cờ `sponsored` và trạng thái open, chưa xét `until`. Kiểm hết hạn boost, xác nhận 0 người và Gift Plus sau offer. |
| H09 · Xác nhận ca | `/hr/attendance`, `lib/hr-state.ts`, ảnh 18. | 1 | P0 · Có Confirm/Undo và confirm all. `Shift.confirmed` boolean chưa biểu diễn vắng. Import hiện là toast mô phỏng, cần mô tả đúng và có bước preview nếu đưa vào pilot. |
| H10 · Gói và hóa đơn | `/hr/plan?demo=accepted`, `?change=fast`, ảnh 16. | 2 | P1 · Nhấn tổng tiền khi đổi gói và tách phí định kỳ/phí mỗi hire. Dùng cùng wording giá minh họa ở bảng, sheet và invoice. |

### Các luật chung ảnh hưởng trực tiếp đến DS

| Luật | Bằng chứng | Kết luận và ưu tiên |
|---|---|---|
| LC-01, 05 | `jobs/layout.tsx` lọc visa. JD có CTA khóa. `ApplySheet` và `store.apply` chưa dùng cùng guard. `Scanner.tsx` render ảnh gốc khi chọn file. | P0 · Eligibility và proof status phải là input bắt buộc của Apply + Document Verification. Trạng thái Raw/Sample/Verified cần copy riêng. |
| LC-02, 09, 10 | Ảnh 04, 15, 17, 20. Worker JobDetail/FitBadge dùng nhãn. HR có score. Promo gift hiển thị ở HR, Worker có fixture được tặng. | P1 · Giữ bảng so sánh Free/Plus minh bạch. Kiểm entitlement chỉ xuất hiện sau offer được nhận, không đổi ranking. |
| LC-03, 04 | Worker có nhãn Sponsored và sort theo group. `boost.until` có ở store. Ảnh 03 có các row “/tháng” thiếu từ “ước tính”, trong khi card nổi bật và JD có. Ảnh 03/06 và 17 hiển thị ngày bắt đầu khác nhau cho Mikawa trong các fixture khác nhau. | P1 · Định nghĩa `PromotionStatus` chung có hạn. `SalaryDisplay` bắt buộc kỳ lương, estimate và basis khi so sánh. |
| LC-06 | `wallet/page.tsx`, `store.withdraw`, ví mẫu và ví đã mở theo ca dùng cùng store. Ảnh 08 ghi earned ¥71.040, available ¥35.000, hold ¥35.520. | P0 · ¥520 do làm tròn xuống chưa có nhãn. Ví demo cần cách ly lịch sử mẫu. Chốt điều kiện mở ví ở LC-06 và L3-R11, rồi sửa cách diễn đạt “N14 hết khoá” ở L3-R05.c cho cùng nghĩa. |
| LC-07, 11 | `isExpired`, `decide`, `Applications.tsx`, ảnh 07, 09. Worker có expired + lựa chọn tiếp và HR có lý do từ chối. | P1 · Kiểm cùng deadline giữa detail, batch và Worker. Sau khi tin đóng, hồ sơ cũ còn hạn và kết quả có reason đúng locale. |
| LC-08, 12 | `lib/i18n.ts` trả về nguyên tiếng Việt khi key EN thiếu. JD sent dùng “Đang chờ · cam kết 24h” với 2 đối số và thiếu entry EN. Ảnh 11, 12, 19–20 có dấu hiệu demo. | P1 · Thêm hàng test VI/EN/JA, EN/JA HR, VI/EN OA. Chuyển nhãn demo lên trước lúc nhập tài liệu, đồng ý gói hoặc xác nhận giao dịch. |

## B2. Màn và trạng thái theo luồng · 13/22

Chữ cái theo rubric C2. Số ở đầu mỗi dòng là số mục `path` trong file flow. Trạng thái tồn tại trong code vẫn được ghi nhận nếu fixture chưa có. Route có `/a/b` trong query ở bảng B1 là danh sách giá trị thay thế, mỗi giá trị mở bằng URL riêng.

| Luồng · fixture | Màn/trạng thái có bằng chứng | Điểm | Màn hoặc nhánh cần bổ sung |
|---|---|---:|---|
| [01 · 11](input/flows/01-dang-nhap-ho-so.md) | H hub/guest/JD/sign-in/3 câu/kết quả, L scan/AI/upload, E upload quá 8 MB + thử lại, G nhập tay và visa, Ø AI không có kết quả đủ ngưỡng. Ảnh 01–02. | 1 | P0 · Review tài liệu demo/đọc ảnh sai và sửa trước khi xác minh. P1 · Auth bị hủy, OTP lỗi/hết hạn và quay lại đúng JD. |
| [02 · 8](input/flows/02-tim-ung-tuyen.md) | H list/JD/path/apply/sent, X fit thấp + improve + apply anyway, Ø lọc rỗng và sai visa trong code list, L submit, G guest/thẻ. Ảnh 03–06. | 1 | P0 · `unavailable` cho tin pause/closed hoặc thay đổi trong lúc ứng tuyển. P1 · Gửi lỗi/timeout, giữ câu trả lời, tách “chưa rõ đã gửi” khỏi thất bại. |
| [03 · 5](input/flows/03-theo-doi-ket-qua.md) | H sent → viewed → kết quả, X rejected/expired + việc thay thế, Ø chưa gửi trong `applications/page.tsx`, G theo hồ sơ. Ảnh 07. | 1 | P0 · Tách interview invited, offer received, accepted. P1 · Lịch đổi/hủy và hết hạn khi gợi ý còn dưới 3 việc. |
| [04 · 4](input/flows/04-sau-nhan-viec.md) | H safety/wallet/ask/profile, G ví khóa và xem mẫu, E partner down có retry và nút khóa, L chat. Ảnh 08. | 1 | P0 · Tách giao dịch mẫu và ví theo ca. P1 · Pending/failed/đã hoàn cho từng giao dịch và chỉ dẫn khi số dư bằng 0. |
| [05 · 7](input/flows/05-hr-duyet.md) | H overview/detail/invite/decline, X due/expired, Ø list rỗng theo tin ở flow 08, G cổng visa, branch batch trong `app/hr/page.tsx`. Ảnh 09–10. | 1 | P0 · Offer khi có quyết định tuyển. P1 · Batch kết quả một phần và slot/ứng viên đổi trạng thái trong khi chọn. |
| [06 · 7](input/flows/06-zalo-oa.md) | H onboarding 3 câu, kết quả, status, đề xuất và event, E hỏi lại, L typing, G ngưỡng và cap, X suppressed. Ảnh 11. | 2 | P1 · Chứng minh trạng thái deep link hết hiệu lực, mất liên kết hoặc người dùng tắt nhận đề xuất trước khi mở rộng sang OA thật. |
| [07 · 11](input/flows/07-hr-dang-ky.md) | H số pháp nhân → nhà máy → liên hệ → pending → verified, E sai định dạng/not found/consent/needs info, G chờ xác minh. Ảnh 12. | 2 | P1 · Mô phỏng tra cứu chậm, lỗi mạng, tiếp tục bản dở có vị trí rõ. Giữ 3 bước và link xem trạng thái. |
| [08 · 13](input/flows/08-hr-dang-tin.md) | H list/source/reading/edit/preview/review, E quà/flags/required, Ø no posts/no applicants, G pending chỉ nháp, X đóng tin. Ảnh 13–14. | 1 | P0 · Tin duyệt và trạng thái tin hiện đúng ở Worker. P1 · Đọc file thất bại/partial có manual entry, màn trả về sửa khi review needs changes. |
| [09 · 7](input/flows/09-hr-goi-day-tin.md) | H Basic/Fast, boost edit/review và wordmarks Worker, G khóa Basic và tin nháp, Ø dự kiến 0 người, X quota và sponsor duration trong UI. Ảnh 15–16. | 1 | P1 · Tạo fixture quota hết, boost hết hạn, không gửi được/đã gửi một phần. Tách trạng thái thay đổi gói và thay đổi boost. |
| [10 · 7](input/flows/10-ngay-dau-ung-luong.md) | H day-1 checklist, G mở ví theo accepted + confirmed, X gift và wallet sample, Ø lịch không có ca, HR Confirm/Undo. Ảnh 17–18. | 1 | P0 · Vắng/sửa giờ/đối soát nếu ca đã góp vào khoản ứng. P1 · Hiển thị chờ xác nhận ca và empty có hướng dẫn đúng đối tượng. |
| [11 · 12](input/flows/11-nang-ho-so-plus.md) | H cải thiện → học thử → Plus → trial/gift/expired, Ø hết gợi ý hoặc thiếu cert id, G locked/free, E câu trả lời sai có giải thích. Ảnh 19–20. | 1 | P1 · Xác nhận mua/gia hạn mô phỏng có thông tin kỳ, kết quả và lối tiếp tục. Kiểm CTA sticky và quay lại đúng bài sau khi đóng paywall. |

### Mười heuristic ảnh hưởng rõ nhất trong mẫu

| Heuristic | Điểm /5 | Bằng chứng |
|---|---:|---|
| Visibility of system status | 3 | Có timer, progress và feedback. Ảnh 01 dùng wording đang chạy ở kết quả, trạng thái offer/phỏng vấn lẫn ở code. |
| Match with real world | 3 | JPY, ca, chỗ ở sát nhu cầu. Cách nói “thực nhận” cần cùng basis ở JD/List/Ví. |
| User control and freedom | 3 | Có review/close, reset lọc và undo ca. Cần phục hồi theo ngữ cảnh khi gửi thất bại hoặc đổi lịch. |
| Consistency and standards | 3 | Token chung tốt. Sidebar HR khác giữa ảnh và code hiện tại. Badge và dạng tab chưa dùng chung một quy ước. |
| Error prevention | 2 | JobForm có blocker tốt. Gate gửi và thay đổi trạng thái tin chưa hội tụ. |
| Recognition rather than recall | 4 | Fit chips, recap giấy tờ, checklist, breakdown lương đều nhìn thấy. |
| Flexibility and efficiency | 3 | Có lọc nhanh, clone, batch. Việc đã lưu thiếu lối xem lại, sửa lỗi form dài cần đi thẳng đến field. |
| Aesthetic and minimalist design | 3 | Trọng tâm khá rõ. Dồn nhiều fit badge và chip ngang ở ảnh 03, ảnh 14 nhiều trạng thái đồng thời. |
| Error recognition and recovery | 2 | Có lỗi form, hồ sơ quá hạn có đề xuất. Thiếu lỗi gửi hồ sơ, lỗi đọc nguồn và payout từng giao dịch. |
| Help and documentation | 3 | “Vì sao hợp”, giải thích phí, Senpai và OA hiện diện. Cần nguồn, bước tiếp theo và nhãn demo ngay tại quyết định. |

Điểm heuristic bổ trợ tìm nguyên nhân, không cộng vào C1–C5.

## B3. Component inventory · 21/28

Chuẩn tối thiểu gồm primitive, pattern dùng chung và phần riêng theo ngữ cảnh. `components/ui.tsx` là nguồn chính cho primitive. `app/globals.css` map ZEN semantic token sang palette KINTRA và state CSS. `styles/zen-tokens.css` là nền tảng ZEN, `styles/palette-zalo.css` là skin của OA. Giữ ba lớp foundation token → semantic role → component token. Ví dụ phân vai accent cho CTA, selection, recommendation, và warning bằng token riêng dù có lúc cùng dùng một màu.

| Họ component | Hiện có trong code / màn | Điểm | Phần cần chuẩn hóa |
|---|---|---:|---|
| Action | `Button`, `Icon`, `.icon-btn`, link kiểu nút. Apply và action hàng HR. | 2 | P1 · Một mẫu CTA chính, secondary, destructive, icon button có tên truy cập, loading và lý do disabled. |
| Form field | `.field`, `.input`, native input/textarea/select, inline field helper trong `JobForm.tsx` và signup. | 1 | P1 · Primitive `Field` dùng chung cho label, required, help, error, prefix/suffix, read-only. |
| Selection | `Segmented`, `Toggle`, `.chip`, checkbox native. Lọc việc, câu hỏi, Boost, thanh trượt ví. | 2 | P1 · Dùng lớp hành vi rõ cho single select, multi-select, switch và slider. Giữ check/icon và text khi trạng thái đổi. |
| Picker / Search | `Picker` searchable và empty locale, native select lịch, form search trong `jobs/layout.tsx`. | 1 | P1 · Search field dùng lại với clear/results message, picker có keyboard theo pattern đã chọn. |
| Navigation | Worker `TopNav/BottomNav/TopBar`, HR `layout.tsx`, breadcrumb/back, locale segmented. | 2 | P1 · Active route chuẩn cho Company và nested routes. Chuẩn hóa navigation link, anchor tabs và segmented. |
| Overlay | `Sheet`, `PlusSheet`, `SenpaiSheet`, `BoostSheet`, Apply/confirm. Mobile bottom sheet, desktop dialog. | 2 | P1 · Slot title/body/footer, initial focus, đóng với dữ liệu chưa lưu, confirm destructive. |
| Badge / Identity | `FitBadge`, `MatchChips`, `Avatar`, `CompanyLogo`, HR `FitPill/StatusBadge/PostStatusBadge`. | 2 | P1 · Công bố taxonomy cho fit/verification/application/employment/promotion. Không dùng chung tick cho hai ý nghĩa quan trọng mà thiếu label. |
| Card / List | `JobRow`, `JobPass`, `JobCard`, `AppCard`, `Bento`, `Section`. | 1 | P1 · Dùng slot cho title, meta, salary basis, fit và action. Card/row tuyển dụng có thể dùng khác density trên hai vai. |
| Data table | `CandidateTable`, `JobsTable`; attendance và invoices xây inline. | 1 | P1 · Table wrapper cho sort, select, batch, actions, empty và summary. Cột thao tác nhiều nút cần ưu tiên rõ. |
| Feedback | `InlineNote`, `Toaster`, inline alerts/empty. `AIThinking`, `Preloader` phục vụ ngữ cảnh riêng. | 1 | P1 · `Alert/Banner`, `EmptyState`, `StatusMessage` và `LoadingRegion` chuẩn. Skeleton chỉ dùng khi biết layout đích. |
| File / Verification | `Scanner`, file input chứng chỉ, upload PDF mô phỏng và nút import ca. | 1 | P0 · Một contract file/verification có demo, checking, rejected, ready, failed, verified và consent đúng ngữ cảnh. |
| Progress / Metrics | `Meter`, `ScoreRing`, `Num`, `StatusSteps`, `AIThinking`, `HirePlan`. | 2 | P1 · Thống nhất indeterminate/determinate, format thời gian và cách announce milestone. |
| Pay / Billing | `PayCard`, `Num`, bảng ví/phí/hoá đơn, locale format, `lib/pay.ts`. | 2 | P0/P1 · Định nghĩa `Money`, `PayEstimate`, `BalanceBreakdown` và hàng giao dịch, lấy rule từ cùng nguồn dữ liệu. |
| Chat / Channel | `SenpaiSheet`, `worker/ask`; chat bubble, composer, quick replies ở `zalo-oa/page.tsx`. | 1 | P1 · Dùng lại `MessageBubble/Composer/QuickReply` và tách skin OA khỏi semantic state của message. |

## B4. State coverage theo component · 12/28

`hover` dùng cho pointer có hover. `focus-visible` dùng cho điều hướng bàn phím. `pressed` là phản hồi tạm thời, `selected`/on là trạng thái duy trì. `disabled` cần giải thích khi chặn một tác vụ, `read-only` vẫn đọc và sao chép được nếu loại field phù hợp. Loading, empty, error và permission là state của vùng hoặc tác vụ khi phù hợp. [Material 3 Applying States](https://m3.material.io/foundations/interaction/states/applying-states), [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

| Họ | Đã có bằng chứng | Điểm | State hoặc hành vi còn thiếu |
|---|---|---:|---|
| Action | `Button` có 6 variants, default/hover/active, global focus, disabled, busy với icon và `aria-busy`. Ảnh 04, 14. | 2 | P1 · Ưu tiên dùng cùng API cho inline action, kiểm busy khi label wrap và focus trên nền ink. |
| Form field | Default, hover/focus CSS, một số `aria-invalid` và `readOnly` ở signup, cờ AI và help ở JobForm. | 1 | P1 · Chuẩn hóa invalid + `aria-describedby`, validating, read-only và disabled. Đưa focus tới lỗi đầu, giữ giá trị sau retry. |
| Selection | `aria-pressed`, `role=switch` + checked, native checkbox/range, chọn/bỏ chọn filter. | 1 | P1 · Contract unavailable/disabled, indeterminate cho select all, Arrow key cho pattern radio/tab tương ứng, slider có value text và max rõ. |
| Picker / Search | Picker mở/đóng, selected, search `no results`. Search có query/empty/reset. | 1 | P1 · Listbox hiện là nút từng option, chưa có điều hướng phím mũi tên/roving focus. Thêm disabled/error giữ query khi cần. [WAI-ARIA APG Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) |
| Navigation | Active route, link mở sheet, `aria-current` tại HR. | 1 | P1 · Company đang `on:false`. Chuẩn hóa active/focus, sticky safe area, long label và tab semantics cho các panel thật. |
| Overlay | Native dialog, `aria-modal`, title, focus ban đầu/trap, Escape, scrim và sticky footer. | 1 | P1 · Kiểm focus quay lại trigger, busy/dismiss, viewport nhỏ/zoom/keyboard và footer không che control. Chỉ bỏ qua animation khi đã kiểm reduced motion runtime. |
| Badge / Identity | Fit 3 mức, status theo label, logo fallback và avatar chữ. | 1 | P1 · Map trạng thái nghiệp vụ theo nhóm, có unknown/pending/expired/revoked khi áp dụng. Dùng text của trạng thái ngoài màu. |
| Card / List | Hover, saved, applied, sponsored, guest. `JobRow` có nút lưu gắn `aria-pressed`. | 1 | P1 · Card unavailable, dữ liệu lương thiếu có nhãn, selected/visited rõ, không cắt status vì để chung dòng op. |
| Data table | Filter tabs, row status, selected batch, Confirm/Undo, empty tùy màn. | 1 | P1 · Chưa có contract sort/selection/partial-success chung. Chuẩn hóa disabled bulk, mixed selection, empty by filter và loading/error. |
| Feedback | Toast `role=status` và `aria-live`, note neutral/ink/warn, loading ở AI, OA typing và một số alert. | 1 | P1 · Empty/error/retry/loading chưa dùng chung. Chuẩn hóa severity và live region, thông báo status một lần, lỗi gắn field, banner quan trọng đủ thời gian đọc. |
| File / Verification | Scanner idle/scan/done, chứng chỉ idle/busy/ok/quá dung lượng. Không xin camera theo chủ đích demo. | 0 | P0 · Chưa có contract dùng chung cho nguồn ảnh/PDF/import. Thêm file reject, unreadable, retry/cancel/replace, sample và verified có tiêu chí khác nhau. |
| Progress / Metrics | Meter có aria-valuenow, step/timer và animate, OA typing. | 1 | P1 · Indeterminate, timeout, completion, zero/unknown; tránh timer đọc lại mỗi tick. |
| Pay / Billing | Ví locked/sample/active/partner-down/confirm/done; slider có disabled khi dưới ¥1.000. | 0 | P0 · Chưa có state contract giao dịch và đối soát. Pending/failed/reversed/duplicate request và stale balance cần kết quả rõ. |
| Chat / Channel | OA composer empty/typing/disabled, quick reply, role/text message và contextual cards. | 0 | P1 · Chưa có contract message delivery giữa các kênh. Bổ sung queued/failed/retry và CTA hết hiệu lực ở channel cần gửi. |

State rời rạc vẫn được ghi trong cột bằng chứng khi điểm 0. Điểm 0 dành cho họ thiếu state contract trọng yếu, ví dụ payout chưa có vòng đời giao dịch dù đã có màn thành công mô phỏng.

## B5. Màu nhấn từng ảnh · 28/40

### Cách đo và quy tắc đọc

- Đo cả **khung đầu** và **toàn ảnh**. Ảnh gốc xuất ở 2×. Khung đầu lấy phần trên cùng 375 × 812 CSS px với Worker, 1440 × 900 CSS px với HR, hoặc chiều cao ảnh nếu ngắn hơn. Đây là khung đo quy ước. Màn có thanh fixed có thể được chụp theo cách khác khi full-page capture.
- Dùng Pillow, RGB → resize nearest về 1/4 mỗi chiều → HSV thang byte. Tỷ lệ màu = số pixel đạt điều kiện / tổng pixel vùng đo. **Đậm** là H 133–186, S ≥ 90, V ≥ 65. **Nhạt** là H 133–186, 14 ≤ S < 90, V ≥ 215. Báo đến 0,1 điểm phần trăm. Mask gồm chữ, icon, nền và phần ảnh minh họa cùng hue. Phần màu ngoài dải như đỏ cảnh báo được đọc theo cụm, do đó các tỷ lệ không phải tách token tuyệt đối.
- **Cụm nhấn** đếm bằng mắt trên khung đầu. Tính nhóm gần nhau có một vai trò thị giác như hero, cảnh báo, CTA, khối lương hay bộ control. Đếm cả khối có typography/viền mạnh ở màn trung tính. Badge lặp tính theo nhóm, không tính viền hiện do focus như một CTA mới. Khoảng 1–2 nút nổi trội trên một view là hướng dẫn của Apple. Tổng cụm có thể cao hơn khi mỗi nhóm có vai trò rõ. [Apple HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- Dùng **60–30–10** để thảo luận nền chủ đạo, bề mặt phụ và emphasis, không chấm theo khoảng cách tới 10%. KINTRA dùng hai ngưỡng rà soát nội bộ **>20% đậm ở khung đầu** và **≥3 cụm cạnh tranh**. Dưới 1% vẫn đạt nếu hành động hoặc dữ liệu chính dễ tìm. [NN/g Using Color](https://www.nngroup.com/articles/color-enhance-design/)

Cột % ghi **đậm khung đầu / đậm toàn ảnh** và **nhạt khung đầu**. Ký hiệu “~” ở cột cụm nhấn là ước lượng thị giác.

| Ảnh · route tương ứng | % đậm · % nhạt | Cụm · điểm | Nhận xét và chỉnh đề xuất |
|---|---|---:|---|
| 01 · [AI chấm điểm](shots/01-dang-nhap-ho-so_ai-cham-diem-375.webp) · `/worker/analyzing?demo=profile` | 2,2 / 4,4 · 0,4 | ~3 · 1 | Headline, recap hồ sơ, nhóm fit đầu. Tên state vẫn “AI đang dựng”. Trang dài với 15 badge. Đổi heading khi xong, ưu tiên lối xem kết quả và rút recap khi đã duyệt. |
| 02 · [Quét visa](shots/01-dang-nhap-ho-so_onboarding-visa-375.webp) · `/worker/onboarding?demo=new` | 9,2 / 8,5 · 0,3 | ~3 · 2 | Header bước, scanner và nhóm phương án quét/chọn ảnh. Scanner đúng trọng tâm của trạng thái này. Giữ nhập tay dễ thấy và làm rõ ảnh mẫu trước khi chọn. |
| 03 · [Danh sách việc](shots/02-tim-ung-tuyen_danh-sach-375.webp) · `/worker/jobs?demo=profile` | 36,9 / 8,2 · 2,5 | ~3 · 1 | Search CTA, hero, hàng việc đầu. Hero chiếm phần lớn fold, giá chữ chấm nổi nhưng khó đọc nhanh hơn giá thường. Giảm chiều cao và xử lý ellipsis cắt mức fit ở row. |
| 04 · [Gửi hồ sơ](shots/02-tim-ung-tuyen_gui-ho-so-375.webp) · `/worker/jobs/mikawa-cnc?demo=profile&sheet=apply` | 7,8 / 7,6 · 0,3 | ~3 · 2 | Hai nhóm trả lời + CTA xác nhận. CTA vẫn có hierarchy rõ. Giữ viền focus thật, giảm sắc độ selected trong hai nhóm nếu cạnh tranh với nút gửi. |
| 05 · [JD Có thể phù hợp](shots/02-tim-ung-tuyen_jd-chua-du-375.webp) · `/worker/jobs/kariya-mill?demo=profile` | 2,1 / 1,0 · 2,0 | ~4 · 1 | Minh họa, fit, lương và cụm điều kiện. “Phay CNC” dễ chìm trong hàng tiêu chí. Đưa điều kiện còn thiếu và lựa chọn cập nhật/tiếp tục sát summary. |
| 06 · [JD Rất phù hợp](shots/02-tim-ung-tuyen_jd-phu-hop-375.webp) · `/worker/jobs/mikawa-cnc?demo=profile` | 3,7 / 1,2 · 0,8 | ~4 · 2 | Minh họa, match, job title và lương. Vùng summary phân cấp rõ. Kiểm sticky Apply trong viewport thật vì ảnh dài không ghi lại CTA. |
| 07 · [Hồ sơ hết hạn](shots/03-theo-doi-ket-qua_het-han-375.webp) · `/worker/applications?demo=expired` | 3,0 / 3,5 · 0,1 | ~2 · 2 | Trạng thái hết hạn và nhóm thay thế. Thẻ đề xuất dùng brand đúng cho hành động đi tiếp. Để lương và tên việc dẫn mắt trước badge. |
| 08 · [Ví ứng lương](shots/04-sau-nhan-viec_ung-luong-375.webp) · `/worker/wallet` trạng thái active | 28,8 / 16,2 · 0,8 | ~3 · 1 | Khối earned, nhóm nhập tiền và CTA. Earned lớn hơn số có thể ứng dù quyết định nằm ở available/net. Dồn hierarchy vào số hiện có và số sẽ về. |
| 09 · [HR chi tiết](shots/05-hr-duyet_chi-tiet-1440.webp) · `/hr/candidates/a-me-mikawa-cnc-demo?demo=sent` | 1,5 / 1,4 · 0,2 | ~3 · 2 | Hồ sơ/điểm, timer và CTA Invite. Tỷ lệ thấp vẫn dễ tìm nút. Giữ đường đọc từ score + điều kiện sang quyết định. |
| 10 · [HR danh sách](shots/05-hr-duyet_danh-sach-1440.webp) · `/hr?demo=sent` | 8,6 / 5,5 · 0,2 | ~4 · 1 | Tuyển được, KPI đến hạn, banner cảnh báo và badge bảng. Gộp KPI + alert thành một lối review ưu tiên. |
| 11 · [Zalo lần đầu](shots/06-zalo-oa_lan-dau-375.webp) · `/zalo-oa?scenario=first` | 12,3 / 12,3 · 5,5 | ~4 · 0 | Tab demo, gradient header, CTA card và quick-start lặp. Cặp trắng/xanh CTA và subtitle chưa đủ tương phản chữ thường. Khôi phục khoảng tránh header che bubble, kiểm scroll thực. |
| 12 · [Số pháp nhân](shots/07-hr-dang-ky_so-phap-nhan-1440.webp) · `/hr/signup?demo=hr-new` | 0,6 / 0,6 · 0,0 | ~3 · 2 | Locale, progress và Continue. Màu ít nhưng tập trung. Input nền nhẹ cần boundary rõ, cho biết lúc nào Look up và Continue thực hiện cùng bước. |
| 13 · [Danh sách tin](shots/08-hr-dang-tin_danh-sach-tin-1440.webp) · `/hr/jobs` | 1,0 / 1,0 · 0,0 | ~3 · 2 | New post là CTA chính, filter active và cụm Promote ở bảng. Giữ action thường rõ hơn action hiếm, gom hành động ít dùng theo hàng. |
| 14 · [Form lỗi](shots/08-hr-dang-tin_form-loi-1440.webp) · `/hr/jobs/new?step=form&sample=flawed` | 6,0 / 1,6 · 0,2 | ~5 · 1 | Step, blocker, preview, cờ field và cụm gửi/lưu nháp. Ưu tiên summary lỗi có liên kết tới field. Preview chỉ nên nhấn khi người dùng chọn xem đối chiếu. |
| 15 · [Boost sheet](shots/09-hr-goi-day-tin_day-tin-1440.webp) · `/hr/plan?boost=mikawa-cnc&demo=hr-fast` | 2,7 / 2,7 · 0,1 | ~3 · 2 | Cụm cấu hình Sponsored, các switch và Review. Đo riêng hộp sheet đậm **6,6%**. Giữ footer ưu tiên bước Review, thử tab/scroll ở vùng điều khiển Gift. |
| 16 · [Gói Basic](shots/09-hr-goi-day-tin_goi-co-ban-1440.webp) · `/hr/plan?demo=accepted` | 0,6 / 0,4 · 0,0 | ~3 · 1 | Current plan, bảng và Change plan. CTA đổi gói toàn bảng dễ nằm sát đáy fold. Đặt giá định kỳ và phí mỗi hire gần lựa chọn đổi gói. |
| 17 · [Đã nhận việc](shots/10-ngay-dau-ung-luong_da-nhan-375.webp) · `/worker/start?demo=accepted` | 28,9 / 13,2 · 1,2 | ~2 · 1 | Hero offer kéo checklist xuống; bước kế tiếp chưa nổi. Sau chấp nhận, dùng recap gọn và nhấn “việc cần làm tiếp theo”. |
| 18 · [HR xác nhận ca](shots/10-ngay-dau-ung-luong_hr-xac-nhan-ca-1440.webp) · `/hr/attendance` | 1,3 / 1,3 · 0,1 | ~3 · 2 | Ngày được chọn, confirm all và hành động trên row. Phân biệt rõ phạm vi “ca này” và “tất cả ca ngày này”, nhất là khi chỉ còn một ca. |
| 19 · [Học chưa có Plus](shots/11-nang-ho-so-plus_hoc-chua-plus-375.webp) · `/worker/learn?cert=forklift&demo=profile` | 0,4 / 0,2 · 0,1 | ~2 · 1 | Mục tiêu và lộ trình đủ rõ, câu mẫu miễn phí nằm dưới fold. Thêm lối “Làm câu mẫu” gần mục tiêu để người dùng trải nghiệm giá trị trước. |
| 20 · [Plus chưa dùng](shots/11-nang-ho-so-plus_plus-chua-dung-375.webp) · `/worker/plus?demo=profile` | 0,5 / 0,2 · 0,1 | ~2 · 1 | Hero và quyền lợi dễ đọc. Top fold thiếu hành động/giá gần offer. Code có CTA fixed nên cần xác nhận trên viewport thật và không để che nội dung. |

### Tương phản và tương tác

| Cặp đã đo từ token | Tỷ lệ | Kết luận |
|---|---:|---|
| Trắng `#fff` trên KINTRA blue `#1b22a7` | 11,45:1 | Qua ngưỡng 4,5:1 cho chữ thường theo giá trị token. |
| KINTRA blue `#1b22a7` trên blue tint `#f1f4fc` | 10,41:1 | Phù hợp cho chữ fit/link accent ở theme sáng. |
| Focus sky `#4260e6` kề trắng và kề KINTRA blue | 5,19:1 / 2,21:1 | Viền focus hợp trên nền trắng. Trên `.ink`, kiểm màu ngay cạnh outline, offset và vùng clip trước khi chuẩn hóa màu focus đảo. |
| Trắng trên Zalo `#0087ff → #01affb` | 3,55:1 → 2,46:1 | Chữ thường không đạt 4,5:1 ở hai đầu. Phía sáng cũng thấp hơn 3:1 cho chữ lớn. Subtitle dùng trắng pha thêm transparency. Sửa foreground hoặc đậm hóa nền CTA/header. |
| Fill input sáng `#05050508` composite trên trắng, so với trắng | ≈1,07:1 | Field `.input` dùng border trong suốt mặc định theo token. Nếu fill là dấu hiệu duy nhất để nhận ra field, thêm boundary đạt 3:1 hoặc dấu hiệu tương phản tương đương. |

WCAG 2.2 yêu cầu chữ thường ≥4,5:1, chữ lớn ≥3:1, biên/dấu hiệu cần để nhận ra control và graphics có nghĩa ≥3:1, có ngoại lệ theo từng tiêu chí. Test focus visible và focus không bị che ở 2.4.7/2.4.11. Test target 24 × 24 CSS px hoặc ngoại lệ 2.5.8, kể cả chip, trái tim, nút đóng và action trong bảng. Tỷ lệ tính theo luminance sRGB từ token phẳng. Ảnh WebP, dark mode, gradient, alpha và focus qua sticky cần kiểm lại theo computed style và thao tác thật. Các tỷ lệ này không phải kết quả WCAG toàn sản phẩm. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## 10 việc ưu tiên trước khi build Design System

| # | Việc | Ưu tiên | Đạt khi |
|---|---|---|---|
| 1 | **Dùng một nguồn tin tuyển xuyên HR → Worker.** Nối tạo/duyệt/sửa/tạm dừng/đóng với list, JD, tương tự và gợi ý. | P0 | Tin mới chỉ xuất hiện sau khi duyệt. Sửa tin cập nhật dữ liệu. Tin ngừng tuyển có thông báo và bước tiếp theo, hồ sơ đang chờ vẫn giữ hạn. |
| 2 | **Chốt Eligibility + Document Verification.** Đồng nhất giải thích ở JD, điều kiện trong ApplySheet và trạng thái tại lúc gửi. Dùng giấy tờ mẫu được ghi rõ trong demo. | P0 | Tin không đủ điều kiện có lý do và lối phù hợp. Một ảnh mẫu được dùng xuyên luồng. Preview tài liệu, thông tin giữ riêng và thông tin HR được thấy khớp nhau. |
| 3 | **Tách Interview → Offer → Accepted.** Chốt outcome, CTA, quyền mở dữ liệu và thông báo cho hai vai. | P0 | Lời mời chỉ mở lịch phỏng vấn. Offer chính thức mở bước nhận việc. Trạng thái accepted nhất quán ở day 1, Senpai, Gift Plus và HR. |
| 4 | **Chốt Shift Ledger và Wage Balance.** Dùng giờ ca/kỳ, trạng thái vắng/điều chỉnh và lịch sử ứng độc lập với ví mẫu. | P0 | Ca mới cập nhật số dư đúng, ca vắng bị loại, sửa ca sau khi đã ứng có kết quả rõ. Earned = đã ứng + có thể ứng + phần giữ/không thể ứng. |
| 5 | **Chuẩn hóa Field, Form Error Summary và File state.** Pilot ở visa, corporate number và HR JobForm. | P1 | Lỗi link tới đúng field, focus thấy được, giữ dữ liệu sau retry. File sai loại/đọc lỗi có lý do và lối sửa. Trạng thái demo hiển thị trước khi thao tác. |
| 6 | **Dùng chung Loading, Empty, Error, Permission và Async Result.** Pilot ở search, apply, HR batch, OA và payout. | P1 | Mỗi thao tác trọng tâm có trạng thái chờ, thành công và phục hồi. Empty theo dữ liệu và theo filter có CTA khác nhau. Batch và payout có thể báo kết quả từng phần. |
| 7 | **Chuẩn hóa Status + Money.** Map ý nghĩa của fit, verification, application, promotion và hợp đồng vào taxonomy. Tên tiền có kỳ, estimate và basis. | P1 | Hiển thị nhất quán theo vai và ngôn ngữ. Worker đọc được mức fit bằng chữ. Các badge có icon/text hoặc hình thức khác để nhận biết ngoài màu. |
| 8 | **Chốt state contract cho Button, Picker/Selection và Dialog.** Dùng bảng ở B4 để làm review với bàn phím, touch và screen reader. | P1 | Enter/Space thực hiện đúng hành vi, dialog phục hồi focus, listbox đi bằng phím mũi tên, sticky footer không che focus, có target size và reduced motion chuẩn. |
| 9 | **Tách accent CTA, accent selection, emphasis dữ liệu và warning.** Sửa Zalo contrast, làm gọn hero danh sách/Day 1/Ví và bỏ accent cạnh tranh ở bảng HR. | P1 | Đo lại 20 ảnh cùng crop. CTA và copy đạt tương phản, một task có một CTA nổi trội, lịch/tiền/điều kiện hiển thị đầy đủ khi wrap. |
| 10 | **Chốt bộ fixture kiểm chung theo vai và locale.** Dùng flow hiện tại, thêm case P0, template state còn thiếu và snapshot ở các ngôn ngữ. | P1 | Chạy từ lối vào bình thường ở Worker 375 px VI/EN/JA, HR 1440 px JA/EN và OA VI/EN. QA có cùng kịch bản để kiểm 24h, sponsor hết hạn, offer, ca và ví. |

**Phạm vi build ngay** gồm semantic token, type/spacing, Button, Icon, Field, Surface và Sheet. Dùng các màn hiện có làm mẫu đối chiếu. Đóng variant cho Apply, Eligibility, Offer và Wallet sau khi bốn hợp đồng P0 được thống nhất qua fixture.
