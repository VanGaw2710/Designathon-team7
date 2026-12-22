---
title: Tổng hợp audit — nền để build Design System KINTRA
type: Research
ban_goc: viết tay
dong_bo: 2026-12-21
---

# Tổng hợp audit — nền để build Design System KINTRA

> Gộp 2 lượt Codex (GPT-6.2-Sol, effort medium) chạy ngày 2026-12-21 trên prototype đã deploy tại https://kintra-designathon.vercel.app.
> Bản đầy đủ: `context/other/audit-ux-codex.md` (5 câu UX) · `context/other/audit-component-codex.md` (4 câu component, 171 mục chấm, 387 tham chiếu `file:dòng`).
> Đầu vào: `user-flow.md` · `sitemap.md` · `ui-components.md` · PRD L1–L8 · 20 ảnh chụp màn · code `viecnhanh-prototype/src`.

## 1. Kết luận — BLUF

- **Bắt đầu build DS được ngay ở phần nền**: token semantic, type/spacing, Button, Icon, Field, Surface, Dialog.
- **Chưa nên chốt component nghiệp vụ** (Apply, Offer, Wallet, Eligibility) — 4 điểm P0 về luồng dữ liệu giữa HR và người lao động còn hở, chốt sai thì variant phải làm lại.
- Điểm yếu lớn nhất của bộ component: **trạng thái** (12/28) và **lean + cấu trúc code** (175/342 và 192/342). Phần anatomy gần đủ (313/342).

## 2. Bảng điểm

**Lượt 1 — độ đầy đủ UX**

| Câu hỏi | Điểm | Đọc nhanh |
|---|---|---|
| 1. Đủ tính năng | 39/52 · 75% | 26 tính năng, 13 đạt đủ, 13 còn thiếu kết quả hoặc nối 2 vai |
| 2. Đủ màn & nhánh | 13/22 · 59% | Luồng chính đủ; thiếu màn lỗi, tải, hết hạn giữa chừng |
| 3. Đủ component | 21/28 · 75% | 14 họ component; thiếu Field, Feedback, Table, File dùng chung |
| 4. Đủ trạng thái | 12/28 · 43% | Thấp nhất; 3 họ điểm 0: File, Thanh toán, Chat |
| 5. Tỉ lệ nhấn màu | 28/40 · 70% | 16/20 màn ổn; 3 hero mobile quá đậm, Zalo thiếu tương phản |

**Lượt 2 — chất lượng component** (thang 0–2 mỗi câu, tối đa 8/mục)

| Tầng | Số mục | Điểm TB | Yếu nhất |
|---|---|---|---|
| Element | 28 | 5,21/8 | Cấu trúc, lean |
| Component ghép | 50 | 5,58/8 | Lean (49/100) |
| Pattern (gồm Zalo OA) | 77 | 5,43/8 | Lean (78/154) |
| Layout / hạ tầng | 16 | 5,44/8 | Cấu trúc, lean |
| **Tổng** | **171** | **5,44/8** | Q1 313 · Q2 192 · Q3 175 · Q4 250 /342 |
| Token | 9 nhóm | 6,11/8 | — |
| Hệ icon | 1 | 6,00/8 | — |

## 3. Bốn việc P0 phải chốt trước khi làm component nghiệp vụ

| # | Vấn đề | Đạt khi |
|---|---|---|
| 1 | **Tin HR chưa tới người lao động — xong 2026-12-22**, xem `ds-kintra-the-viec.md` mục 6. Lúc audit: HR lưu vào `customJobs/posts`, màn người lao động vẫn đọc `JOBS` gốc; tạm dừng / đóng tin không phản ánh sang | Tin chỉ hiện sau khi duyệt; sửa / dừng / đóng cập nhật ở list, chi tiết, gợi ý |
| 2 | **Điều kiện ứng tuyển không thống nhất.** Nút, sheet và store kiểm khác nhau; máy quét thẻ luôn trả dữ liệu mẫu | 1 luật kiểm visa, giấy tờ, trạng thái tin lúc gửi; tài liệu mẫu ghi nhãn rõ |
| 3 | **Mời phỏng vấn và nhận việc dùng chung 1 trạng thái** (`approved`) | Tách Phỏng vấn → Offer → Đã nhận; Chuẩn bị ngày 1, Senpai, tặng Plus chỉ mở ở Đã nhận |
| 4 | **Ví ứng lương chưa có sổ ca thật.** Ca chỉ có đúng/sai (chưa có vắng), lương mặc định 8h/ca, ví mẫu dùng chung lịch sử | Đã làm = đã ứng + có thể ứng + phần giữ lại; ca vắng bị loại |

## 4. Tỉ lệ nhấn màu — chỗ cần sửa

Cách đo: đếm pixel màu brand trên khung đầu màn (375×812 mobile, 1440×900 HR). Ngưỡng rà soát nội bộ: **> 20% màu đậm** hoặc **≥ 3 cụm nhấn cạnh tranh**.

| Màn | % màu đậm khung đầu | Vấn đề |
|---|---|---|
| Danh sách việc `/worker/jobs` | 36,9% | Hero chiếm gần hết màn đầu, đẩy danh sách xuống |
| Đã nhận việc `/worker/start` | 28,9% | Hero offer kéo checklist xuống, bước kế tiếp không nổi |
| Ví ứng lương `/worker/wallet` | 28,8% | Số "đã làm" to hơn số "có thể ứng" — sai trọng tâm |
| Zalo OA lần đầu | 12,3% | Nút trắng/xanh và phụ đề chưa đủ tương phản (điểm 0) |
| HR form lỗi `/hr/jobs/new` | 6,0% | 5 cụm nhấn tranh nhau; cần 1 bảng tóm tắt lỗi |

