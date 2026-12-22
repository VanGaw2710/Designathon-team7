---
title: User flow — Việc Nhanh (KINTRA) theo tính năng
type: Note
ban_goc: viết tay
dong_bo: 2026-12-21
---

# User flow — Việc Nhanh (KINTRA) theo tính năng

> Vẽ lại từ app đang chạy (`viecnhanh-prototype/src/app`) và 11 luồng trong `/flow`, ngày 2026-12-21.
> Căn cứ: PRD `docs/prd/L1`–`L8` + `00-chung` (luật LC-01…LC-12), report brainstorm 2026-12-20.
> Sơ đồ viết bằng Mermaid — xem được trên GitHub, VS Code (extension Markdown Preview Mermaid), Obsidian.

**Quy ước trong sơ đồ**

- Hình chữ nhật = 1 màn, ghi kèm route
- Hình thoi = điểm rẽ (người dùng chọn hoặc hệ thống quyết)
- Hình bo tròn = sự kiện hệ thống / phía bên kia (HR, Zalo)
- Nét đứt = chuyển sang tính năng khác

**Hai vai người dùng**

| Vai | Thiết bị chính | Ngôn ngữ |
|---|---|---|
| Người lao động Việt ở Aichi | Điện thoại (375) | VI · EN · JA |
| HR nhà máy Nhật | Máy tính (1440) | JA · EN |

---

## 0. Toàn cảnh — 2 vai gặp nhau ở đâu

```mermaid
flowchart LR
  subgraph W["Người lao động"]
    W1["Vào app<br/>dựng hồ sơ 3 câu"] --> W2["Tìm việc<br/>xem mức phù hợp"]
    W2 --> W3["Ứng tuyển"]
    W3 --> W4["Theo dõi kết quả<br/>cam kết 24h"]
    W4 --> W5["Nhận việc<br/>chuẩn bị ngày 1"]
    W5 --> W6["Đi làm<br/>ứng lương theo ca"]
    W2 -. "chưa đủ" .-> W7["Nâng hồ sơ<br/>Học & Plus"]
    W7 -.-> W2
  end
  subgraph H["HR nhà máy"]
    H1["Đăng ký công ty<br/>chờ xác minh"] --> H2["Đăng tin bằng AI"]
    H2 --> H3["Duyệt hồ sơ<br/>trong 24h"]
    H3 --> H4["Xác nhận ca"]
    H2 -.-> H5["Gói & đẩy tin"]
  end
  Z(["Zalo OA<br/>báo trạng thái"])
  H2 == "tin hiện cho người đúng visa" ==> W2
  W3 == "hồ sơ tới HR" ==> H3
  H3 == "kết quả" ==> W4
  H3 -. "báo qua Zalo" .-> Z
  H4 == "ca đã xác nhận" ==> W6
  H5 -. "nhãn Tài trợ / Tuyển gấp" .-> W2
```

---

## 1. Vào app & dựng hồ sơ (PRD L1 · luồng 01)

**Mục tiêu:** từ lúc mở app tới lúc thấy danh sách việc chấm theo hồ sơ của mình — không mật khẩu, 3 câu.

