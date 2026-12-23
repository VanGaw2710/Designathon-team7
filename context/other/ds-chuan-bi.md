---
title: Chuẩn bị dựng Design System KINTRA 7 tầng
type: Research
ban_goc: viết tay
dong_bo: 2026-12-23
---

# Chuẩn bị dựng Design System KINTRA 7 tầng

> Gom đủ dữ kiện để dựng Design System (DS) một lần cho đủ: màu, số đo, danh mục component kèm biến thể và state, thứ tự dựng. Chưa sửa token hay component nào.
> Đọc trước: `ui-hien-trang.md` (vì sao phải chỉnh). Dẫn chứng từng component: `research-bien-the-codex.md`.

## 1. Tóm tắt

- **Số lượng.** DS cần 103 component: giữ 64 cái đang có, làm mới 39. Trong đó 76 cái bắt buộc (Must), 23 nên có (Should), 4 để sau (Could).
- **Chất lượng cái đang có.** Chỉ 15 trên 64 component đủ state. 49 cái còn lại thiếu 54 state và làm dở 44.
- **Màu.** Brand 12 bậc dựng từ `#1b22a7`. Mọi màu còn lại lấy nguyên từ Tailwind, không dùng bảng màu gốc của Zen Kaiz.
- **Làm được ngay 92 component.** 7 khối nghiệp vụ phải chờ dữ liệu, 4 cái để sau.

## 2. Màu

### 2.1. Bốn lớp

Giống Variables trong Figma: lớp dưới giữ mã màu, lớp trên chỉ trỏ xuống. Sau này đổi màu brand thì sửa 1 chỗ ở lớp Base, mọi màn đổi theo.

| Lớp | Là gì | Ví dụ |
|---|---|---|
| **Global** | Bảng màu gốc của Tailwind, giữ nguyên tên | `green-700` |
| **Base** | 6 họ màu của KINTRA, mỗi họ 12 bậc: Brand, Neutral, Positive, Warning, Negative, Info | `positive-9` trỏ tới `green-700` |
| **Semantic** | Tên theo chỗ dùng trên màn. Component chỉ được gọi lớp này | `bg-positive-solid` trỏ tới `positive-9` |
| **Component** | Ngoại lệ của riêng 1 component | Nền thẻ việc nổi bật |

### 2.2. Brand, 12 bậc

![Thang brand 12 bậc: đang dùng và đề xuất](/assets/d04f0df003f70fc2-2880.webp)

| Bậc | Mã màu | Dùng cho |
|---|---|---|
| 1 | `#fbfcff` | Nền trang có sắc brand |
| 2 | `#f4f7ff` | Nền khối phụ |
| 3 | `#e9efff` | Nền mục đang chọn, nền nút phụ |
| 4 | `#d8e3ff` | Rê chuột trên bậc 3 |
| 5 | `#c2d3ff` | Nhấn giữ trên bậc 3, chữ phụ trên nền brand đậm |
| 6 | `#a4bcff` | Viền nhạt |
| 7 | `#7a9afd` | Viền khi rê chuột |
| 8 | `#4260e6` | Viền đậm, vòng focus |
| **9** | **`#1b22a7`** | **Nút chính, link, chữ brand** |
| 10 | `#121882` | Rê chuột trên nút chính |
| 11 | `#0c1362` | Nhấn giữ nút chính |
| 12 | `#070e3f` | Chữ brand đậm nhất |

- **Màu key giữ nguyên ở bậc 9.** Bậc 8 và 10 trùng 2 màu dự án đang dùng (`--color-viecnhanh-sky-9`, `--color-kintra-blue-deep`), nên dải mới không lạ mắt.
- **Dải cũ có 3 lỗi, dải mới sửa cả 3.** Bậc 4 đến 8 ngả xám. Từ bậc 3 sang 4 tụt sáng đột ngột. Rê chuột vào nút chính chỉ đổi 1,04:1 nên gần như không thấy, dải mới đổi 1,24:1.
- **Chữ đọc được.** Chữ trắng trên bậc 9 đạt 11,45:1. Chữ bậc 9 trên bậc 1 đến 5 đạt từ 7,67:1, chuẩn tối thiểu là 4,5:1.

### 2.3. Năm họ còn lại, lấy từ Tailwind

Tailwind có 11 mức (50 đến 950). Thêm trắng làm bậc 1 là đủ 12 bậc: bậc 2 là mức 50, bậc 3 là 100, bậc 9 là 700, bậc 12 là 950. Không phải pha thêm màu nào.

