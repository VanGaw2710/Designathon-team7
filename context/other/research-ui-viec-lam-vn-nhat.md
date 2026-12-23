---
title: UI trang việc làm Việt Nam và Nhật (Codex và Claude)
type: Research
ban_goc: viết tay
dong_bo: 2026-12-24
---

# UI trang việc làm Việt Nam và Nhật

> Trả lời 2 câu: trang tìm việc châu Á làm nút, chip, chữ to cỡ nào, và 5 màn chính của HitoGo bắt buộc phải có thông tin gì.
> Codex mở 20 trang và đếm thông tin trên thẻ việc. Claude đo cỡ thật ở khổ 375px và tự mở lại 3 nguồn của Codex để kiểm.

## 1. Chốt cho HitoGo

| Mục | Trước | Nay | Vì sao |
|---|---|---|---|
| Nút | 56, 48 | Cao nhất 40. Có 40, 36, 32, 28 | Đa số trang đo được nằm trong 32 đến 44 |
| Chip lọc | 44 | Nhìn thấy 28, vùng bấm 40 | Đa số trang đo được từ 24 đến 34 |
| Lề màn điện thoại | 16 | 12 | Dày thông tin hơn |
| Nút chính | Đỏ | Xanh đậm `#19457a` | User chốt: nút chính không dùng đỏ dù là màu thương hiệu |
| Nhãn "Tương thích cao" | Có | Bỏ, thay bằng từng tiêu chí đạt hoặc thiếu | Người dùng không biết "cao" là so với cái gì |

## 2. Cỡ đo thật, khổ 375px (Claude)

| Trang | Nút | Chip, nhãn | Chữ |
|---|---|---|---|
| TopCV | 32 đến 40 | 20 đến 24 | 12, 14 |
| Việc Làm Tốt | 32 | 32 | 12, 14, 16 |
| Vieclam24h | 32 đến 44 | 32 | Không ghi |
| CareerViet | 36 | Không ghi | 14, 15 |
| JobsGO | 40 đến 44 | 34 | Không ghi |
| JobOKO | 32 | 28 | Không ghi |
| CareerLink | 36 | 25 | Không ghi |
| Glints | 36 | 26 | Không ghi |
| Timviec365 | 30 | 30 | Không ghi |
| VietnamWorks | Không ghi | Không ghi | 14, 16 |
| 求人ボックス | 29 đến 37 | 34 | 12, 13 |
| Indeed Nhật | 36 đến 44 | 33 | Không ghi |
| YOLO JAPAN | 28 đến 48 | Không ghi | 10.5, 13 |
| YOLO WORK | 28 đến 44 | Không ghi | 10.5, 13 |
| doda | 40 | 24 | Không ghi |
| 工場求人ナビ | 40 | 32 | Không ghi |
| 工場ワークス | 33 đến 53 | Không ghi | 13, 14 |
| GaijinPot | 26 đến 40 | Không ghi | Không ghi |
| Guidable | 48 đến 56 | Không ghi | 13, 14 |

Không đo được: Baitoru, Mynavi Baito, Hatarako, Engage, Jobhouse, 123job, Townwork chặn trình duyệt của Claude. ITviec lỗi vì máy đầy đĩa. Codex mở được Baitoru, Mynavi Baito, Townwork, Jobhouse, 123job, ITviec nên các trang đó vẫn có trong mục 3.

## 3. Thẻ việc có những gì (Codex, 20 trang)

Việt Nam: Việc Làm Tốt, TopCV, CareerViet, JobsGO, JobOKO, Glints, Timviec365, Muaban.net, 123job, ITviec.
Nhật: Townwork, Baitoru, Mynavi Baito, Indeed Nhật, 求人ボックス, 工場ワークス, 工場求人ナビ, Jobhouse, YOLO WORK, Guidable.

| Thông tin | Số trang có | HitoGo |
|---|---|---|
| Tên việc, nơi làm | 20/20 | Có |
| Lương, công ty | 19/20 | Có |
| Kinh nghiệm | 16/20 | Có, nằm trong tiêu chí |
| Hình thức làm | 15/20 | Có, là loại hợp đồng |
| Ngày đăng hoặc hạn nộp | 13/20 | Có |
| Kỳ trả lương | 12/20 | Có, ghi rõ mỗi tháng và mỗi giờ |
| Ca làm | Nhật 10/10 | Có |
| Ký túc xá | Nhật 9/10 | Có |
| Nhãn điều kiện | Nhật 9/10 | Có, là tiêu chí |
| Ngày nghỉ | Nhật 7/10 | Có, khi nghỉ thứ 7 và Chủ nhật |
| Ga gần nhất | Nhật 6/10 | Có, kèm phút đi bộ |

Visa và mức tiếng Nhật không phổ biến ở mọi trang nhưng bắt buộc với HitoGo.

## 4. Mỗi màn cần gì