```mermaid
flowchart TD
  A["Trang giới thiệu<br/>/hub"] --> B["Danh sách việc — khách<br/>/worker/jobs"]
  B --> C["Chi tiết việc — khách<br/>/worker/jobs/:id"]
  C --> D{"Muốn ứng tuyển?"}
  D -- "Có" --> E["Chọn cách đăng nhập<br/>/worker"]
  D -- "Chưa" --> B
  E --> F{"Đăng nhập bằng"}
  F -- "Zalo" --> G1["Cho phép Zalo<br/>sheet"]
  F -- "LINE" --> G2["Cho phép LINE<br/>sheet"]
  F -- "Số điện thoại" --> G3["Nhập SĐT + OTP<br/>sheet"]
  G1 --> H
  G2 --> H
  G3 --> H
  H["Câu 1 · Tư cách lưu trú<br/>quét thẻ cư trú<br/>/worker/onboarding"] --> I["Câu 2 · Kỹ năng & chứng chỉ<br/>?step=1"]
  I --> J["Câu 3 · Ngày bắt đầu & khu vực<br/>?step=2"]
  J --> K["AI dựng hồ sơ & chấm điểm<br/>/worker/analyzing"]
  K --> L["Bản đồ cơ hội<br/>cuối màn AI chấm"]
  L --> M{"Bước tiếp"}
  M -- "Xem việc" --> N["Danh sách việc phù hợp<br/>→ tính năng 2"]
  M -- "Bổ sung để mở thêm việc" --> O["→ tính năng 5"]
  N:::next
  O:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Khách xem việc được, chỉ bắt đăng nhập khi bấm ứng tuyển. Đăng nhập xong quay về đúng việc đang xem
- Sai visa → việc bị ẩn khỏi danh sách, Bản đồ cơ hội ghi rõ "N việc đã ẩn vì visa" (LC-01)
- Người lao động chỉ thấy mức bằng chữ (Rất phù hợp / Có thể phù hợp / Chưa phù hợp), không thấy điểm % (LC-10)

---

## 2. Tìm việc & ứng tuyển (PRD L2 · luồng 02)

**Mục tiêu:** quyết ứng tuyển dựa trên mức phù hợp, lương thực nhận và lý do — gửi trong 1 bảng trượt.

```mermaid
flowchart TD
  A["Danh sách việc phù hợp<br/>/worker/jobs<br/>có Bản đồ cơ hội thu gọn ở đầu"] --> B["Chi tiết việc<br/>/worker/jobs/:id"]
  B --> C{"Mức phù hợp<br/>so với ngưỡng 85%"}
  C -- "Đủ ngưỡng" --> D["Xem lộ trình tới ngày đi làm<br/>?sheet=path"]
  C -- "Đủ ngưỡng" --> E["Xác nhận gửi hồ sơ<br/>?sheet=apply"]
  D --> E
  E --> F["Đã gửi · cam kết HR trả lời 24h<br/>?sheet=sent"]
  C -- "Chưa đủ" --> G{"Người lao động chọn"}
  G -- "Cập nhật kinh nghiệm" --> H["Bổ sung hồ sơ · AI chấm lại<br/>/worker/improve?job=:id"]
  H --> I{"Chấm lại đủ ngưỡng?"}
  I -- "Đủ" --> E
  I -- "Thiếu chứng chỉ" --> J["Học & ôn thi<br/>→ tính năng 5"]
  G -- "Vẫn ứng tuyển" --> K["Gửi kèm cờ chưa đủ tiêu chí<br/>?sheet=anyway"]
  F --> L["Theo dõi kết quả<br/>→ tính năng 3"]
  K --> L
  J:::next
  L:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Tin **Tài trợ** chỉ lên đầu trong cùng mức phù hợp, luôn có nhãn, không bao giờ tới người sai visa (LC-03). **Tuyển gấp** chỉ là nhãn, không đổi thứ tự
- Bước gửi hồ sơ không có quảng cáo Plus (LC-02). Không câu tặng quà lôi kéo (LC-09)
- Lương thực nhận và ngày bắt đầu luôn ghi "ước tính / dự kiến" (LC-04)

---

## 3. Theo dõi kết quả (PRD L3 · luồng 03)

**Mục tiêu:** luôn biết hồ sơ đang ở đâu, còn bao lâu; kết quả xấu vẫn có bước tiếp.

```mermaid
flowchart TD
  A["Hồ sơ đã gửi · chờ HR<br/>/worker/applications"] --> B(["HR mở hồ sơ"])
  A --> X(["Quá 24h HR chưa trả lời"])
  B --> C["HR đang xem<br/>đồng hồ 24h vẫn chạy"]
  C --> D{"HR quyết định"}
  D -- "Duyệt" --> E["Được mời phỏng vấn<br/>lịch hẹn + địa điểm"]
  D -- "Từ chối" --> F["Bị từ chối<br/>lý do từ danh sách có sẵn"]
  C --> X
  X --> G["Hết hạn<br/>hồ sơ tự đóng + 3 việc thay thế"]
  E --> H["Chuẩn bị ngày 1<br/>→ tính năng 4"]
  F --> I["Bổ sung hồ sơ<br/>→ tính năng 2"]
  G --> J["Xem việc khác<br/>→ tính năng 2"]
  H:::next
  I:::next
  J:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Mọi thay đổi trạng thái cũng báo qua Zalo OA (tính năng 10)
- Lý do từ chối luôn lấy từ danh sách có sẵn, không gõ tự do (LC-11)

---

## 4. Nhận việc, ngày đầu & ứng lương (PRD L3 · luồng 04 + 10)

**Mục tiêu:** biết đúng việc phải làm trước ngày 1; ứng lương chỉ trên ca nhà máy đã xác nhận.

```mermaid
flowchart TD
  A["Chuẩn bị ngày 1 · được mời<br/>/worker/start?app=:id"] --> B{"Xác nhận nhận việc?"}
  B -- "Nhận" --> C["Checklist 4 bước"]
  C --> C1["1 · Đã nhận việc"]
  C --> C2["2 · Giấy tờ mang theo<br/>chỉ nhắc, không ô nhập số"]
  C --> C3["3 · Học an toàn<br/>/worker/safety?from=start"]
  C --> C4["4 · Lịch ngày đầu<br/>giờ có mặt · điểm đón · senpai"]
  C3 --> S["Quiz + chứng nhận an toàn"]
  C --> W{"Đã có ca được HR xác nhận?"}
  W -- "Chưa" --> WL["Ví ứng lương khoá<br/>/worker/wallet<br/>ghi rõ lý do"]
  WL -.-> HR(["HR xác nhận ca<br/>/hr/attendance"])
  HR --> W
  W -- "Có" --> WO["Ví ứng lương mở<br/>tối đa 50% phần đã làm<br/>phí hiện trước · không phải khoản vay"]
  WO --> R["Rút trước"]
  C --> P{"Nhà máy tặng Plus?"}
  P -- "Có" --> PG["Thẻ quà Plus<br/>→ tính năng 5"]
  C --> Q["Hỏi người Việt đang làm<br/>/worker/ask"]
  PG:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Không nhập My Number hay số tài khoản trước khi được nhận; số tài khoản luôn che (LC-05)