| Họ | Nhãn: nền bậc 3, chữ bậc 10 | Nền đặc bậc 9, chữ trắng |
|---|---|---|
| **Neutral** = `neutral` | `#f5f5f5` · `#262626` · 13,88:1 | `#404040` · 10,37:1 |
| **Positive** = `green` | `#dcfce7` · `#016630` · 6,49:1 | `#008236` · 4,95:1 |
| **Warning** = `amber` | `#fef3c6` · `#973c00` · 6,36:1 | `#bb4d00` · 5,03:1 |
| **Negative** = `red` | `#ffe2e2` · `#9f0712` · 6,85:1 | `#c10007` · 6,42:1 |
| **Info** = `cyan` | `#cefafe` · `#005f78` · 6,44:1 | `#007595` · 5,28:1 |

**Vì sao Info là `cyan`, không phải `sky`.** Nền nhạt của `sky` gần trùng nền "đang chọn" của brand, nhìn cạnh nhau tưởng 1 màu. `cyan` cách xa gần gấp 3 lần (0,042 so với 0,015 trên thang OKLab, thang đo khoảng cách màu theo mắt người).

### 2.4. Chỗ nào dùng bậc nào

| Chỗ trên màn | Lấy từ | Ghi chú |
|---|---|---|
| Nền trang, nền thẻ | Neutral 2, trắng | Hai màu gần nhau, nên thẻ có viền neutral 4 thay cho bóng đổ |
| Đường kẻ | Neutral 4 | Chỉ để chia khối, không mang nghĩa |
| Viền ô nhập, chữ gợi ý | Neutral 7 | 4,74:1 trên nền trắng. Trên nền xám bậc 3 chữ gợi ý tụt dưới 4,5:1 |
| Chữ chính, chữ phụ | Neutral 12, neutral 8 | Chữ phụ đạt 7,81:1 |
| Nút chính | Brand 9, rê 10, nhấn 11 | Chữ trắng |
| Nút phụ | Brand 3, rê 4, nhấn 5 | Chữ brand 9 |
| Chữ trong nhãn trạng thái | Bậc 10 của từng họ | Bậc 9 chỉ đạt 4,50 đến 5,27:1, sát ngưỡng |
| Nền đặc báo trạng thái | Bậc 9 của từng họ | Mức 600 của green, amber, cyan chỉ đạt 3,20 đến 3,62:1, không đặt chữ trắng |

### 2.5. Token đang có

- Khai báo 393 tên semantic, chỉ 91 tên có chỗ dùng (23%).
- Màu thành công, cảnh báo, lỗi đang lấy từ Zen Kaiz. Thay bằng Tailwind.
- **Đề xuất:** giữ 91 tên đang dùng và trỏ sang nguồn mới, nên màn không phải sửa tên màu. 302 tên còn lại gỡ.
- Chỉ dựng giao diện sáng, như đã chốt ngày 22/12. Bậc màu trong suốt (alpha) làm khi có component cần.

## 3. Số đo dùng chung

Lý do và nguồn nằm ở mục 4 của `ui-hien-trang.md`.

| Nhóm | Các mức | Ghi chú |
|---|---|---|
| **Khoảng cách** | 4 · 8 · 12 · 16 · 20 · 24 · 32 | Trùng bước 1, 2, 3, 4, 5, 6, 8 của Tailwind |
| **Bo góc** | 4 · 8 · 12 · 16 · tròn | Khối nằm trong thì bo nhỏ hơn khối ngoài |
| **Chữ** | 14/20 · 16/24 · 18/26 · 22/30 · 28/36 | Giãn chữ bằng 0 |
| **Chuyển động** | 80 · 100 · 120 · 160 · 220ms | Tối đa 220ms |

**Cỡ component theo vai:**

| Component | Worker, điện thoại | HR, máy tính |
|---|---|---|
| **Nút** | 48 chính, 44 phụ. Đang là 56 và 48 | 48 chính, 40 thường, 32 trong dòng bảng, 24 phụ |
| **Ô nhập** | 48. Đang là 56 | 40 |
| **Chip** | Mặt chip 28, vùng chạm 44 | Mặt chip 28 |
| **Nhãn** | 20 và 24 | 20 và 24 |
| **Dòng danh sách** | 56 khi 1 dòng, 72 khi 2 dòng | 40 và 56 |
| **Dòng bảng** | Đổi thành thẻ | 48 và 64 |

## 4. Danh mục theo 7 tầng

