'use client';

import { useState } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Chip } from '@zen/foundation/chip/Chip';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { DataTable, type DataTableColumn } from '@zen/recipes/ui/data-table/DataTable';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { IconFileDocLine, IconTrashLine } from '@zen/foundation/icon/icons';

/* DỰNG — dữ liệu mock */
type Doc = { id: string; name: string; type: 'PRD' | 'Biên bản' | 'Research' | 'SAS'; owner: string; size: number; updated: Date };
const D = (d: number, m: number) => new Date(2026, m - 1, d);
const DOCS: Doc[] = [
  { id: 'd1', name: 'PRD — Bộ lọc tìm kiếm v3', type: 'PRD', owner: 'Mai Trần', size: 42, updated: D(14, 12) },
  { id: 'd2', name: 'Biên bản họp 12/12', type: 'Biên bản', owner: 'Tùng Lê', size: 8, updated: D(12, 12) },
  { id: 'd3', name: 'Research Mobbin — bộ lọc', type: 'Research', owner: 'Ngân Phạm', size: 126, updated: D(10, 12) },
  { id: 'd4', name: 'SAS — Thanh toán trả góp', type: 'SAS', owner: 'Khoa Võ', size: 64, updated: D(2, 12) },
  { id: 'd5', name: 'PRD — Đổi trả tại nhà', type: 'PRD', owner: 'Mai Trần', size: 37, updated: D(28, 11) },
  { id: 'd6', name: 'Biên bản họp 25/11', type: 'Biên bản', owner: 'Tùng Lê', size: 6, updated: D(25, 11) },
  { id: 'd7', name: 'Research phỏng vấn người mua', type: 'Research', owner: 'Ngân Phạm', size: 210, updated: D(20, 11) },
  { id: 'd8', name: 'SAS — Điểm thưởng', type: 'SAS', owner: 'Khoa Võ', size: 51, updated: D(15, 11) },
];
const fmt = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

const COLUMNS: DataTableColumn<Doc>[] = [
  { key: 'name', header: 'Tài liệu', sortable: true, cell: (r) => <span className="font-zen-medium zen-object-primary">{r.name}</span> },
  { key: 'type', header: 'Loại', sortable: true, cell: (r) => <Badge size="sm">{r.type}</Badge> },
  { key: 'owner', header: 'Người sửa', sortable: true, nowrap: true },
  { key: 'size', header: 'KB', numeric: true, sortable: true, searchable: false },
  { key: 'updated', header: 'Cập nhật', numeric: true, nowrap: true, sortable: true, searchable: false, cell: (r) => fmt(r.updated) },
];

/** Tìm (gõ "bien ban" không dấu vẫn ra) · bấm tiêu đề cột để sắp xếp · chọn hàng → thanh thao tác hàng loạt · phân trang 5 */
export function Demo() {
  const [rows, setRows] = useState(DOCS);
  const [sel, setSel] = useState<string[]>([]);
  const [type, setType] = useState<string | null>(null);
  const shown = type ? rows.filter((r) => r.type === type) : rows;
  return (
    <div className="w-[44rem] max-w-full" data-id="data-table-demo-wrap">
      <DataTable
        caption="Tài liệu dự án"
        rows={shown}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        search="Tìm tài liệu, người sửa"
        toolbar={(['PRD', 'Research'] as const).map((t) => (
          <Chip key={t} size="sm" selected={type === t} onClick={() => setType(type === t ? null : t)} dataId={`data-table-demo-filter-${t}`}>
            {t}
          </Chip>
        ))}
        selectable
        selected={sel}
        onSelectedChange={setSel}
        bulkActions={(ids) => (
          <Button
            size="sm"
            level="danger"
            leadingIcon={IconTrashLine}
            onClick={() => {
              setRows((rs) => rs.filter((r) => !ids.includes(r.id)));
              setSel([]);
            }}
            dataId="data-table-demo-delete"
          >
            Xoá {ids.length}
          </Button>
        )}
        defaultSort={{ key: 'updated', direction: 'desc' }}
        pageSize={5}
        pageSizeOptions={[5, 10]}
        dataId="data-table-demo"
      />
    </div>
  );
}

/** Đang tải · lỗi + thử lại · chưa có dữ liệu */
export function States() {
  const [state, setState] = useState('loading');
  return (
    <div className="flex w-[40rem] max-w-full flex-col gap-3" data-id="data-table-states">
      <Segmented
        size="sm"
        value={state}
        onChange={setState}
        options={[
          { value: 'loading', label: 'Đang tải' },
          { value: 'error', label: 'Lỗi' },
          { value: 'empty', label: 'Rỗng' },
        ]}
        aria-label="Trạng thái bảng"
        dataId="data-table-states-switch"
      />
      <DataTable
        caption="Tài liệu dự án"
        rows={state === 'empty' ? [] : DOCS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        loading={state === 'loading'}
        error={state === 'error' ? 'Máy chủ không phản hồi sau 10 giây.' : undefined}
        onRetry={() => setState('loading')}
        empty={<EmptyState size="sm" icon={IconFileDocLine} title="Chưa có tài liệu" description="Kéo file .md vào đây hoặc dùng skill gdrive-sync." />}
        pageSize={5}
        dataId="data-table-states-table"
      />
    </div>
  );
}

/** Bấm hàng mở chi tiết (list–detail) — hàng đang mở giữ nền chọn */
export function RowClick() {
  const [active, setActive] = useState<Doc | null>(DOCS[0]);
  return (
    <div className="grid w-[48rem] max-w-full grid-cols-[1fr_14rem] gap-4" data-id="data-table-rowclick">
      <DataTable caption="Tài liệu" rows={DOCS.slice(0, 5)} columns={COLUMNS.slice(0, 3)} getRowId={(r) => r.id} density="compact" onRowClick={setActive} activeRowId={active?.id} dataId="data-table-rowclick-table" />
      <aside className="flex flex-col gap-2 rounded-zen-md border zen-border-neutral_pale p-4" data-id="data-table-rowclick-detail">
        {active ? (
          <>
            <span className="text-zen-caps_sm font-zen-medium zen-object-tertiary uppercase">{active.type}</span>
            <span key={active.id} className="animate-zen-fade-in text-zen-body_md font-zen-semibold zen-object-primary">{active.name}</span>
            <span className="text-zen-body_sm zen-object-tertiary">{active.owner} · {fmt(active.updated)}</span>
          </>
        ) : (
          <span className="text-zen-body_sm zen-object-tertiary">Chọn 1 tài liệu</span>
        )}
      </aside>
    </div>
  );
}
