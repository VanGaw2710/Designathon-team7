/**
 * DỰNG — dòng thống kê chân side panel (PLAN §5.11 — mẫu của thầy `76 comp · 69 có story · 14 text style`):
 * Thư viện `37 component · 37 có ví dụ · 26 cấp chữ` · Asset `1.634 asset · 2 nhóm`. Số đếm từ dữ liệu — trang truyền vào, không gõ tay.
 */
export function PanelStats({ items, dataId = 'panel-stats' }: { items: string[]; dataId?: string }) {
  return (
    <p data-id={dataId} title={items.join(' · ')} className="truncate text-zen-body_sm zen-object-tertiary">
      {items.join(' · ')}
    </p>
  );
}