| Tầng | Số lượng | Gồm |
|---|---|---|
| **T1 Token** | 6 họ màu, 5 nhóm số đo | Mục 2 và 3 |
| **T2 Foundation** | 40 (28 đang có, 12 mới) | Mới: Skeleton, Spinner, Disclosure, Slider, Banner, Tabs, Tooltip, Popover, Accordion, Pagination, Breadcrumb, Divider |
| **T3a Recipe UI** | 16 (11 đang có, 5 mới) | Mới: MetricText, SearchField, FormErrorSummary, BoostLabel, DatePicker |
| **T3b Recipe Structure** | 9 (1 đang có, 8 mới) | Mới: KeyValueList, MetricCard, StickyActionBar, AnchorNav, SectionFrame, GalleryCarousel, MessageBubble, ListRow |
| **T4 Snowflake** | 38 (24 đang có, 14 mới) | Mới, dùng ở luồng chính: ApplyDialog, EligibilityNotice, DeadlineCountdown, ApplicationTimeline, OfferDecision |
| **T5 Template** | 7 | `worker-list`, `worker-detail`, `worker-step`, `worker-chat`, `hr-table`, `hr-detail`, `hr-form` |
| **T6 Screen, T7 Flow** | 26 màn, 11 luồng | Đã có trong Flow viewer, chỉ thay phần ruột |

**8 khuôn ở T3b giải quyết phần lớn lỗi lặp:** `KeyValueList` thay 8 kiểu dòng "nhãn và giá trị", `MetricCard` thay khoảng 6 kiểu ô số liệu, `StickyActionBar` thay 7 thanh dính đáy.

### Học từ Zen Kaiz

- 25 component mới ngoài tầng nghiệp vụ thì 19 cái Zen Kaiz đã có khuôn. Đối chiếu tên prop và state từ đó, không import code.
- 6 cái phải tự nghĩ: MetricText, FormErrorSummary, BoostLabel, KeyValueList, StickyActionBar, SectionFrame.

### Gộp, đổi tên, bỏ

| Đang có | Thành | Lý do |
|---|---|---|
| InlineNote | InlineMessage | Trùng tên Zen Kaiz |
| AppCard | ApplicationCard | "App" dễ hiểu nhầm là ứng dụng |
| PayCard | JobPayBreakdown | Tên nói đúng việc: tách các khoản lương |
| BellLink | ApplicationNotificationsLink | Đặt tên theo việc, không theo hình cái chuông |
| 2 bản BoostBadges | BoostLabel | Worker và HR mỗi bên 1 bản |
| Num | MetricText | Gom cách ghi số, tiền, phần trăm |
| JobSection | SectionFrame | Không riêng gì việc làm |
| HeaderSearch, ô tìm viết tay | SearchField | Cùng 1 việc, 2 chỗ viết |
| JobForm (691 dòng) | Khuôn `hr-form` và các khối nhỏ | 1 file làm quá nhiều việc |
| Screen | Khuôn ở T5 | Đây là bố cục màn |

- **Gộp vào trong component khác:** DigitInput, ErrorText, MenuSeparator, SelectAll, SelectRow, RowLink, Toaster, ToastLive, StatusNotifier, StatusSteps, KintraMark.
- **Đưa ra ngoài DS, app vẫn chạy:** Preloader, DemoPanel, Providers, UiScope, MotionLayer.

### State thiếu ở chỗ quan trọng nhất

| Component | Thiếu | Cần khi nào |
|---|---|---|
| **DataTable** | Đang tải, lỗi | Nối dữ liệu thật: bảng tải lỗi phải trông khác bảng chưa có ứng viên |
| **Picker** | Khoá, đang tải, lỗi | Danh sách thành phố, kỹ năng lấy từ máy chủ |
| **Scanner** (quét thẻ) | Lỗi, từ chối camera, ảnh không đọc được | Quét thật. Bản hiện tại chỉ mô phỏng, chọn ảnh nào cũng báo đọc xong |
| **ApplicationCard, ApplicationBadge** | Chờ nhận việc, đã rút | Tách phỏng vấn với nhận việc, cho người tìm việc rút hồ sơ |
| **FitIndicator** (mức phù hợp) | Đang chấm, chưa chấm được | AI chưa có kết quả thì không được hiện "Chưa phù hợp" |
| **PlusSheet, BoostSheet** | Lỗi. PlusSheet thêm: đang tải, đã huỷ | Thanh toán hỏng hoặc bị huỷ giữa chừng |

Toast không thêm state lỗi. Luật chốt ngày 22/12 vẫn đúng: Toast tự mất nên chỉ báo việc vừa xong, còn lỗi báo bằng InlineMessage hoặc Banner.

## 5. Quy ước chung

- **`variant` là dáng, `tone` là nghĩa, `size` là cỡ.** Badge đang trộn: `solid`, `dashed` là dáng nhưng nằm trong `tone`. Tách ra thì mới có nhãn viền nét đứt màu cảnh báo.
- **Tên sự kiện thống nhất:** `value` với `onValueChange`, `open` với `onOpenChange`.
- **Tên vị trí thống nhất:** `leading`, `trailing`, `title`, `description`, `actions`, `footer`.
- **Chữ nghiệp vụ chỉ nằm ở T4.** T2 và T3 nhận chuỗi đã dịch, vì Worker dùng Việt và Nhật, HR dùng Nhật và Anh.

