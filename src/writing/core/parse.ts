/**
 * Đọc 1 file luật Markdown → khối luật, bảng, frontmatter. Khuôn file: .claude/rules/writing.md — đổi khuôn thì đổi ở đây.
 * Sai khuôn không ném lỗi: gom vào `problems` để uxw_check báo đúng file, đúng dòng.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter, type Frontmatter } from '../../lib/store/frontmatter.ts';
import { ROOT } from '../../lib/store/root.ts';
import { parseCheck, type Check } from './checks.ts';

export type Problem = { level: 'error' | 'warn' | 'info'; file: string; line?: number; message: string };
export const LEVELS = ['PHẢI', 'NÊN'] as const;
export type Level = (typeof LEVELS)[number];
/** Chữ giữa của mã: V giọng · F định dạng · R luật viết · S nguồn */
export type Letter = 'V' | 'F' | 'R';
export type Rule = {
  id: string; title: string; scope: string; file: string; line: number;
  level: Level; applies: string[] | 'all'; why: string;
  good: string[]; bad: string[]; checks: Check[];
  source: string; refs: string[];
  proposed: boolean; approved: string; statusLine: number;
  replaces: string[]; keys: string[];
};
type Line = { text: string; line: number };
export type Section = { title: string; line: number; lines: Line[] };
export type Doc = { file: string; data: Frontmatter; sections: Section[]; body: string };

export const ID_RE = /^([A-Z][A-Z0-9]{0,5})-([VFRS])(\d{2,3})$/;
const REF_RE = /\[([A-Z][A-Z0-9]{0,5}-S\d{2,3})\]/g;
const HEAD_RE = /^###\s+(\S+)\s+·\s+(.+?)\s*$/;
const FIELD_RE = /^-\s+([^:]+?)\s*:\s*(.*?)\s*$/;
export const letterOf = (id: string) => (id.match(ID_RE)?.[2] ?? '') as Letter | 'S' | '';

/* ---------- tiện ích chữ ---------- */
export const fold = (s: string) => s.normalize('NFC').trim().toLowerCase();
export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
/** Giá trị frontmatter "a, b" hoặc [a, b] → danh sách */
export const listOf = (v: unknown) => (Array.isArray(v) ? v.map(str) : str(v).split(',')).map((s) => s.trim()).filter(Boolean);
export function unquote(s: string) {
  const t = s.trim();
  const m = t.match(/^"([^"]*)"$/) ?? t.match(/^“([^“”]*)”$/) ?? t.match(/^«([^«»]*)»$/);
  return (m ? m[1] : t).trim();
}
/** Bỏ <!-- … --> (ghi chú hướng dẫn trong khung), giữ nguyên số dòng */
const stripComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ''));

/* ---------- file → mục ## ---------- */
export async function readDoc(file: string, problems: Problem[], optional = false): Promise<Doc | null> {
  let src: string;
  try {
    src = (await readFile(path.join(ROOT, file), 'utf8')).normalize('NFC').replace(/\r\n/g, '\n');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    if (!optional) problems.push({ level: 'error', file, message: 'thiếu file' });
    return null;
  }
  let data: Frontmatter = {};
  let body = src;
  try {
    ({ data, body } = parseFrontmatter(src, file));
  } catch (e) {
    problems.push({ level: 'error', file, message: (e as Error).message });
  }
  const offset = src.slice(0, src.length - body.length).split('\n').length - 1;
  const clean = stripComments(body);
  const sections: Section[] = [{ title: '', line: offset + 1, lines: [] }];
  clean.split('\n').forEach((text, i) => {
    const h = text.match(/^##\s+(.+?)\s*$/);
    if (h) sections.push({ title: h[1], line: offset + i + 1, lines: [] });
    else sections[sections.length - 1].lines.push({ text, line: offset + i + 1 });
  });
  return { file, data, sections, body: clean };
}

export const findSection = (doc: Doc | null | undefined, title: string) => doc?.sections.find((s) => fold(s.title) === fold(title)) ?? null;
/** Phần thân 1 mục, bỏ dòng trống đầu cuối */
export const sectionText = (sec: Section | null | undefined) => (sec ? sec.lines.map((l) => l.text).join('\n').trim() : '');

/* ---------- bảng ---------- */
function parseTable(sec: Section) {
  const rows = sec.lines.filter((l) => l.text.trim().startsWith('|'));
  if (!rows.length) return null;
  const cells = (t: string) => t.trim().replace(/\\\|/g, '\u0000').replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.replace(/\u0000/g, '|').trim());
  const isSep = (cs: string[]) => cs.every((c) => /^:?-{2,}:?$/.test(c));
  const [head, ...rest] = rows;
  return { header: cells(head.text), line: head.line, rows: rest.map((r) => ({ cells: cells(r.text), line: r.line })).filter((r) => !isSep(r.cells)) };
}