| Màn | Thông tin cần thiết | Đã bỏ hoặc không làm |
|---|---|---|
| Trang chủ | Ô tìm, lối tắt theo điều kiện, nghề, tỉnh; lời mời và hồ sơ đang chờ; nhóm việc đủ điều kiện, lương cao, ký túc xá rẻ, mới đăng | Banner công ty, trắc nghiệm nghề, mẫu CV, bài viết SEO |
| Danh sách việc | Tên danh mục đang xem, số việc, điều kiện đang lọc và nút xoá, sắp xếp, đổi danh sách và bản đồ | Lưu bộ lọc nhận email |
| Chi tiết việc | Bao nhiêu tiêu chí đạt, tiêu chí nào thiếu; lương tách từng khoản; bảng thông tin tuyển dụng: ca, giờ, nghỉ, ga, hợp đồng, bảo hiểm, visa, số người tuyển, hạn nộp; các bước tuyển | Đánh giá công ty bằng sao, chat trước khi nộp |
| Hồ sơ | Đủ bao nhiêu mục và còn thiếu gì; thông tin cá nhân; visa và hạn; tay nghề, chứng chỉ, tiếng Nhật; nơi muốn làm. Đăng xuất ở cuối trang | Nhiều bản CV, bật tắt cho nhà tuyển dụng tìm |
| Quản lý HR | Số hồ sơ cần trả lời; lọc theo giai đoạn có số đếm; mỗi dòng: tên, tin ứng tuyển, giờ nộp, visa và hạn, kỹ năng, tiếng Nhật, ngày đi làm được, tiêu chí thiếu, giờ còn lại | Mua điểm mở liên hệ, lượt xem tin (app chưa có số thật) |

## 5. Dữ liệu minh hoạ

Tin demo chưa có ga, phút đi bộ, giờ ca, số ngày nghỉ, ngày đăng và hạn nộp. App tự điền số minh hoạ ổn định theo mã tin (`src/lib/job-facts.ts`). Tin do HR tự tạo thì ghi "Nhà máy chưa ghi", không bịa.

Ngày sinh, ảnh chân dung, nơi đã làm trong hồ sơ hiện "Chưa thêm" vì app chưa có chỗ nhập.

## 6. Nguồn chính

- Việt Nam: [Việc Làm Tốt](https://www.vieclamtot.com/viec-lam-cong-nhan-nha-may-sdjt17) · [TopCV](https://www.topcv.vn/tim-viec-lam-cong-nhan-san-xuat-cr417cb426cl466) · [CareerViet](https://careerviet.vn/viec-lam/cong-nhan-san-xuat-k-vi.html) · [JobsGO](https://jobsgo.vn/viec-lam-cong-nhan-san-xuat.html) · [JobOKO](https://vn.joboko.com/tim-viec-lam-cong-nhan) · [Glints](https://glints.com/vn/job-category/manufacturing-production) · [Timviec365](https://timviec365.vn/tag7/DS-viec-lam-tuyen-dung-cong-nhan-san-xuat-1612) · [Muaban.net](https://muaban.net/viec-lam/cong-nhan) · [123job](https://123job.vn/viec-lam) · [ITviec](https://itviec.com/it-jobs)
- Nhật: [Townwork](https://townwork.net/prefectures/aichi/job_search/oc-019/prf-0805/emp-04/) · [Baitoru](https://www.baitoru.com/tokai/jlist/aichi/factory/) · [Mynavi Baito](https://baito.mynavi.jp/aichi/ss-17/ssm-119/) · [Indeed Nhật](https://jp.indeed.com/q-%E5%B7%A5%E5%A0%B4-l-%E6%84%9B%E7%9F%A5%E7%9C%8C-%E6%B1%82%E4%BA%BA.html) · [求人ボックス](https://xn--pckua2a7gp15o89zb.com/%E5%B7%A5%E5%A0%B4%E3%81%AE%E4%BB%95%E4%BA%8B-%E6%84%9B%E7%9F%A5%E7%9C%8C) · [工場ワークス](https://04510.jp/jobs/areas/tokai/aichi/) · [工場求人ナビ](https://www.717450.net/search/detail/123132.html) · [Jobhouse](https://jobhouse.jp/factory/articles/p_23) · [YOLO WORK](https://work.yolo-japan.com/en/featured/work-in-a-factory?order=recommend) · [Guidable](https://jobs.guidable.co/vi/job/manufacturing)
- Quản lý HR: [trạng thái ứng viên của Indeed](https://jp.indeed.com/help/employers/articles/how-to-update-a-candidate-s-application-status) · [Hello Work](https://www.hellowork.mhlw.go.jp/enterprise/applmng.html) · [trạng thái hồ sơ của TopCV](https://tuyendung.topcv.vn/help/dinh-nghia/nguon-va-cac-trang-thai-ho-so/)