## 6. Thứ tự dựng

| Đợt | Dựng gì | Xong khi |
|---|---|---|
| **A. Token** | Màu, khoảng cách, bo góc, chữ, chuyển động, cỡ | Mọi cặp chữ và nền đạt 4,5:1, viền và vòng focus đạt 3:1 |
| **B. Foundation** | 40 component | Dựng thử 1 form có lỗi và 1 hộp thoại, đúng ở cả cỡ Worker và HR |
| **C. Recipe** | 16 Recipe UI, 9 Recipe Structure | Dựng thử bảng HR đủ tải, trống, lỗi và 1 màn có thanh dính đáy |
| **D. Khối nghiệp vụ làm ngay** | 27 Snowflake | Danh sách việc và gửi hồ sơ chạy bằng khối mới |
| **E. Khối nghiệp vụ chờ dữ liệu** | 7 Snowflake: ApplicationTimeline, OfferDecision, InterviewSlotPicker, ShiftHoursTable, WalletLedger, PaymentResult, DocumentViewer | Có trường dữ liệu ở bước 2 của kế hoạch UI |

**1 component được tính là xong khi:**

1. Có code, trang ví dụ, trang hướng dẫn, và tên component gắn trên DOM (`data-ds`).
2. Trang ví dụ bày đủ biến thể, đủ state, kể cả chữ dài và dữ liệu trống.
3. Dùng được chỉ bằng bàn phím. Vòng focus luôn thấy rõ, đóng hộp thoại thì focus về đúng nút đã mở.
4. Đúng ở 375px (Việt, Nhật) và 1440px (Nhật, Anh). Không vỡ ở 320px và khi phóng chữ 200%.
5. Tắt chuyển động vẫn đủ thông tin.

## 7. Cần chốt

**1. Dựng bao nhiêu component trong lượt đầu?** Đề xuất 92 cái, tức đợt A đến D. Dựng luôn 7 khối ở đợt E thì phải bịa dữ liệu (sổ ca, giao dịch, lịch phỏng vấn) rồi làm lại. 4 cái Could thì chưa cần: Bản đồ cơ hội và lộ trình giấy tờ visa đang chạy, giữ nguyên. 2 khối so sánh ứng viên để sau.

**2. DS nằm ở đâu?** Đề xuất thư mục riêng `modules/design-system/ds-kintra/`, đứng cạnh `zen-kaiz/`, hiện thành 1 mục trong tab Design System. Để trong `viecnhanh-prototype/` như bây giờ thì tab đó không thấy component nào của KINTRA. Đổi lại, tab và máy kiểm 7 tầng hiện chỉ nhận Zen Kaiz và ĐMX, nên đợt A có thêm việc mở chỗ cho KINTRA.

**3. Màu thông tin (Info) là `cyan`, được không?** Màu này sẽ lên nhãn "Mời phỏng vấn", khung ghi chú và tiến độ AI. Nếu muốn xanh dương quen mắt hơn thì chọn `sky`, đổi lại nhãn đó sẽ gần trùng màu mục đang chọn.

## Phụ lục. Ma trận 103 component

**Cách đọc:** "Có" là chạy được, "Dở" là mới có một phần, "Thiếu" là chưa có. Component mới thì ghi "Cần". Tên state giữ tiếng Anh vì sẽ thành tên trong code.

- **Tương tác:** `hover` rê chuột · `focus-visible` đang chọn bằng bàn phím · `pressed` đang nhấn · `disabled` khoá · `read-only` chỉ đọc
- **Lựa chọn:** `selected`, `checked` đã chọn · `indeterminate` chọn một phần · `current` đang ở mục này · `expanded`, `collapsed` mở, đóng
- **Dữ liệu:** `loading` đang tải · `empty` trống · `error` lỗi · `invalid` nhập sai · `unavailable` không có số liệu · `blocked` chưa đủ điều kiện
- **Hồ sơ:** `sent` đã gửi · `viewed` HR đang xem · `interview-invited` mời phỏng vấn · `offer-pending` chờ nhận việc · `hired` đã nhận · `declined` từ chối · `expired` quá hạn · `withdrawn` đã rút

### T2 · Foundation (40)