- Ứng lương chỉ trên ca đã xác nhận, tối đa 50%, luôn có câu "không phải khoản vay" (LC-06)
- Người lao động chỉ biết được tặng Plus **sau** khi đã nhận việc (LC-09)

---

## 5. Nâng hồ sơ · Học & ôn thi · Plus (PRD L4 · luồng 11)

**Mục tiêu:** biến "chưa phù hợp" thành lộ trình cụ thể; bán Plus mà không bán việc giới thiệu việc làm.

```mermaid
flowchart TD
  A["Bản đồ cơ hội<br/>/worker/analyzing · đầu /worker/jobs"] --> B{"Gợi ý +N việc<br/>nếu có chứng chỉ / JLPT / chuyển chỗ"}
  B -- "Tôi đã có" --> C["Cập nhật hồ sơ<br/>/worker/onboarding?edit=1 · /worker/improve"]
  B -- "Học & ôn thi" --> D["Học & ôn thi<br/>/worker/learn?cert=:id"]
  E["Danh mục chứng chỉ<br/>/worker/learn"] --> D
  D --> F["Lộ trình 3 chặng<br/>lý thuyết · câu luyện · đăng ký thi"]
  F --> G["Câu luyện miễn phí<br/>đáp án + giải thích"]
  F --> H{"Có Plus?"}
  H -- "Chưa" --> I["Gợi ý Plus<br/>bảng trượt"]
  H -- "Có" --> J["Mở hết các chặng"]
  I --> K["Dùng thử 1 tháng<br/>thanh toán mô phỏng"]
  K --> J
  D --> L["Tôi đã có chứng chỉ<br/>→ chấm lại, quay về việc đang xem"]
  M["Hồ sơ của tôi<br/>/worker/profile"] --> N["Gói Plus<br/>/worker/plus"]
  N --> O{"Trạng thái Plus"}
  O --> O1["Chưa dùng"]
  O --> O2["Đang dùng thử"]
  O --> O3["Nhà máy tặng · có hạn"]
  O --> O4["Đã hết hạn · gia hạn"]
  M --> P["Tạo CV tiếng Nhật<br/>mở gợi ý Plus nếu chưa có"]
```

**Điểm cần nhớ**

- Plus chỉ bán học, CV, giấy tờ — tìm việc và ứng tuyển luôn miễn phí, Plus không làm hồ sơ được ưu tiên
- Màn Bổ sung thông tin không mời mua Plus, chỉ có link "Xem cách học & ôn thi"
- Lộ trình học, giá Plus là dữ liệu minh hoạ (LC-12)

---

## 6. HR đăng ký công ty (PRD L5 · luồng 07)

**Mục tiêu:** nhà máy tự tạo tài khoản, không cần sales; chỉ công ty đã xác minh mới đăng tin công khai.

