'use client';

import { Badge } from '@zen/foundation/badge/Badge';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, type TableDensity } from '@zen/foundation/table/Table';

/* DỰNG — dữ liệu mock */
const FILES = [
  { name: 'PRD-bo-loc-v3.md', type: 'PRD', owner: 'Mai Trần', size: 42, updated: '14/12/2026' },
  { name: 'bien-ban-hop-12-12.md', type: 'Biên bản', owner: 'Tùng Lê', size: 8, updated: '12/12/2026' },
  { name: 'research-mobbin-filter.md', type: 'Research', owner: 'Ngân Phạm', size: 126, updated: '10/12/2026' },
  { name: 'SAS-thanh-toan.md', type: 'SAS', owner: 'Khoa Võ', size: 64, updated: '02/12/2026' },
];

/** Bảng tĩnh: tài liệu dự án — cột số căn phải, tên file không xuống dòng */
export function Demo() {
  return (
    <div className="w-[40rem] max-w-full" data-id="table-demo-wrap">
      <Table caption="Tài liệu dự án" captionSide="top" dataId="table-demo">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Tên file</TableHeaderCell>
            <TableHeaderCell>Loại</TableHeaderCell>
            <TableHeaderCell>Người sửa</TableHeaderCell>
            <TableHeaderCell align="end">Dung lượng (KB)</TableHeaderCell>
            <TableHeaderCell align="end">Cập nhật</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FILES.map((f) => (
            <TableRow key={f.name}>
              <TableCell nowrap className="font-zen-medium zen-object-primary">{f.name}</TableCell>
              <TableCell>
                <Badge size="sm">{f.type}</Badge>
              </TableCell>
              <TableCell nowrap>{f.owner}</TableCell>
              <TableCell numeric>{f.size}</TableCell>
              <TableCell numeric nowrap>{f.updated}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function Density() {
  return (
    <div className="grid w-[40rem] max-w-full gap-4" data-id="table-density">
      {(['compact', 'default', 'relaxed'] as TableDensity[]).map((d) => (
        <Table key={d} caption={`Density ${d}`} captionSide="top" density={d} dataId={`table-density-${d}`}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Tên file</TableHeaderCell>
              <TableHeaderCell align="end">KB</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {FILES.slice(0, 2).map((f) => (
              <TableRow key={f.name}>
                <TableCell>{f.name}</TableCell>
                <TableCell numeric>{f.size}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  );
}

const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
const ROWS = ['Màn dựng', 'Ghi chú QC', 'Tài liệu mới', 'Flow cập nhật', 'Component DS', 'Research', 'Ảnh thêm', 'Commit', 'Bản deploy', 'Lỗi mở'];

/** Nhiều cột số: kẻ xen kẽ + dính header + cuộn ngang khi khung hẹp (Tab vào bảng rồi dùng phím mũi tên để cuộn) */
export function Scroll() {
  return (
    <div className="w-[32rem] max-w-full" data-id="table-scroll-wrap">
      <Table caption="Hoạt động theo tháng 2026" striped stickyHeader density="compact" className="max-h-72" dataId="table-scroll">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Chỉ số</TableHeaderCell>
            {MONTHS.map((m) => (
              <TableHeaderCell key={m} align="end">{m}</TableHeaderCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r, i) => (
            <TableRow key={r}>
              <TableCell nowrap className="font-zen-medium zen-object-primary">{r}</TableCell>
              {MONTHS.map((m, j) => (
                <TableCell key={m} numeric>{((i + 3) * (j + 5) * 7) % 97}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