Màn HR nhìn chung tiết chế tốt (0,6–8,6%). Quy tắc đề xuất cho DS: tách 4 vai màu — **CTA**, **đang chọn**, **nhấn dữ liệu**, **cảnh báo** — 1 màn chỉ 1 CTA nổi trội.

## 5. Bộ component đề xuất cho DS KINTRA

**Contract chung cho mọi component:** `variant` = hình thức · `tone` = ý nghĩa (neutral, brand, info, positive, warning, negative, inverse) · `size` = xs/sm/md/lg · density theo vai (Worker 375 thoáng, HR 1440 gọn).

**Đợt v0 — primitive (build ngay)**

| Nhóm | Component | Thay cho cái cũ |
|---|---|---|
| Hành động | Button · ButtonLink · IconButton | `Button` + 52 chỗ tự gắn class `btn` + `.icon-btn` |
| Nhập liệu | Field · Input · Textarea · Select · Checkbox · RadioGroup · Switch · OTPField · NumberStepper · RangeField · FilePicker · SearchField | `.field`, `.input`, input native rời, field tự viết trong JobForm / signup |
| Lựa chọn | Chip · FilterGroup · Tabs · Picker · Menu | `.chip`, `Segmented`, 3 bộ lọc HR tự dựng, `Picker` thiếu phím mũi tên |
| Bề mặt | Surface · Divider · Dialog · Disclosure | `.card`, `.well`, `Sheet`, các overlay tự viết |
| Nhận diện | Icon · BrandMark · Logo · Avatar · AvatarGroup · Badge | Badge trạng thái 4 bản, `KintraMark` |
| Phản hồi | InlineMessage · Toast · EmptyState · Spinner · Skeleton | `InlineNote`, `toast`, empty / lỗi tự viết |
| Số liệu | Text · MetricText · Meter · Progress · ScoreRing · Stepper · KeyValueList · MetricCard · ActionList · DataTable | `Num`, 4 hàm key-value cục bộ, 6 bảng `<table>` tay |

**Đợt sau — component nghiệp vụ (sau khi chốt P0)**

FitIndicator · ApplicationStatus / PostStatus / BoostBadges · JobSummaryCard (gộp 5 bản thẻ việc) · JobList · PayBreakdown · ApplicationCard · DayOneChecklist · ApplyDialog · JobFormWizard · CandidateTable · WalletPreview · bộ Chat (MessageBubble, Composer, ChatWidgetCard) · AppShell / AppNavigation / PageHeader.

**Thu hồi sau khi chuyển chỗ dùng:** `JobCard`, khung `Bento` (0 chỗ dùng), prop `ScoreBreakdown.compact`, 2 bản badge HR cục bộ, `FitPill` ×2, CSS `[data-theme=dark]` (~400 dòng), 31 chỗ hardcode `#1B22A7` / `#4260E6`.

## 6. Lộ trình — 10 bước

| # | Việc | Cỡ |
|---|---|---|
| 1 | Chốt token: raw → semantic → component, light-only, locale + density — **xong 2026-12-22**, xem `ds-kintra-token.md` | S |
| 2 | Button / ButtonLink / IconButton + công thức focus — **xong 2026-12-22**, xem `ds-kintra-nut.md` | M |
| 3 | Field family; tách field ra khỏi render của JobForm — **xong 2026-12-22**, xem `ds-kintra-o-nhap.md` | M |
| 4 | Gộp Sheet / Drawer thành Dialog (focus trap, trả focus, khoá cuộn) — **xong 2026-12-22**, xem `ds-kintra-dialog.md` | M |
| 5 | Lựa chọn & menu theo chuẩn WAI-ARIA APG; 3 bộ lọc HR → FilterGroup — **xong 2026-12-22**, xem `ds-kintra-lua-chon.md` | L |
| 6 | Surface · Badge · Avatar · FitIndicator + bảng map trạng thái 2 vai — **xong 2026-12-22**, xem `ds-kintra-nhan-trang-thai.md` | M |
| 7 | Bộ phản hồi (Empty / Inline / Toast) + Progress / Stepper — **xong 2026-12-22**, xem `ds-kintra-phan-hoi-tien-do.md` | M |
| 8 | JobSummaryCard: 1 model cho list 375, thẻ nổi bật và xem trước của HR — **xong 2026-12-22**, xem `ds-kintra-the-viec.md` | L |
| 9 | DataTable + CandidateTable, gộp 2 bảng ứng viên — **xong 2026-12-22**, xem `ds-kintra-bang.md` | L |
| 10 | QA 2 lát cắt (Worker tìm → ứng tuyển · HR lọc → xem hồ sơ), xuất catalog, dọn code chết — **xong 2026-12-22**, xem `ds-kintra-danh-muc.md` | M |

Song song với bước 1–7: chốt 4 hợp đồng P0 ở mục 3 cùng PO, rồi mới làm bước 8–9.

## 7. Giới hạn của lượt audit

- Codex không mở được bản Vercel từ sandbox → bàn phím, tương phản thực, bố cục khi xuống dòng chưa kiểm trên trình duyệt; điểm dựa trên code + ảnh chụp
- % màu đo bằng Pillow trên ảnh chụp; số cụm nhấn đếm bằng mắt (ghi "~")
- Danh mục gốc ghi 161 component; Codex đếm lại thành 171 mục chấm do tách con của JobForm, Zalo OA và component cục bộ