```mermaid
flowchart TD
  A["Bước 1 · Số pháp nhân 法人番号<br/>/hr/signup"] --> B{"Định dạng 13 chữ số?"}
  B -- "Sai" --> A
  B -- "Đúng" --> C{"Tra cứu"}
  C -- "Tìm thấy" --> D["Điền sẵn tên + địa chỉ<br/>mô phỏng · sửa được"]
  C -- "Không thấy" --> E["Nhập tay tên + địa chỉ"]
  D --> F["Bước 2 · Nhà máy<br/>thành phố · ngành · ký túc xá<br/>ít nhất 1"]
  E --> F
  F --> G["Bước 3 · Người liên hệ + bảng phí<br/>đồng ý điều khoản"]
  G --> H{"Đủ trường + đã đồng ý?"}
  H -- "Chưa" --> G
  H -- "Đủ" --> I["Đã gửi · đang xác minh<br/>?step=wait"]
  I --> J["Soạn tin nháp trong lúc chờ<br/>→ tính năng 7"]
  I --> K{"KINTRA xác minh"}
  K -- "Cần bổ sung" --> L["Lý do + lối sửa đúng bước<br/>/hr/signup?view=status"]
  L --> A
  K -- "Đạt" --> M["Đã xác minh<br/>nhãn KINTRA đã xác minh"]
  M --> N["Đăng tin đầu tiên<br/>→ tính năng 7"]
  J:::next
  N:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Ngành của nhà máy quyết định visa nào được nhận
- Đăng ký miễn phí, chỉ trả phí khi tuyển được người. Gói Tuyển nhanh chọn sau ở `/hr/plan`

---

## 7. HR đăng tin bằng AI & quản lý tin (PRD L6 · luồng 08)

**Mục tiêu:** đăng 1 tin trong vài phút, đủ 3 ngôn ngữ, đúng luật; thấy ngay tin nào thiếu người.

```mermaid
flowchart TD
  A["Tin tuyển dụng<br/>/hr/jobs<br/>5 trạng thái: nháp · chờ duyệt · đang tuyển · tạm dừng · đã đóng"] --> B{"HR làm gì"}
  B -- "Đăng tin mới" --> C["Chọn nguồn<br/>/hr/jobs/new<br/>dán JD · PDF 求人票 · nhân bản · nhập tay"]
  B -- "Sửa" --> S["Sửa tin<br/>/hr/jobs/:id/edit"]
  B -- "Xem hồ sơ" --> V["Hồ sơ theo tin<br/>/hr/jobs/:id → tính năng 8"]
  B -- "Tạm dừng / mở lại" --> A
  B -- "Đóng tin" --> X{"Còn hồ sơ chờ?"}
  X -- "Còn" --> X1["Nhắc trả lời trước<br/>gợi ý lý do Vị trí đã đủ người"]
  X -- "Không" --> A
  B -- "Đẩy tin" --> BO["→ tính năng 9"]
  C --> D["AI đang đọc<br/>mô phỏng"]
  D --> E{"JD đủ và sạch?"}
  E -- "Thiếu / có câu tặng quà" --> F["Form: trường trống, cờ 要確認,<br/>câu lôi kéo bị chặn<br/>Gửi duyệt khoá + lý do"]
  F --> G
  E -- "Đủ" --> G["Form đủ<br/>visa theo ngành · dự báo ứng viên ước tính<br/>≤ 3 gợi ý nới"]
  G --> H["Xem trước như người lao động<br/>VI · EN · JA · lương thực nhận ước tính"]
  H --> I{"Công ty đã xác minh?"}
  I -- "Chưa" --> J["Chỉ lưu nháp"]
  I -- "Rồi" --> K["Gửi duyệt → Chờ duyệt<br/>?step=review"]
  K --> L(["KINTRA duyệt"])
  L --> A
  V:::next
  BO:::next
  classDef next stroke-dasharray: 4 3
```

**Điểm cần nhớ**

- Câu tặng quà / tiền lôi kéo bị chặn theo luật 1/4/2025 (LC-09)
- Visa không hợp ngành bị khoá kèm lý do; người sai visa không bao giờ thấy tin

---

## 8. HR xử lý hồ sơ trong 24h (PRD L7 · luồng 05)

**Mục tiêu:** quyết trong 24h, không phải lọc tay người sai visa, mỗi quyết định có lịch hẹn hoặc lý do.

```mermaid
flowchart TD
  A["Tổng quan ứng viên<br/>/hr · xếp theo mức phù hợp<br/>đã lọc sai visa"] --> C
  B["Hồ sơ theo tin<br/>/hr/jobs/:id<br/>tab: mới · đã xem · phỏng vấn · đã nhận · từ chối/quá hạn"] --> C
  C["Chi tiết ứng viên<br/>/hr/candidates/:id<br/>bảng điểm 4 tiêu chí · ứng tin nào"] --> D{"Còn bao lâu"}
  D -- "Còn dưới 4h" --> E["Nhấn mạnh hạn<br/>nhắc HR"]
  E --> F
  D -- "Còn hạn" --> F{"HR quyết"}
  F -- "Duyệt" --> G["Chọn lịch phỏng vấn<br/>?mode=approve"]
  G --> H["Đã mời phỏng vấn"]
  F -- "Từ chối" --> I["Chọn lý do có sẵn<br/>?mode=decline"]
  D -- "Quá 24h" --> J["Hồ sơ tự đóng"]
  H -.-> W1(["Người lao động: được mời"])
  I -.-> W2(["Người lao động: bị từ chối"])
  J -.-> W3(["Người lao động: hết hạn + việc thay thế"])
  A --> K["Mời nhóm theo kế hoạch tuần đầu"]
