/**
 * Ghi chú mode Note (NOTE RULE — Q1 chốt 2026-11-22) — đọc FLOWS_DIR/{flow}/notes/{state}.json (root.ts · PLAN §4).
 * 1 ghi chú = 1 Rule thiết kế gắn vào 1 element của prototype (theo `sel`), cùng 4 mục với "Ghi chú Rule" của UI Annotate v2.9:
 *   ctx (Bối cảnh hiển thị) · why (Lý do xuất hiện) · layout (Lý do chọn layout) · states (Case / trạng thái, mỗi dòng 1 case)
 * + refs (id trong library.md — chip dẫn nguồn). Lưu JSON (không frontmatter) vì nội dung là văn bản tự do có dấu `,` `:` `[`.
 * Chỉ gọi từ Server Component / route handler / MCP / CLI.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { FLOWS_DIR, ROOT } from './root.ts';

export type Note = {
  /** n1, n2… — số mới = số lớn nhất hiện có + 1 */
  id: string;
  title: string;
  /** CSS selector lúc ghi (tính trong document của prototype) */
  sel: string;
  /** Tên thẻ + chữ đầu của element — để nhận ra khi selector lệch */
  tag: string;
  text: string;
  ctx: string;
  why: string;
  layout: string;
  states: string[];
  refs: string[];
  /** YYYY-MM-DDTHH:mm (giờ máy) */
  created: string;
  updated: string;
};

export const NOTE_ID = /^n\d+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const notesFile = (flow: string, state: string) => {
  if (!SLUG.test(flow) || !SLUG.test(state)) throw new Error(`flow / state "${flow}/${state}" phải dạng a-z0-9 nối bằng -`);
  return `${FLOWS_DIR}/${flow}/notes/${state}.json`;
};

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const strList = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Kiểm + chuẩn hoá nội dung file. Sai → ném lỗi kèm tên file */
export function parseNotes(src: string, file: string): Note[] {
  let raw: unknown;
  try {
    raw = JSON.parse(src);
  } catch (e) {
    throw new Error(`${file}: JSON sai cú pháp (${(e as Error).message})`);
  }
  const list = (raw as { notes?: unknown })?.notes;
  if (!Array.isArray(list)) throw new Error(`${file}: cần dạng { "notes": [ … ] }`);
  const seen = new Set<string>();
  return list.map((o: Record<string, unknown>, i) => {
    const where = `${file}: notes[${i}]`;
    const id = str(o?.id);
    if (!NOTE_ID.test(id)) throw new Error(`${where} id "${id}" phải dạng n1, n2…`);
    if (seen.has(id)) throw new Error(`${where} id "${id}" bị trùng`);
    seen.add(id);
    if (!str(o.title).trim()) throw new Error(`${where} thiếu "title"`);
    if (!str(o.sel).trim()) throw new Error(`${where} thiếu "sel"`);
    return {
      id,
      title: str(o.title),
      sel: str(o.sel),
      tag: str(o.tag),
      text: str(o.text),
      ctx: str(o.ctx),
      why: str(o.why),
      layout: str(o.layout),
      states: strList(o.states),
      refs: strList(o.refs),
      created: str(o.created),
      updated: str(o.updated),
    };
  });
}

/** Ghi chú của 1 state. Chưa có file → [] */
export async function getNotes(flow: string, state: string): Promise<Note[]> {
  const file = notesFile(flow, state);
  try {
    return parseNotes(await readFile(path.join(ROOT, file), 'utf8'), file);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e;
  }
}