| Component | Biến thể | State |
|---|---|---|
| **Button**<br>đang có · Must | primary, secondary, outline, ghost<br>tone: neutral, negative, inverse<br>cỡ: lg, md, sm, xs | Có: default, hover, focus-visible, pressed, disabled, loading |
| **ButtonLink**<br>đang có · Must | primary, secondary, outline<br>tone: neutral, inverse<br>cỡ: lg, md, sm, xs | Có: default, hover, focus-visible, pressed<br>**Thiếu: current** |
| **IconButton**<br>đang có · Must | ghost, secondary<br>tone: neutral, inverse<br>cỡ: md, sm, xs | Có: default, hover, focus-visible, pressed, disabled, loading, selected |
| **IconButtonLink**<br>đang có · Must | ghost<br>tone: neutral<br>cỡ: md, sm | Có: default, hover, focus-visible, pressed<br>**Thiếu: current** |
| **Field**<br>đang có · Must | single, group<br>tone: neutral | Có: default, invalid<br>Tuỳ chọn: valid |
| **Input**<br>đang có · Must | plain, affixed<br>tone: neutral<br>cỡ: lg, md | Có: default, focus-visible, invalid, read-only, disabled<br>Dở: hover<br>Tuỳ chọn: valid |
| **NumberInput**<br>đang có · Must | non-negative-integer<br>tone: neutral<br>cỡ: lg, md | Có: default, focus-visible, invalid, read-only, disabled<br>Dở: hover |
| **Textarea**<br>đang có · Must | default<br>tone: neutral<br>cỡ: lg, md | Có: default, focus-visible, invalid, read-only, disabled<br>Dở: hover |
| **Select**<br>đang có · Must | native<br>tone: neutral<br>cỡ: lg, md | Có: default, focus-visible, invalid, disabled<br>Dở: hover, expanded, collapsed |
| **Checkbox**<br>đang có · Must | labeled, icon-only<br>tone: neutral<br>cỡ: md, sm | Có: default, focus-visible, pressed, disabled, checked, indeterminate<br>Dở: hover, invalid |
| **RadioGroup**<br>đang có · Must | standard, manual<br>tone: neutral | Có: default, focus-visible, checked, read-only<br>Dở: disabled, invalid |
| **Radio**<br>đang có · Must | standard, card, segment<br>tone: neutral<br>cỡ: md, sm | Có: default, focus-visible, pressed, checked, disabled, read-only<br>Dở: hover |
| **Segmented**<br>đang có · Must | pill<br>tone: neutral<br>cỡ: md, sm | Có: default, focus-visible, pressed, checked<br>Dở: hover<br>**Thiếu: disabled** |
| **Chip**<br>đang có · Must | action, filter<br>tone: neutral<br>cỡ: default | Có: default, hover, focus-visible, pressed, disabled, selected |
| **Toggle**<br>đang có · Must | switch<br>tone: neutral<br>cỡ: md | Có: default, focus-visible, pressed, disabled, checked<br>Dở: hover |
| **Menu**<br>đang có · Must | popup<br>tone: neutral<br>cỡ: md, sm | Có: default, focus-visible, expanded, collapsed<br>Dở: hover<br>**Thiếu: disabled** |
| **MenuItem**<br>đang có · Must | action, link, check<br>tone: neutral, negative<br>cỡ: md, sm | Có: default, hover, focus-visible, pressed, checked<br>**Thiếu: disabled** |
| **Surface**<br>đang có · Must | raised, outline, inset, accent<br>tone: neutral, inverse | Có: default |
| **Badge**<br>đang có · Must | soft, solid, outline, dashed<br>tone: neutral, brand, info, positive, warning, negative, inverse<br>cỡ: sm, md | Có: default |
| **Avatar**<br>đang có · Must | circle, square<br>tone: neutral, brand<br>cỡ: xs, sm, md, lg | Có: image, initials, missing, image-error |
| **Icon**<br>đang có · Must | outline, solid<br>tone: inherit<br>cỡ: xs, sm, md, lg | Có: decorative, informative |
| **Dialog**<br>đang có · Must | sheet, drawer<br>tone: neutral<br>cỡ: default | Có: expanded, collapsed, focus-visible, loading, dirty |
| **InlineMessage**<br>đang có, tên cũ InlineNote · Must | soft, solid<br>tone: neutral, info, positive, warning, negative, inverse<br>cỡ: md | Có: default, success, invalid<br>Dở: expanded |
| **Toast**<br>đang có, tên cũ toast · Must | notification<br>tone: neutral, positive<br>cỡ: md | Có: success, dismissed |
| **Meter**<br>đang có · Must | bar<br>tone: neutral, brand, warning, negative<br>cỡ: default | Có: default<br>**Thiếu: unavailable** |
| **Progress**<br>đang có · Must | determinate, indeterminate<br>tone: brand, neutral<br>cỡ: default | Có: success<br>Dở: loading<br>**Thiếu: error** |
| **Stepper**<br>đang có · Must | bar, inline, list<br>tone: neutral<br>cỡ: default | Có: default, current, success<br>**Thiếu: error** |
| **Step**<br>đang có · Must | static, link<br>tone: neutral, positive, negative<br>cỡ: default | Có: todo, current, done, loading<br>**Thiếu: blocked, error** |
| **Skeleton**<br>mới · Must | text, rect, circle, row<br>tone: neutral<br>cỡ: fit-container | Cần: loading, reduced-motion |
| **Spinner**<br>mới · Must | inline, standalone<br>tone: neutral, inverse<br>cỡ: sm, md | Cần: loading, reduced-motion |
| **Disclosure**<br>mới · Must | plain, outlined<br>tone: neutral<br>cỡ: md, sm | Cần: expanded, collapsed, focus-visible |
| **Slider**<br>mới · Must | single<br>tone: neutral, brand<br>cỡ: lg, md | Cần: default, focus-visible, pressed, disabled, read-only, invalid |
| **Banner**<br>mới · Must | inline, page<br>tone: neutral, info, positive, warning, negative<br>cỡ: md | Cần: default, loading, error, offline, retry, success |
| **Tabs**<br>mới · Should | underline<br>tone: neutral<br>cỡ: md, sm | Cần: default, focus-visible, selected, disabled, loading |
| **Tooltip**<br>mới · Should | label<br>tone: neutral, inverse<br>cỡ: sm | Cần: expanded, collapsed, focus-visible, hover |
| **Popover**<br>mới · Should | anchored<br>tone: neutral<br>cỡ: sm, md | Cần: expanded, collapsed, focus-visible |
| **Accordion**<br>mới · Should | single, multiple<br>tone: neutral<br>cỡ: md | Cần: expanded, collapsed, focus-visible, disabled |
| **Pagination**<br>mới · Should | numbered, prev-next<br>tone: neutral<br>cỡ: sm, md | Cần: current, focus-visible, disabled, loading, empty |
| **Breadcrumb**<br>mới · Should | full, collapsed<br>tone: neutral<br>cỡ: sm | Cần: current, focus-visible, expanded, collapsed |
| **Divider**<br>mới · Should | horizontal, vertical<br>tone: neutral, inverse | Cần: default |