```

---

## 9. HR gói & đẩy tin (PRD L8 · luồng 09)

**Mục tiêu:** doanh thu ngoài phí giới thiệu mà không phá công bằng xếp hạng.

```mermaid
flowchart TD
  A["Gói & thanh toán<br/>/hr/plan<br/>gói hiện tại · phí giới thiệu từng người · hoá đơn · tiết kiệm so với agency"] --> B{"HR muốn"}
  B -- "Đổi gói" --> C["So sánh Cơ bản / Tuyển nhanh<br/>giá · chu kỳ · huỷ · thanh toán mô phỏng"]
  B -- "Đẩy 1 tin" --> D["Đẩy tin<br/>bảng trượt"]
  T["Tin tuyển dụng /hr/jobs"] --> D
  D --> E{"Tin đang tuyển?"}
  E -- "Không" --> E1["Không đẩy được + lý do"]
  E -- "Có" --> F{"Gói Tuyển nhanh?"}
  F -- "Cơ bản" --> F1["Công tắc khoá<br/>lối so sánh gói"]
  F1 --> C
  C --> F
  F -- "Có" --> G["Chọn đẩy"]
  G --> G1["Tài trợ 7/14/30 ngày"]
  G --> G2["Mời qua Zalo<br/>số người ước tính · lượt còn lại"]
  G --> G3["Tuyển gấp"]
  G --> G4["Tặng Plus 3 tháng cho người được nhận"]
  G1 --> H["Xác nhận tóm tắt<br/>giá minh hoạ"]
  G2 --> H
  G3 --> H
  G4 --> H
  H -.-> W(["Người lao động thấy nhãn<br/>Tài trợ / Tuyển gấp ở /worker/jobs"])
```

**Điểm cần nhớ**

- Phí giới thiệu tính ở cả 2 gói; gói tháng là cộng thêm. Mọi giá là minh hoạ (câu hỏi Q1 chưa chốt)
- Tin mời qua Zalo không nhắc quà; việc tặng Plus không hiện trên tin

---

## 10. Kênh Zalo OA (luồng 06)

**Mục tiêu:** người lao động nhận kết quả ở kênh họ đang dùng; chỉ gợi ý việc đủ ngưỡng.

```mermaid
flowchart TD
  A["Chat 3 câu lần đầu<br/>/zalo-oa?scenario=first"] --> B["Hồ sơ tạo xong → mở app"]
  C(["Trạng thái hồ sơ đổi"]) --> D{"Trạng thái mới"}
  D -- "Mời phỏng vấn" --> D1["Tin báo + lịch hẹn"]
  D -- "Bị từ chối" --> D2["Tin báo + lý do + gợi ý bổ sung"]
  D -- "Quá 24h" --> D3["Tin báo + việc thay thế"]
  E(["Có việc mới"]) --> F{"Đủ ngưỡng 85%?"}
  F -- "Đủ" --> F1["Gợi ý việc"]
  F -- "Chưa có việc đủ" --> F2["Gợi ý bổ sung hồ sơ<br/>không spam việc dưới ngưỡng"]
  G["Sự kiện / nhóm cộng đồng"] --> G1["Tham gia / không / huỷ"]
```

---

## Phụ lục — mở thẳng từng trạng thái

Mỗi nút trong sơ đồ đều có 1 màn trong tab **Flow viewer** (`/flow/01…11`). Thêm `?demo=<kịch bản>` vào route để dựng sẵn dữ liệu:

| Kịch bản | Dùng cho |
|---|---|
| `guest` · `new` · `scanned` · `profile` | Khách → đang làm hồ sơ → có hồ sơ |
| `sent` · `viewed` · `due` · `approved` · `rejected` · `expired` | Các trạng thái 1 hồ sơ ứng tuyển |
| `accepted` · `shift-ok` · `plus-gifted` · `plus-trial` | Sau khi nhận việc, ca, Plus |
| `hr-new` · `hr-pending` · `hr-needs-info` · `hr-empty` · `hr-fast` | Trạng thái công ty và gói của HR |
