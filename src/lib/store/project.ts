/**
 * Lớp DUY NHẤT chạm đĩa cho nội dung dự án (đường dẫn: root.ts). Chỉ gọi từ Server Component / route handler.
 * Đọc thẳng file mỗi request: dev luôn render lại → sửa file tay, reload là thấy (Phase 1 "xong khi").
 * Schema: plan/PLAN-workspace.md §4 — đổi schema phải sửa tài liệu đó cùng lúc.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter, type FieldValue, type Frontmatter } from './frontmatter.ts';
import { abs, LIBRARY_FILE, moduleOn, PROJECT_FILE, ROOT, TIMELINE_FILE } from './root.ts';
import { isRepoMarkdown } from './doc-path.ts';

async function readProjectFile(file: string) {
  return parseFrontmatter(await readFile(abs(file), 'utf8'), file);
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : typeof v === 'string' && v ? [v] : []);
const objects = (data: Frontmatter, key: string) => {
  const v = data[key];
  return Array.isArray(v) ? v.filter((x): x is Record<string, FieldValue> => typeof x === 'object') : [];
};
function need(file: string, where: string, field: string, value: string) {
  if (!value) throw new Error(`${file}: ${where} thiếu "${field}"`);
  return value;
}

/* ---------- project.md ---------- */
export type Project = {
  name: string;
  owner: string;
  /** YYYY-MM-DD */
  created: string;
  status: string;
  repos: string[];
  /** Markdown — Context dự án */
  context: string;
};

export async function getProject(): Promise<Project> {
  const { data, body } = await readProjectFile(PROJECT_FILE);
  return {
    name: need(PROJECT_FILE, 'frontmatter', 'name', str(data.name)),
    owner: str(data.owner),
    created: str(data.created),
    status: str(data.status),
    repos: list(data.repos),
    context: body.trim(),
  };
}

/* ---------- library.md ---------- */
export type LibraryItem = {
  id: string;
  title: string;
  /** URL ngoài (https://…) hoặc đường dẫn trong repo */
  href: string;
  type: string;
  /** YYYY-MM-DD */
  date: string;
  /** Link demo (prototype /proto/… hoặc URL) — hiện dưới mô tả trong drawer xem tài liệu (QC 2026-11-30) */
  demo: string;
};

export async function getLibrary(): Promise<LibraryItem[]> {
  const { data } = await readProjectFile(LIBRARY_FILE);
  return objects(data, 'items').map((o, i) => {
    const where = `items[${i}]`;
    return {
      id: need(LIBRARY_FILE, where, 'id', str(o.id)),
      title: need(LIBRARY_FILE, where, 'title', str(o.title)),
      href: str(o.href),
      type: str(o.type),
      date: str(o.date),
      demo: str(o.demo),
    };
  });
}

/* ---------- timeline.md ---------- */
export const TIMELINE_STATUS = ['todo', 'doing', 'review', 'done'] as const;
export type TimelineStatus = (typeof TIMELINE_STATUS)[number];

export type TimelineItem = {
  /** YYYY-MM */
  month: string;
  screen: string;
  status: TimelineStatus;
  /** Link xem màn khi xong: /flow/…, /proto/… hoặc URL */
  link: string;
  /** id trong library.md */
  docs: string[];
};

export async function getTimeline(): Promise<TimelineItem[]> {
  if (!moduleOn('product')) return []; // repo tắt module product — không có timeline
  const file = TIMELINE_FILE;
  const { data } = await readProjectFile(file);
  return objects(data, 'items').map((o, i) => {
    const where = `items[${i}]`;
    const month = need(file, where, 'month', str(o.month));
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`${file}: ${where} month "${month}" phải dạng YYYY-MM`);
    const status = str(o.status) || 'todo';
    if (!TIMELINE_STATUS.includes(status as TimelineStatus))
      throw new Error(`${file}: ${where} status "${status}" — chỉ nhận ${TIMELINE_STATUS.join(' · ')}`);
    return {
      month,
      screen: need(file, where, 'screen', str(o.screen)),
      status: status as TimelineStatus,
      link: str(o.link),
      docs: list(o.docs),
    };
  });
}

/* ---------- tài liệu trong library (drawer xem .md) ---------- */
export type LibraryDoc = LibraryItem & {
  /** Markdown thân file (đã bỏ frontmatter) · null = file chưa có trên đĩa */
  body: string | null;
};


/** Đọc 1 tài liệu .md theo id trong library.md — chỉ id có khai mới đọc được, đường dẫn không được thoát khỏi gốc repo */
export async function getLibraryDoc(id: string): Promise<LibraryDoc | null> {
  const item = (await getLibrary()).find((d) => d.id === id);
  if (!item) return null;
  if (!isRepoMarkdown(item.href)) throw new Error(`${LIBRARY_FILE}: "${id}" không phải file .md trong repo`);
  const file = path.resolve(ROOT, item.href);
  if (!file.startsWith(path.resolve(ROOT) + path.sep)) throw new Error(`${LIBRARY_FILE}: "${id}" trỏ ra ngoài repo`);
  try {
    return { ...item, body: parseFrontmatter(await readFile(file, 'utf8'), item.href).body.trim() };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return { ...item, body: null };
    throw e;
  }
}