### T3a · Recipe UI (16)

| Component | Biến thể | State |
|---|---|---|
| **OTPField**<br>đang có · Must | cells<br>tone: neutral<br>cỡ: lg | Có: default, focus-visible, invalid, disabled<br>**Thiếu: success** |
| **FilePicker**<br>đang có · Must | outline<br>tone: neutral<br>cỡ: md | Có: default, hover, focus-visible, pressed, disabled<br>Dở: loading, invalid |
| **FileDrop**<br>đang có · Must | dropzone<br>tone: neutral, positive, negative<br>cỡ: md, lg | Có: default, hover, focus-visible, pressed, loading, success, invalid<br>**Thiếu: disabled, dragging** |
| **FilterGroup**<br>đang có · Must | chips<br>tone: neutral<br>cỡ: default | Có: default, hover, focus-visible, checked<br>**Thiếu: disabled, empty** |
| **FilterPicker**<br>đang có · Must | chip-trigger<br>tone: neutral<br>cỡ: default | Có: default, hover, focus-visible, pressed, expanded, collapsed, selected<br>Dở: empty<br>**Thiếu: disabled** |
| **Picker**<br>đang có · Must | list, searchable<br>tone: neutral<br>cỡ: lg, md | Có: default, focus-visible, pressed, expanded, collapsed, selected, invalid, empty<br>Dở: hover<br>**Thiếu: disabled, loading, error** |
| **EmptyState**<br>đang có · Must | card, plain<br>tone: neutral<br>cỡ: md | Có: empty<br>Dở: no-results, first-use |
| **DataTable**<br>đang có · Must | framed, flat<br>tone: neutral<br>cỡ: md, sm | Có: default, empty, indeterminate<br>Dở: selected<br>**Thiếu: loading, error**<br>Tuỳ chọn: sorted, paginated, sticky-header |
| **LangMenu**<br>đang có · Must | label, compact<br>tone: neutral<br>cỡ: md, sm | Có: default, focus-visible, expanded, collapsed<br>Dở: current |
| **NumberStepper**<br>đang có · Should | buttons<br>tone: neutral<br>cỡ: md | Có: default, focus-visible, pressed, disabled, min, max<br>Dở: hover<br>**Thiếu: read-only** |
| **ScoreRing**<br>đang có · Should | ring<br>tone: brand, neutral<br>cỡ: lg | Có: default<br>**Thiếu: unavailable** |
| **MetricText**<br>mới · Must | number, currency, percent<br>tone: neutral, brand, positive, warning, negative, inverse<br>cỡ: sm, md, lg | Cần: default, unavailable, reduced-motion |
| **SearchField**<br>mới · Must | inline, header<br>tone: neutral<br>cỡ: lg, md | Cần: default, focus-visible, empty, loading, error |
| **FormErrorSummary**<br>mới · Must | summary<br>tone: negative<br>cỡ: md | Cần: invalid, focus-visible |
| **BoostLabel**<br>mới · Must | soft, outline<br>tone: brand, warning, info<br>cỡ: sm, md | Cần: default |
| **DatePicker**<br>mới · Should | native, calendar<br>tone: neutral<br>cỡ: lg, md | Cần: default, focus-visible, invalid, disabled, expanded, collapsed, selected, unavailable |

