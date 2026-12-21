---
ten: DsCatalog
tang: snowflake
context: workspace
vai_tro: "Trang tổng quan component của 1 thư viện (ZEN · ĐMX) trong tab Design System (mẫu Astryx /components) — ô tìm · lọc tầng · lưới thẻ có demo nhỏ nạp khi cuộn tới."
muc: nhap
nguon: plan-zen Z8 lô 1 (2026-12-14)
---
## Ghi chú
Khối riêng của khung app workspace — snowflake context `workspace`. Demo = trang `/design-system/zen-kaiz` · `/design-system/ds-dmx`.
- Demo nhỏ của thẻ = export `Thumb` trong `examples.tsx` nếu có, không thì `Demo` thu nhỏ 50% — chỉ nạp khi thẻ vào khung nhìn (không nạp mọi example cùng lúc).
- Mục có `thumbSrc` (ĐMX) → demo nhỏ là iframe thu 50%, tối đa 24 iframe sống, thẻ xa vùng nhìn gỡ iframe. Mục có `context` → tầng chia nhóm con.
- Demo nhỏ là ảnh xem — `inert`, không bấm được; bấm thẻ mở trang chi tiết.
