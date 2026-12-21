/**
 * Ghi frontmatter về đĩa — ngược của frontmatter.ts, cùng tập con YAML (PLAN §4).
 * Mọi lần ghi: đọc → sửa → ghi → ĐỌC LẠI bằng hàm đọc của store (check). Đọc lại lỗi → trả nguyên file cũ, ném lỗi.
 * Giữ: dòng chú thích `#` ở ĐẦU frontmatter + phần thân file. Chú thích nằm giữa các key sẽ mất khi ghi lại.
 * Dùng chung cho /api/* (UI, chỉ dev) · MCP server · CLI — không ai khác được ghi nội dung dự án.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter, type FieldValue, type Frontmatter } from './frontmatter.ts';
import { EDITABLE_PREFIXES, isEditable, ROOT, SOURCE_DIR } from './root.ts';

const LOOKS_LIKE_KEY = /^[A-Za-z_][\w-]*:(\s|$)/;

function scalarOut(v: string, where: string, inList = false) {
  if (/[\r\n]/.test(v)) throw new Error(`${where}: không được xuống dòng`);
  const t = v.trim();
  // Bắt đầu bằng [ hoặc ngoặc kép → parser hiểu nhầm · mục danh sách dạng "k: v" → parser hiểu là object
  return /^["'[]/.test(t) || (inList && LOOKS_LIKE_KEY.test(t)) ? `"${t}"` : t;
}

function inlineList(list: string[], where: string) {
  for (const s of list) if (/[,[\]\r\n]/.test(s)) throw new Error(`${where}: "${s}" chứa , [ ] hoặc xuống dòng — không ghi vào danh sách [a, b] được`);
  return `[${list.map((s) => s.trim()).join(', ')}]`;
}

const fieldOut = (v: FieldValue, where: string) => (Array.isArray(v) ? inlineList(v, where) : scalarOut(v, where));
const isEmpty = (v: FieldValue) => (Array.isArray(v) ? false : !v.trim());

export function stringifyFrontmatter(data: Frontmatter, head: string[] = []) {
  const out = [...head];
  for (const [key, v] of Object.entries(data)) {
    if (typeof v === 'string') {
      if (v.trim()) out.push(`${key}: ${scalarOut(v, key)}`);
      continue;
    }
    if (!v.length) { out.push(`${key}: []`); continue; }
    if (v.every((x) => typeof x === 'string')) {
      const list = v as string[];
      const inline = list.every((s) => !/[,[\]]/.test(s)) && list.join(', ').length <= 80;
      if (inline) out.push(`${key}: ${inlineList(list, key)}`);
      else { out.push(`${key}:`); for (const s of list) out.push(`  - ${scalarOut(s, key, true)}`); }
      continue;
    }
    out.push(`${key}:`);
    (v as Record<string, FieldValue>[]).forEach((o, i) => {
      const fields = Object.entries(o).filter(([, fv]) => !isEmpty(fv));
      fields.forEach(([k, fv], j) => out.push(`${j ? '    ' : '  - '}${k}: ${fieldOut(fv, `${key}[${i}].${k}`)}`));
    });
  }
  return `---\n${out.join('\n')}\n---\n`;
}

/** Dòng chú thích / trống ở đầu frontmatter (trước key đầu tiên) */
function headComments(src: string) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return [];
  const head: string[] = [];
  for (const l of m[1].split(/\r?\n/)) {
    if (l.trim() && !l.trim().startsWith('#')) break;
    head.push(l);
  }
  return head;
}

const rel = (abs: string) => path.relative(ROOT, abs).split(path.sep).join('/');

/** Chỉ ghi trong vùng EDITABLE_PREFIXES (root.ts), không bao giờ vào SOURCE_DIR (bản gốc chỉ đọc) */
function assertEditable(abs: string, file: string) {
  const r = rel(abs);
  if (r.startsWith('..') || path.isAbsolute(r) || !isEditable(r)) throw new Error(`Chỉ được ghi trong ${EDITABLE_PREFIXES.join(' · ')} (trừ ${SOURCE_DIR}/) — "${file}"`);
}

/**
 * Sửa frontmatter của 1 file (đường dẫn tính từ gốc repo).
 * `init` = nội dung khi file chưa có (tạo mới). `check` = hàm đọc của store → bắt mọi lỗi schema trước khi giữ file.
 */
export async function editFrontmatter(file: string, edit: (data: Frontmatter) => void, check: () => Promise<unknown>, init?: string) {
  const abs = path.join(ROOT, file);
  assertEditable(abs, file);
  let before: string | null = null;
  try {
    before = await readFile(abs, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT' || init == null) throw new Error(`${file}: không đọc được (${(e as Error).message})`);
  }
  const src = before ?? init!;
  const { data, body } = parseFrontmatter(src, file);
  edit(data);
  const next = stringifyFrontmatter(data, headComments(src)) + (body ? `\n${body.replace(/^\n+/, '')}` : '');

  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, next, 'utf8');
  try {
    await check();
  } catch (e) {
    if (before == null) await rm(abs, { force: true });
    else await writeFile(abs, before, 'utf8');
    throw e;
  }
  return rel(abs);
}

/**
 * Ghi 1 file JSON trong vùng ghi được (vd notes/{state}.json): `next` nhận nội dung cũ (null = chưa có) → trả nội dung mới.
 * Ghi xong gọi `check` (hàm đọc của store) — lỗi thì trả file cũ / xoá file mới tạo.
 */
export async function editJson<T>(file: string, next: (before: string | null) => T, check: () => Promise<unknown>) {
  const abs = path.join(ROOT, file);
  assertEditable(abs, file);
  let before: string | null = null;
  try {
    before = await readFile(abs, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw new Error(`${file}: không đọc được (${(e as Error).message})`);
  }
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, `${JSON.stringify(next(before), null, 2)}\n`, 'utf8');
  try {
    await check();
  } catch (e) {
    if (before == null) await rm(abs, { force: true });
    else await writeFile(abs, before, 'utf8');
    throw e;
  }
  return rel(abs);
}

/**
 * Ghi lại 1 file text ĐÃ CÓ trong vùng ghi được (vd phần thân tài liệu .md — QC 2026-12-03): `next` nhận nội dung cũ → trả nội dung mới.
 * Ghi xong gọi `check` (hàm đọc của store) — lỗi thì trả nguyên file cũ.
 */
export async function editText(file: string, next: (before: string) => string, check: () => Promise<unknown>) {
  const abs = path.join(ROOT, file);
  assertEditable(abs, file);
  let before: string;
  try {
    before = await readFile(abs, 'utf8');
  } catch (e) {
    throw new Error(`${file}: không đọc được (${(e as Error).message})`);
  }
  await writeFile(abs, next(before), 'utf8');
  try {
    await check();
  } catch (e) {
    await writeFile(abs, before, 'utf8');
    throw e;
  }
  return rel(abs);
}

/** Tạo file mới (không đè). Trả false nếu đã có */
export async function createFile(file: string, content: string) {
  const abs = path.join(ROOT, file);
  assertEditable(abs, file);
  await mkdir(path.dirname(abs), { recursive: true });
  try {
    await writeFile(abs, content, { encoding: 'utf8', flag: 'wx' });
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw e;
  }
}