### T3b · Recipe Structure (9)

| Component | Biến thể | State |
|---|---|---|
| **TopBar**<br>đang có · Must | root, back<br>tone: neutral | Có: default, focus-visible |
| **KeyValueList**<br>mới · Must | stacked, inline, columns<br>tone: neutral<br>cỡ: md, sm | Cần: default, empty, overflow |
| **MetricCard**<br>mới · Must | plain, emphasis<br>tone: neutral, brand<br>cỡ: md, sm | Cần: default, empty, loading, error |
| **StickyActionBar**<br>mới · Must | bottom, inline<br>tone: neutral, inverse<br>cỡ: md | Cần: default, focus-visible, loading, disabled |
| **AnchorNav**<br>mới · Must | scroll<br>tone: neutral<br>cỡ: default | Cần: default, focus-visible, current |
| **SectionFrame**<br>mới · Must | standard<br>tone: neutral | Cần: default, empty |
| **GalleryCarousel**<br>mới · Should | rail, paged<br>tone: neutral<br>cỡ: md | Cần: default, current, focus-visible, disabled, image-error |
| **MessageBubble**<br>mới · Should | incoming, outgoing, system<br>tone: neutral, brand, info<br>cỡ: md | Cần: default, loading, sent, failed |
| **ListRow**<br>mới · Should | single, multiline<br>tone: neutral<br>cỡ: md, sm | Cần: default, focus-visible, selected, disabled |

### T4 · Snowflake (38)

