/**
 * Đọc frontmatter YAML tập con (PLAN §4) — đủ cho nội dung dự án, không thêm thư viện:
 *   key: value · key: [a, b] · key: + danh sách `- value` · key: + danh sách object phẳng `- k: v` (dòng sau thụt vào `k2: v2`)
 * Giá trị luôn là chuỗi (không ép số / bool). Muốn giữ dấu `:` trong 1 mục danh sách → đặt trong ngoặc kép.
 * Sai cú pháp → ném lỗi kèm tên file + số dòng (dev overlay hiện rõ, sửa file là hết).
 */
export type FieldValue = string | string[];
export type FrontmatterValue = FieldValue | Record<string, FieldValue>[];
export type Frontmatter = Record<string, FrontmatterValue>;

const KEY_LINE = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/;

function unquote(s: string) {
  const t = s.trim();
  return (t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")) ? t.slice(1, -1) : t;
}

function scalar(raw: string): FieldValue {
  const t = raw.trim();
  if (t.startsWith('[') && t.endsWith(']')) {
    const inner = t.slice(1, -1).trim();
    return inner ? inner.split(',').map(unquote) : [];
  }
  return unquote(t);
}

/** Khối frontmatter ở đầu file, gồm cả dòng xuống sau `---` đóng — write.ts dùng lại để giữ nguyên khối khi chỉ ghi phần thân */
export const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export function parseFrontmatter(src: string, file: string): { data: Frontmatter; body: string } {
  const m = src.match(FRONTMATTER_BLOCK);
  if (!m) return { data: {}, body: src };

  const lines = m[1].split(/\r?\n/);
  const data: Frontmatter = {};
  const fail = (i: number, why: string): never => {
    throw new Error(`${file} dòng ${i + 2}: ${why} — "${lines[i]}"`);
  };
  const skip = (l: string) => !l.trim() || l.trim().startsWith('#');

  let i = 0;
  while (i < lines.length) {
    if (skip(lines[i])) { i++; continue; }
    const kv = lines[i].match(KEY_LINE);
    if (!kv || /^\s/.test(lines[i])) fail(i, 'cần dạng "key: value" sát lề trái');
    const key = kv![1];
    if (kv![2]?.trim()) { data[key] = scalar(kv![2]); i++; continue; }

    // key: rỗng → danh sách ở các dòng sau (thụt vào hoặc bắt đầu bằng "-")
    i++;
    const items: (string | Record<string, FieldValue>)[] = [];
    let dashIndent = -1;
    while (i < lines.length && (skip(lines[i]) || /^[\s-]/.test(lines[i]))) {
      const line = lines[i];
      if (skip(line)) { i++; continue; }
      const indent = line.length - line.trimStart().length;
      const t = line.trim();
      if (t.startsWith('- ') || t === '-') {
        if (dashIndent === -1) dashIndent = indent;
        if (indent !== dashIndent) fail(i, 'các dấu "-" của 1 danh sách phải thẳng cột');
        const rest = t.slice(1).trim();
        const field = /^["']/.test(rest) ? null : rest.match(KEY_LINE);
        items.push(field ? { [field[1]]: scalar(field[2] ?? '') } : unquote(rest));
      } else {
        const last = items[items.length - 1];
        const field = t.match(KEY_LINE);
        if (!last || typeof last === 'string' || indent <= dashIndent || !field) fail(i, 'dòng con phải thụt vào sau 1 mục "- key: value"');
        (last as Record<string, FieldValue>)[field![1]] = scalar(field![2] ?? '');
      }
      i++;
    }
    const objects = items.filter((x) => typeof x !== 'string');
    if (objects.length && objects.length !== items.length) fail(i - 1, `danh sách "${key}" trộn chuỗi và object`);
    data[key] = objects.length ? (objects as Record<string, FieldValue>[]) : (items as string[]);
  }

  return { data, body: src.slice(m[0].length) };
}
