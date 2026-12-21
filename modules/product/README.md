<!-- 2026-12-13 — Tạo (plan-modules P1) -->

# modules/product/ — dự án · sản phẩm · tính năng

Theo dõi dự án đang làm tới đâu: màn nào xong, màn nào đang làm, gắn tài liệu nào.

## Chứa gì

| File | Là gì | Hiện ở đâu |
|---|---|---|
| `timeline.md` | Tiến độ theo màn: tháng · màn · trạng thái · link · tài liệu | Tab Tổng quan › khối Timeline (lọc theo tháng) |

Sau sẽ thêm: roadmap, danh sách tính năng.

## Mẫu 1 mục timeline

```yaml
items:
  - month: 2026-11
    screen: Thanh toán thành công
    status: done              # todo · doing · review · done
    link: /flow/thanh-toan/thanh-cong
    docs: [prd, sas]          # id trong context/library.md
```

## Sửa thế nào

- Trên UI: tab Tổng quan › Timeline › "Thêm mục" / bấm 1 dòng để sửa (chỉ khi chạy `npm run dev`)
- Nhờ AI: skill `workspace` (gọi MCP `workspace` hoặc `node scripts/ws.ts`)
- Kiểm: `node scripts/ws.ts ws_check`
