<!-- 2026-12-13 — Tạo (plan-modules P1) -->

# modules/ — các mảng việc của dự án

Mỗi module = 1 mảng việc, tự chứa luật cho AI, hướng dẫn cho người, skill và dữ liệu riêng.
Mở 1 module là thấy đủ mọi thứ của mảng đó.


## Danh sách module

| Module | Làm gì | Tab |
|---|---|---|
| `product/` | Dự án · sản phẩm · tính năng: timeline (sau thêm roadmap, danh sách tính năng) | Tổng quan › Timeline |
| `prototype/` | Dựng prototype: màn (Screen) · luồng (Flow) · file demo `.html` | Flow viewer |
| `design-system/` | Design System 7 tầng (`ds-dmx`) + ZEN Kaiz dựng khung workspace. **Mọi ảnh của repo nằm ở đây** | Design System |
| `research/` | Research UI/UX: ref Mobbin, component.gallery, hiện trạng MWG, case đánh giá | Research |
| `ux-writing/` | Kho luật viết chữ 3 tầng (nền → domain → sub-domain) + máy soát · AI viết lại · Tạo mới · Research | tab UX Writing (`/writing`) |
| `measurement/` | Khung trống — tracking plan, metric, event | — |

## Khung chuẩn 1 module

```text
modules/<tên>/
├── CLAUDE.md        luật cho AI — tự nạp khi Claude đọc / sửa 1 file trong module
├── README.md        cho người: làm gì · chứa gì · định dạng file · skill · lệnh
├── .claude/skills/  skill riêng — hiện sau khi Claude đụng 1 file trong module
├── scripts/         CLI riêng của module (node modules/<tên>/scripts/…) — là khung, nâng version chép đè
└── <dữ liệu>        thư mục / file nội dung, đặt tên theo nghiệp vụ
```

## Thêm module

1. Tạo thư mục theo khung trên (chép `CLAUDE.md` + `README.md` của `measurement/` (khung trống) làm điểm xuất phát)
2. Thêm 1 dòng vào bảng trên
3. Thêm 1 dòng vào bảng "việc → module" ở `CLAUDE.md` gốc — thiếu dòng này Claude không biết module tồn tại
4. Không thêm tab rail (rail giữ 5 tab — D4)

Tắt module ở 1 repo (2026-12-16): `package.json` › `"workspace": { "modulesOff": ["ds-dmx", "research", "product"] }` → khung ẩn phần dùng nó (tab Research · Timeline Tổng quan · thư viện ĐMX, kho ảnh chuyển sang `zen-kaiz/assets/store/`), lệnh nâng không chép lại. Bật lại = bỏ tên rồi chạy nâng.
