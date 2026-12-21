# Kho luật UX writing

> Chỉ có luật, không có code. Bản đồ cả repo: [README.md](../../README.md) · khuôn từng file (cho agent và người sửa tay): `.claude/rules/writing.md`

## Luật xếp 3 tầng

| Tầng | File | Áp cho | Ví dụ luật |
|---|---|---|---|
| Nền | `base/` | Mọi domain | Gọi khách là "bạn" · giá viết 2.600.000đ |
| Domain | `domains/<domain>/domain.md` | Mọi sub-domain trong domain đó | E-commerce: cấm "tốt nhất", "số 1" khi không có chứng minh |
| Sub-domain | `domains/<domain>/sub-domains/<tên>.md` | Chữ của đúng lĩnh vực đó | Promotions: ghi thời hạn và điều kiện cạnh mức giảm |

- **Module** = 1 thư mục `domains/<domain>/`: gồm domain và các sub-domain của nó. Chép, bỏ, giao người khác phụ trách theo từng thư mục được
- Tầng dưới **cộng thêm** vào tầng trên, không chép lại. Viết cho Payments thì nhận luật nền + nền E-commerce + luật Payments
- Tầng dưới cần khác tầng trên thì luật mới ghi `Thay cho: <mã luật bị thay>`. Luật cũ vẫn giữ nguyên cho các sub-domain khác
- Mỗi sub-domain 1 file riêng: sửa Payments không chạm Promotions, xem lịch sử Git từng lĩnh vực được, dài quá thì tách thành sub-domain mới

## Đang có gì

```
modules/
├── ecommerce/                 TGDĐ, ĐMX, TopZone dùng chung
│   ├── domain.md              mã mới: EC-…
│   └── sub-domains/
│       ├── informations.md    tên, phiên bản, thông số, so sánh, tồn kho
│       ├── promotions.md      giảm giá, mã, phiếu mua hàng, quà tặng
│       ├── payments.md        thanh toán, trả góp, hoàn tiền
│       ├── services.md        lắp đặt, bảo hành, thu cũ đổi mới
│       ├── logistics.md       giao hàng, nhận tại cửa hàng, theo dõi đơn
│       └── mini-games.md      vòng quay, nhiệm vụ, tích điểm
└── logistic/                  app giao hàng, chưa có sub-domain
    └── domain.md              mã mới: LOGIST-…
```

Số luật từng phần xem ở tab UX Writing, hoặc `node modules/ux-writing/scripts/uxw.ts uxw_domains`.

## Trong 1 file có gì

`domain.md` và file sub-domain cùng 1 khuôn, mỗi mục 1 loại thông tin:

| Mục | Ghi gì |
|---|---|
| Phạm vi | Lo chữ cho phần nào, 1–3 câu |
| Bối cảnh (chỉ domain) | Khách là ai, lo điều gì, luồng hay gặp |
| Giọng nền (chỉ domain) | Cách nói khác luật nền ở điểm nào |
| Giọng theo tình huống | Tình huống khó thì nói giọng gì, kèm 1 câu mẫu |
| Luật | Từng luật: mức, áp cho loại chữ nào, vì sao, câu đúng, câu sai, lệnh soát máy |
| Thuật ngữ | Từ dùng, từ tránh |
| `keywords` (đầu file sub-domain) | Từ giúp máy tự nhận 1 câu chữ thuộc sub-domain này |

Nền chia thành nhiều file theo loại thông tin vì dài hơn: `context` (công ty, khách hàng) · `voice` (giọng) · `format` (loại chữ, tiền, ngày, độ dài) · `rules` (luật viết) · `glossary` (thuật ngữ) · `research` (nguồn).

## Luật mới vào kho bằng 4 đường

| Đường | Khi nào dùng | Luật ra thế nào |
|---|---|---|
| Tạo mới (`/writing/create`) | Dựng domain, sub-domain, hoặc 1 phần còn mỏng | AI gợi ý, người tick chọn rồi lưu. Dựa trên thông lệ ngành, chưa có nguồn kiểm được |
| Ghi thành luật (trong Sửa chữ) | Góp ý 1 câu mà đúng cho cả về sau | 1 luật, nguồn ghi "Chủ SP chốt" |
| Research (trong trang domain) | Cần căn cứ: đối thủ, hướng dẫn viết, văn bản pháp lý | Luật kèm mã nguồn, link kiểm được |
| Sửa thẳng file `.md` | Biết chính xác muốn đổi gì | Xong phải chạy `uxw_check` rồi `uxw_build` |

Luật mới luôn ở trạng thái **ĐỀ XUẤT**: đã áp ngay khi soát và viết lại, nhưng gắn nhãn chưa duyệt. Duyệt ở trang bộ luật → **ÁP DỤNG** kèm ngày. Không hợp thì sửa hoặc xoá khối luật; để đó không duyệt thì máy vẫn soát theo.

## Mã luật

- `EC-R01` = đầu mã của domain + loại (V giọng, F định dạng, R luật viết) + số. Sub-domain dùng chung đầu mã và dãy số với domain
- Chuyển luật giữa các tầng là cắt dán nguyên khối, mã giữ nguyên. Vì vậy E-commerce có vài luật mã `C-…`: trước đây chúng nằm ở phần chung
- Mã đã xoá không dùng lại

## Chỗ dễ bỏ sót

- Sửa tay file luật mà quên `uxw_build` thì `bundles/` còn bản cũ. Màn hình và máy kiểm vẫn đúng vì đọc thẳng file gốc, `uxw_check` sẽ nhắc
- Máy chỉ bắt được luật có dòng `Soát`. Luật về giọng, logic câu thì AI hoặc người đọc
- Máy nhận sub-domain theo từ có trong câu. Câu ngắn như "Tiếp tục" không có dấu hiệu nào thì chỉ áp nền + domain, cần thì chọn tay sub-domain
- Sửa luật nền là mọi domain đổi theo. Chỉ đúng cho 1 lĩnh vực thì ghi ở sub-domain
- AI giữ luật PHẢI: góp ý trái luật PHẢI thì nó không làm theo mà ghi chú lại. Muốn đổi thì sửa luật trước