/** Bảng trong mục "## <title>" — cột phải đúng `cols`. Không có mục / bảng: `required` thì báo lỗi */
export function readTable(doc: Doc | null | undefined, title: string, cols: string[], problems: Problem[], required: boolean) {
  if (!doc) return [];
  const sec = findSection(doc, title);
  const t = sec ? parseTable(sec) : null;
  if (!sec || !t) {
    if (required) problems.push({ level: 'error', file: doc.file, line: sec?.line, message: `thiếu ${sec ? 'bảng trong' : 'mục'} "## ${title}" (cột ${cols.join(' | ')})` });
    return [];
  }
  if (t.header.map(fold).join('|') !== cols.map(fold).join('|'))
    problems.push({ level: 'error', file: doc.file, line: t.line, message: `bảng "${title}" phải đúng cột: ${cols.join(' | ')}` });
  return t.rows
    .filter((r) => r.cells.some(Boolean))
    .map((r) => {
      if (r.cells.length !== cols.length) problems.push({ level: 'error', file: doc.file, line: r.line, message: `dòng bảng "${title}" có ${r.cells.length} cột, cần ${cols.length}` });
      return r;
    });
}

/* ---------- khối luật ---------- */
function setField(r: Rule, key: string, value: string, line: number, problems: Problem[]) {
  const err = (message: string) => problems.push({ level: 'error', file: r.file, line, message: `${r.id}: ${message}` });
  if (['Mức', 'Áp cho', 'Vì sao', 'Nguồn', 'Trạng thái', 'Thay cho'].includes(key) && r.keys.includes(key)) err(`khoá "${key}" khai 2 lần`);
  r.keys.push(key);
  switch (key) {
    case 'Mức':
      if ((LEVELS as readonly string[]).includes(value)) r.level = value as Level;
      else err(`Mức "${value}" — chỉ nhận PHẢI · NÊN`);
      break;
    case 'Áp cho':
      r.applies = /^tất cả$/i.test(value) ? 'all' : value.split(',').map((s) => s.trim()).filter(Boolean);
      if (r.applies !== 'all' && !r.applies.length) err('Áp cho rỗng');
      break;
    case 'Vì sao':
      r.why = value;
      break;
    case 'Đúng':
      r.good.push(unquote(value));
      break;
    case 'Sai':
      r.bad.push(unquote(value));
      break;
    case 'Soát':
      try {
        r.checks.push(parseCheck(value));
      } catch (e) {
        err((e as Error).message);
      }
      break;
    case 'Nguồn':
      r.source = value;
      r.refs = [...value.matchAll(REF_RE)].map((m) => m[1]);
      break;
    case 'Trạng thái': {
      const m = value.match(/^(ĐỀ XUẤT|ÁP DỤNG)(?:\s+(\d{4}-\d{2}-\d{2}))?$/);
      if (!m) {
        err(`Trạng thái "${value}" — chỉ nhận ĐỀ XUẤT · ÁP DỤNG [YYYY-MM-DD]`);
        break;
      }
      r.proposed = m[1] === 'ĐỀ XUẤT';
      r.approved = m[2] ?? '';
      r.statusLine = line;
      break;
    }
    case 'Thay cho':
      r.replaces = value.split(',').map((s) => s.trim()).filter(Boolean);
      break;
    default:
      err(`khoá lạ "${key}" — chỉ dùng: Mức · Áp cho · Vì sao · Đúng · Sai · Soát · Nguồn · Trạng thái · Thay cho`);
  }
}

/** Mọi khối `### <mã> · <tiêu đề>` trong mục "## Luật" của 1 file */
export function parseRules(doc: Doc, scope: string, problems: Problem[]): Rule[] {
  const sec = findSection(doc, 'Luật');
  if (!sec) {
    problems.push({ level: 'error', file: doc.file, message: 'thiếu mục "## Luật"' });
    return [];
  }
  const out: Rule[] = [];
  let cur: Rule | null = null;
  for (const { text, line } of sec.lines) {
    const t = text.trim();
    if (!t) continue;
    if (t.startsWith('#')) {
      const h = t.match(HEAD_RE);
      cur = null;
      if (!h) {
        problems.push({ level: 'error', file: doc.file, line, message: `heading luật sai khuôn "### <mã> · <tiêu đề>": ${t}` });
        continue;
      }
      cur = {
        id: h[1], title: h[2], scope, file: doc.file, line, level: 'NÊN', applies: 'all', why: '', good: [], bad: [], checks: [],
        source: '', refs: [], proposed: false, approved: '', statusLine: 0, replaces: [], keys: [],
      };
      out.push(cur);
      continue;
    }
    if (!cur) continue; // lời dẫn trước luật đầu tiên
    const f = t.match(FIELD_RE);
    if (!f) {
      problems.push({ level: 'error', file: doc.file, line, message: `${cur.id}: dòng ngoài khoá — mỗi dòng phải là "- Khoá: giá trị": ${t.slice(0, 80)}` });
      continue;
    }
    setField(cur, f[1].trim(), f[2], line, problems);
  }
  return out;
}
