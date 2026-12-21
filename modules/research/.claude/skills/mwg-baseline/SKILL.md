---
name: mwg-baseline
description: Kéo hiện trạng UI của TGDĐ / ĐMX / TopZone (web thật) về kho làm mốc so sánh — chụp từng ô sản phẩm trên trang listing (mobile + desktop) và rút data từng ô (giá, giá gạch, % giảm, sao, đã bán, nhãn KM, biến thể…), lưu thành mục `baseline` trong tab Research (modules/research/items/<slug>.json). Dùng khi user nói "crawl / kéo / chụp ô sản phẩm TGDĐ, ĐMX", "hiện trạng card", "baseline trước khi research".
template: workspace@0.7
---

# Hiện trạng UI MWG → tab Research

Mục `baseline` là mốc "mình đang làm gì" để đặt cạnh ref ngoài (Mobbin) khi research. Quy ước chung: `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md`.

## Trước khi chạy

Skill này chụp web thật bằng Chrome headless, **không dùng Mobbin** nên không cần kiểm Mobbin. Cần Google Chrome cài ở `/Applications/Google Chrome.app` và Node ≥ 22. Script lỗi giữa chừng → đưa nguyên văn lỗi, nói đã xong tới bước nào, không tự đổi cách (vd không tự chụp toàn trang). Mọi nhận xét rút từ ảnh chụp là dẫn chứng; phần suy luận thêm → ghi rõ "ngoài data".

## Phạm vi hiện có

- `modules/research/scripts/mwg-cards.mjs` — **ô sản phẩm trên trang listing** (Bước 1–3 dưới đây).
- `modules/research/scripts/mwg-pdp.mjs` — **trang chi tiết sản phẩm (PDP)**, chụp theo từng màn: cuộn đúng phần nhìn thấy giữa header và thanh mua dính, giữ 2 thanh đó như khách thấy. Mặc định mobile 6 màn, desktop 3 màn, cùng luật chạy tuần tự. Slug gợi ý: `pdp-mwg`, `pdp-competitors`.
  `node modules/research/scripts/mwg-pdp.mjs <slug> mobile 6 "tgdd:iPhone 18 Pro Max=<url PDP>"`
- Màn khác (giỏ hàng, trang chủ) chưa có script — làm thì báo user trước. Shopee chặn bot (bắt đăng nhập), không chụp được.

## Bước 1 — Chốt trang cần kéo

Mặc định nếu user không nói:

| Platform | Trang | Lý do |
|---|---|---|
| TGDĐ `tgdd` | `https://www.thegioididong.com/dtdd` | ICT, mobile-first |
| ĐMX `dmx` | `https://www.dienmayxanh.com/tivi` | CE, card có thông số |
| TopZone `tz` | `https://www.topzone.vn/iphone` | chỉ khi user nhắc TopZone |

Chú nêu ngành hàng khác → dùng URL listing ngành đó. Mặc định 8 ô / trang, cả `mobile` lẫn `desktop`.

## Bước 2 — Chạy script

Mỗi viewport 1 lệnh, **tuần tự** (WAF chặn IP ~3 phút nếu tải song song — luật từ repo DMX-AI-UI, giữ nguyên):

```bash
node modules/research/scripts/mwg-cards.mjs <slug> mobile 8 "tgdd:Điện thoại=https://www.thegioididong.com/dtdd" "dmx:Tivi=https://www.dienmayxanh.com/tivi"
node modules/research/scripts/mwg-cards.mjs <slug> desktop 8 "tgdd:Điện thoại=https://www.thegioididong.com/dtdd" "dmx:Tivi=https://www.dienmayxanh.com/tivi"
```

- Script mở Chrome headless (không cần cài thêm), nhận ô bằng cách đi ngược từ ô giá lên khối lặp ≥ 4 lần, ưu tiên **lưới** hơn slider "nổi bật". Ẩn thanh dính / bong bóng trợ lý trước khi chụp.
- Script chụp vào chỗ chờ `modules/design-system/ds-dmx/assets/store/inbox/research/<slug>/`, tự chạy `modules/design-system/scripts/assets-add.mjs` để đưa vào kho ảnh, ghi link `/assets/<hash>-<cỡ>.webp` vào `image`, xoá thư mục chờ, rồi ghi `modules/research/items/<slug>.json`: mỗi trang × viewport 1 section; data thô từng ô ở field `crawl`. Chạy lại cùng slug → thay đúng section đó, không đụng section khác. `assets-add` lỗi → script in stderr, thoát mã ≠ 0, chưa ghi JSON (ảnh chụp còn ở chỗ chờ) — đưa nguyên văn lỗi cho user.
- Log báo `thấy 0 ô` / `LỖI` → dừng, báo user nguyên văn (site đổi cấu trúc hoặc bị chặn). Không tự chuyển sang chụp toàn trang.

## Bước 3 — Xem ảnh, hoàn thiện data

1. Read song song 2–3 ảnh mỗi section (file thật ở `modules/design-system/ds-dmx/assets/store/`, link `image` dạng `/assets/<hash>-<cỡ>.webp` → `<hash>-<cỡ>.webp`): đúng là 1 ô trọn vẹn, không dính bong bóng / mũi tên slider.
2. Mục mới: sửa `title` (`Hiện trạng: …`), `subtitle` (nguồn + ngày + trang nào), `tags` (luôn có `ô sản phẩm` + ngữ cảnh như `listing`).
3. Không có `index.html` để đăng ký — tab Research tự đọc thư mục. Chạy `node scripts/ws.ts ws_check` → hết lỗi `error` của file research (sửa JSON rồi chạy lại nếu còn). Xem trang: `http://localhost:<port>/research/<slug>` (port ở script `dev` trong `package.json`).

## Báo cáo

- Kéo được bao nhiêu ô / trang / viewport, layout lưới hay slider.
- Thành phần ô khác nhau giữa các platform (đọc từ `crawl[].lines`), vd: TGDĐ có chọn dung lượng + chấm màu, ĐMX có chip thông số (inch, 4K); ô nào có/không có giá gạch, đã bán.
- Đây là ảnh chụp 1 thời điểm: giá, KM, thứ tự ô đổi theo ngày — ghi rõ ngày.