| Component | Biến thể | State |
|---|---|---|
| **ApplicationBadge**<br>đang có · Must | soft, dashed<br>tone: neutral, info, positive, warning, negative<br>cỡ: sm, md | Có: sent, viewed, hired, declined, expired<br>Dở: interview-invited<br>**Thiếu: offer-pending, withdrawn** |
| **PostStatusBadge**<br>đang có · Must | soft, dashed<br>tone: neutral, info, positive, warning, negative<br>cỡ: sm, md | Có: draft, review, open, paused, closed<br>**Thiếu: rejected** |
| **VerifyBadge**<br>đang có · Must | soft, dashed<br>tone: neutral, info, positive, warning, negative<br>cỡ: sm | Có: none, pending, verified, needs-info<br>**Thiếu: expired** |
| **FitIndicator**<br>đang có · Must | compact, full<br>tone: brand, info, neutral<br>cỡ: md, lg | Có: great, possible, not<br>**Thiếu: loading, unknown** |
| **Logo**<br>đang có · Must | wordmark, mark<br>tone: neutral, inverse | Có: default |
| **JobSummaryCard**<br>đang có · Must | row, compact, featured<br>tone: neutral, inverse | Có: default, read-only, selected<br>Dở: expanded<br>**Thiếu: closed, unavailable** |
| **CompanyLogo**<br>đang có · Must | logo, initials<br>tone: neutral, brand<br>cỡ: md | Có: image, initials, image-error |
| **ApplicationCard**<br>đang có, tên cũ AppCard · Must | summary<br>tone: neutral, info, positive, warning, negative | Có: sent, viewed, declined, expired<br>Dở: interview-invited, hired<br>**Thiếu: offer-pending, withdrawn** |
| **ScoreBreakdown**<br>đang có · Must | criteria<br>tone: neutral, brand, warning | Có: default<br>Dở: ineligible<br>**Thiếu: loading, unavailable** |
| **JobPayBreakdown**<br>đang có, tên cũ PayCard · Must | breakdown<br>tone: neutral, brand | Có: default, selected, estimate<br>**Thiếu: unavailable** |
| **AIThinking**<br>đang có · Must | phases<br>tone: info, neutral | Có: loading, success<br>**Thiếu: error, cancelled** |
| **Scanner**<br>đang có · Must | camera, upload<br>tone: neutral, info, negative, positive | Có: idle, loading, success<br>**Thiếu: error, permission-denied, unreadable** |
| **BottomNav**<br>đang có · Must | mobile<br>tone: neutral | Có: default, focus-visible, current |
| **CandidateTable**<br>đang có · Must | table, cards<br>tone: neutral, info, warning<br>cỡ: sm, md | Có: default, empty<br>Dở: selected<br>**Thiếu: loading, error** |
| **ExcludedCandidates**<br>đang có · Must | disclosure<br>tone: neutral, warning<br>cỡ: sm | Có: expanded, collapsed<br>Dở: empty |
| **MatchChips**<br>đang có · Should | list<br>tone: positive, neutral<br>cỡ: sm | Có: default<br>Dở: empty, overflow |
| **PlusSheet**<br>đang có · Should | offer<br>tone: neutral, brand, negative | Có: expanded, collapsed<br>Dở: success<br>**Thiếu: loading, error, cancelled** |
| **TopNav**<br>đang có · Should | desktop<br>tone: neutral | Có: default, focus-visible<br>Dở: current, expanded, collapsed |
| **ApplicationNotificationsLink**<br>đang có, tên cũ BellLink · Should | icon, count<br>tone: neutral, info<br>cỡ: md | Có: default, focus-visible, unread, read |
| **AccountMenu**<br>đang có · Should | account<br>tone: neutral, negative<br>cỡ: md | Có: default, focus-visible, expanded, collapsed<br>**Thiếu: loading, error** |
| **HirePlan**<br>đang có · Should | summary<br>tone: neutral, brand<br>cỡ: md | Có: default<br>**Thiếu: empty, loading, error** |
| **BoostSheet**<br>đang có · Should | purchase<br>tone: neutral, brand, negative<br>cỡ: md | Có: expanded, collapsed, selected<br>Dở: loading, success<br>**Thiếu: error** |
| **OpportunityMap**<br>đang có · Could | full, compact<br>tone: neutral, brand | Có: default<br>Dở: reduced-motion<br>**Thiếu: empty** |
| **FlightPath**<br>đang có · Could | sheet<br>tone: neutral, brand | Có: expanded, collapsed<br>Dở: loading, success, reduced-motion<br>**Thiếu: error** |
| **DeadlineCountdown**<br>mới · Must | inline, detail<br>tone: neutral, warning, negative, positive<br>cỡ: sm, md | Cần: running, near-due, expired, responded, unavailable |
| **ApplicationTimeline**<br>mới · Must · chờ dữ liệu | compact, audit<br>tone: neutral, info, positive, warning, negative<br>cỡ: sm, md | Cần: sent, viewed, interview-invited, offer-pending, hired, declined, expired, withdrawn |
| **ShiftHoursTable**<br>mới · Must · chờ dữ liệu | attendance, summary<br>tone: neutral, info, warning, negative, positive<br>cỡ: sm, md | Cần: scheduled, confirmed, absent, disputed, loading, error |
| **InterviewSlotPicker**<br>mới · Must · chờ dữ liệu | select, calendar<br>tone: neutral, info, negative<br>cỡ: md, lg | Cần: available, unavailable, selected, loading, conflict, expired, success |
| **PaymentResult**<br>mới · Must · chờ dữ liệu | inline, dialog<br>tone: neutral, info, positive, warning, negative<br>cỡ: md | Cần: loading, success, pending, failed, cancelled |
| **EligibilityNotice**<br>mới · Must | inline, blocking<br>tone: info, warning, negative<br>cỡ: md | Cần: eligible, ineligible, pending, error |
| **OfferDecision**<br>mới · Must · chờ dữ liệu | inline, dialog<br>tone: neutral, info, positive, negative<br>cỡ: lg | Cần: pending, loading, accepted, declined, expired, withdrawn, error |
| **WalletLedger**<br>mới · Must · chờ dữ liệu | summary, transactions<br>tone: neutral, positive, warning, negative<br>cỡ: md | Cần: default, empty, loading, error, reversed, pending, paid |
| **ApplyDialog**<br>mới · Must | sheet<br>tone: neutral, info, positive, negative<br>cỡ: lg | Cần: expanded, collapsed, invalid, loading, success, blocked, error, deadline-expired |
| **DocumentViewer**<br>mới · Should · chờ dữ liệu | image, pdf, metadata<br>tone: neutral, warning, negative<br>cỡ: md | Cần: loading, ready, forbidden, expired, error, redacted |
| **ChatComposer**<br>mới · Should | text, text-voice<br>tone: neutral, info, negative<br>cỡ: lg | Cần: default, focus-visible, loading, disabled, listening, permission-denied, failed |
| **DayOneChecklist**<br>mới · Should | tasks<br>tone: neutral, info, positive, warning<br>cỡ: md | Cần: default, current, checked, blocked, success |
| **CandidateCompareBar**<br>mới · Could | sticky<br>tone: neutral, brand<br>cỡ: sm | Cần: empty, selected, limit, loading, error |
| **CandidateComparisonTable**<br>mới · Could | matrix<br>tone: neutral, info, warning<br>cỡ: sm, md | Cần: default, empty, loading, error, unavailable |
