"use client";
// Bảng dữ liệu dùng chung. Tài liệu: context/other/ds-kintra-bang.md · CSS: globals.css › Table
import Link from "next/link";
import type { ReactNode } from "react";
import { Checkbox } from "./Field";
import { Surface } from "./Surface";

export type Column<R> = {
  key: string;
  header: string;
  cell: (row: R) => ReactNode;
  /** Ô tên dòng: trình đọc màn hình đọc kèm khi đi qua các ô khác. Mỗi bảng đúng 1 cột. */
  rowHeader?: boolean;
  /** Tiêu đề chỉ dành cho trình đọc màn hình (cột nút bấm). */
  hideHeader?: boolean;
  align?: "right";
  /** Ẩn cột khi màn hẹp hơn mức này. */
  from?: "lg" | "xl";
  wrap?: boolean;
  className?: string;
};

export type Selection<R> = {
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Dòng không chọn được thì không có ô chọn. */
  selectable: (row: R) => boolean;
  rowLabel: (row: R) => string;
  allLabel: string;
};

export type DataTableProps<R> = {
  /** Tên bảng cho trình đọc màn hình. */
  caption: string;
  columns: Column<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  /** md: danh sách chính. sm: bảng phụ nằm trong thẻ, sát mép. */
  size?: "md" | "sm";
  /** Đã nằm trong một thẻ khác: không tự vẽ khung. */
  flat?: boolean;
  /** Ô canh theo mép trên, cho dòng có nhiều hàng chữ. */
  top?: boolean;
  rowTone?: (row: R) => "muted" | "highlight" | undefined;
  rowId?: (row: R) => string;
  selection?: Selection<R>;
  empty?: ReactNode;
  className?: string;
};

const FROM = { lg: "hidden lg:table-cell", xl: "hidden xl:table-cell" };

/** Ô "chọn tất cả": chỉ tính các dòng đang hiện và chọn được. */
export function SelectAll<R>({ rows, rowKey, selection, showLabel }: { rows: R[]; rowKey: (row: R) => string; selection: Selection<R>; showLabel?: boolean }) {
  const ids = rows.filter(selection.selectable).map(rowKey);
  const on = ids.filter((id) => selection.selected.includes(id)).length;
  const toggle = () => selection.onChange(on === ids.length ? selection.selected.filter((id) => !ids.includes(id)) : [...new Set([...selection.selected, ...ids])]);
  if (!ids.length) return null;
  const shared = { checked: on === ids.length, mixed: on > 0 && on < ids.length, onChange: toggle };
  return showLabel ? <Checkbox label={selection.allLabel} {...shared} /> : <Checkbox hideLabel label={selection.allLabel} {...shared} />;
}

export function SelectRow<R>({ row, id, selection }: { row: R; id: string; selection: Selection<R> }) {
  if (!selection.selectable(row)) return null;
  return <Checkbox hideLabel label={selection.rowLabel(row)} checked={selection.selected.includes(id)} onChange={(v) => selection.onChange(v ? [...selection.selected, id] : selection.selected.filter((x) => x !== id))} />;
}

/** Link phủ cả dòng: bấm đâu trong dòng cũng mở, bàn phím chỉ dừng 1 lần. Nút khác trong dòng vẫn bấm riêng được. */
export function RowLink({ href, className = "", ...rest }: { href: string; className?: string; children: ReactNode; lang?: string }) {
  return <Link href={href} className={`row-link ${className}`} {...rest} />;
}

export function DataTable<R>({ caption, columns, rows, rowKey, size = "md", flat, top, rowTone, rowId, selection, empty, className = "" }: DataTableProps<R>) {
  const cls = (c: Column<R>) => [c.from && FROM[c.from], c.align === "right" && "text-right", !c.wrap && "whitespace-nowrap", c.className].filter(Boolean).join(" ") || undefined;
  const table = (
    <div className="relative overflow-x-auto">
      <table className={`table table-${size} ${top ? "table-top" : ""}`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {selection && <th scope="col" className="table-select"><SelectAll rows={rows} rowKey={rowKey} selection={selection} /></th>}
            {columns.map((c) => <th key={c.key} scope="col" className={cls(c)}>{c.hideHeader ? <span className="sr-only">{c.header}</span> : c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const id = rowKey(r);
            return (
              <tr key={id} data-tone={rowTone?.(r)} data-id={rowId?.(r)}>
                {selection && <td className="table-select"><SelectRow row={r} id={id} selection={selection} /></td>}
                {columns.map((c) => (c.rowHeader ? <th key={c.key} scope="row" className={cls(c)}>{c.cell(r)}</th> : <td key={c.key} className={cls(c)}>{c.cell(r)}</td>))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
  if (flat || size === "sm") return <div className={className}>{rows.length ? table : empty}</div>;
  return <Surface className={`overflow-hidden ${className}`}>{table}{rows.length === 0 && empty}</Surface>;
}
