---
ten: StepCard
tang: snowflake
context: workspace
vai_tro: "thẻ Mô tả bước nổi cạnh khung màn ở Flow viewer — mô tả màn + Bước trước / Chọn nhánh / Bước sau (plan-flow-graph G2)"
muc: nhap
nguon: plan/archive/plan-flow-graph/00-tong-quan.md G2 — mẫu thẻ "Mô tả luồng" trong V-Lab của thầy (AID1 2026-12-09)
---
## Ghi chú
Khối riêng của khung app workspace — snowflake context `workspace`. Dữ liệu = `StepGraph` từ `src/lib/flow-graph.ts` (trang màn tính ở server).
Hiện ở mode Default + Dev, bật / tắt bằng nút trên-phải canvas hoặc "Tắt mô tả" (prefs `stepCard`). Mode Note / Comment ẩn — chỗ đó là panel của 2 mode này.
G3: dòng "Bước sau" có `@chỗ bấm` mang số khớp chấm trên màn — rê dòng → `onSpotHover` (FlowViewer nháy element) · `missing` = chỗ bấm không thấy trên màn → số xám + "chưa gắn chỗ bấm".
Demo = chính trang app dùng khối này; doc S1–S8 (setup-snowflake) để sau.
