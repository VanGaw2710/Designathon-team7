/** Sửa chữ trong file luật mà giữ nguyên phần còn lại (ghi chú, thứ tự mục). Thuần — nhận chuỗi, trả chuỗi. */
import { fold } from '../core/parse.ts';

const isHeading = (l: string) => /^##\s/.test(l);
const findHeading = (lines: string[], title: string) => lines.findIndex((l) => isHeading(l) && fold(l.replace(/^##\s+/, '')) === fold(title));
/** Cuối mục (dòng heading kế tiếp hoặc hết file) */
const endOf = (lines: string[], start: number) => {
  const i = lines.findIndex((l, k) => k > start && isHeading(l));
  return i < 0 ? lines.length : i;
};
/** Vị trí mục — chưa có thì thêm cuối file */
function sectionAt(lines: string[], title: string) {
  const i = findHeading(lines, title);
  if (i >= 0) return i;
  lines.push('', `## ${title}`);
  return lines.length - 1;
}
/** Lùi qua dòng trống ở cuối mục */
const trimEnd = (lines: string[], start: number, end: number) => {
  let at = end;
  while (at > start + 1 && !lines[at - 1].trim()) at--;
  return at;
};
const done = (lines: string[]) => `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;

/** Chèn khối luật vào cuối mục "## Luật" */
export function insertRuleBlocks(src: string, blocks: string[][]) {
  const lines = src.trimEnd().split('\n');
  const start = sectionAt(lines, 'Luật');
  const end = endOf(lines, start);
  lines.splice(trimEnd(lines, start, end), 0, ...blocks.flatMap((b) => ['', ...b]));
  return done(lines);
}

/** Thay phần thân 1 mục */
export function setSection(src: string, title: string, text: string) {
  const lines = src.trimEnd().split('\n');
  const start = sectionAt(lines, title);
  const end = endOf(lines, start);
  lines.splice(start + 1, end - start - 1, ...text.split('\n'), '');
  return done(lines);
}

const cell = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|');
const row = (cs: string[]) => `| ${cs.map(cell).join(' | ')} |`;
const firstCell = (t: string) => t.trim().replace(/\\\|/g, '\u0000').replace(/^\|/, '').split('|')[0].replace(/\u0000/g, '|').trim();

/** Thêm dòng vào bảng trong mục "## <title>" — trùng cột đầu (không phân biệt hoa thường) thì thay dòng cũ. Chưa có bảng thì tạo */
export function upsertTable(src: string, title: string, cols: string[], rows: string[][]) {
  if (!rows.length) return src;
  const lines = src.trimEnd().split('\n');
  const start = sectionAt(lines, title);
  const end = endOf(lines, start);
  const table = Array.from({ length: end - start - 1 }, (_, i) => start + 1 + i).filter((i) => lines[i].trim().startsWith('|'));
  if (!table.length) {
    lines.splice(trimEnd(lines, start, end), 0, row(cols), `|${cols.map(() => '---').join('|')}|`, ...rows.map(row));
    return done(lines);
  }
  let last = table[table.length - 1];
  for (const r of rows) {
    const hit = table.slice(1).find((i) => fold(firstCell(lines[i])) === fold(r[0]));
    if (hit !== undefined) lines[hit] = row(r);
    else lines.splice(++last, 0, row(r));
  }
  return done(lines);
}
