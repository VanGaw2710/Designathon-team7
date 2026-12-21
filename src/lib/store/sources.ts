/**
 * Khối nguồn của tài liệu dự án (plan-modules P6) — mỗi `.md` trong PRD_DIR · OTHER_DIR có ở frontmatter:
 *   title · type · ban_goc (đường trong repo tới bản gốc, hoặc "viết tay …") · nguon (link cloud, nếu có) · dong_bo · sha256_goc
 * Sổ nguồn SOURCES_FILE: { sources: [{ id, loai, nguon, ban_goc, file_lam_viec: [...], dong_bo, sha256_goc, … }] }
 * Ghi bằng skill `context-sync` (context/.claude/skills/context-sync/) — store chỉ đọc + soát (checkSources, gọi từ checkWorkspace).
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.ts';
import { OTHER_DIR, PRD_DIR, ROOT, SOURCE_DIR, SOURCES_FILE } from './root.ts';

type Problem = { level: 'error' | 'warn'; file: string; message: string };
export type SourceEntry = { id: string; loai: string; nguon?: string; ban_goc: string; file_lam_viec: string[]; dong_bo?: string; sha256_goc?: string };

export const SOURCE_KINDS = ['google-docs', 'google-sheets', 'jira', 'confluence', 'slack', 'files'];
/** ban_goc của tài liệu tự viết trong repo (không có bản gốc) */
export const HANDWRITTEN = /^viết tay/i;
/** Bản kéo mới của gdrive-sync khi file làm việc đã bị sửa tay — chờ gộp */
const SYNC_COPY = /\.sync-\d{4}-\d{2}-\d{2}\.[a-z]+$/;

const exists = (rel: string) => existsSync(path.join(ROOT, rel));

/** Mọi file (đường tương đối gốc repo) dưới `dir`, bỏ thư mục ẩn */
async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(path.join(ROOT, dir), { withFileTypes: true }).catch(() => []);
  const out: string[] = [];
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...(await walk(rel)));
    else out.push(rel);
  }
  return out;
}

export async function getSources(): Promise<SourceEntry[]> {
  if (!exists(SOURCES_FILE)) return [];
  const data = JSON.parse(await readFile(path.join(ROOT, SOURCES_FILE), 'utf8')) as { sources?: unknown };
  if (!Array.isArray(data.sources)) throw new Error('thiếu mảng "sources"');
  return data.sources as SourceEntry[];
}

export async function checkSources(): Promise<Problem[]> {
  const problems: Problem[] = [];
  const add = (level: Problem['level'], file: string, message: string) => problems.push({ level, file, message });

  let sources: SourceEntry[] = [];
  try {
    sources = await getSources();
  } catch (e) {
    add('error', SOURCES_FILE, `đọc không được: ${(e as Error).message}`);
  }

  // 1 · 2 — tài liệu trong prd/ · other/: có khối nguồn, ban_goc trỏ file có thật
  const docs = [...(await walk(PRD_DIR)), ...(await walk(OTHER_DIR))].filter((f) => f.endsWith('.md') && !/_assets\//.test(f));
  const docSource = new Map<string, string>();
  for (const file of docs) {
    if (SYNC_COPY.test(file)) {
      add('warn', file, 'bản kéo mới chưa gộp vào file làm việc — gộp rồi xoá file này (skill context-sync, bước kéo lại)');
      continue;
    }
    let data: Record<string, unknown>;
    try {
      data = parseFrontmatter(await readFile(path.join(ROOT, file), 'utf8'), file).data;
    } catch {
      continue; // lỗi cú pháp frontmatter đã có chỗ báo khác (library / drawer) — không báo 2 lần
    }
    const banGoc = typeof data.ban_goc === 'string' ? data.ban_goc.trim() : '';
    if (!banGoc) {
      add('error', file, 'thiếu khối nguồn: frontmatter chưa có ban_goc (đường bản gốc, hoặc "viết tay") — context/README.md › Khối nguồn');
      continue;
    }
    if (!data.dong_bo) add('warn', file, 'khối nguồn thiếu dong_bo (lần chuyển / viết gần nhất)');
    if (HANDWRITTEN.test(banGoc)) continue;
    docSource.set(file, banGoc);
    if (!exists(banGoc)) add('error', file, `ban_goc trỏ file không có: ${banGoc}`);
    else if (banGoc.startsWith(`${SOURCE_DIR}/`) && !sources.some((s) => s.ban_goc === banGoc))
      add('error', file, `bản gốc ${banGoc} chưa có mục trong ${SOURCES_FILE}`);
  }

  // 3 — sổ nguồn khớp file trên đĩa
  const ids = new Set<string>();
  sources.forEach((s, i) => {
    const tag = `mục #${i} "${s.id ?? '?'}"`;
    if (!s.id) add('error', SOURCES_FILE, `${tag}: thiếu id`);
    else if (ids.has(s.id)) add('error', SOURCES_FILE, `${tag}: id trùng`);
    ids.add(s.id);
    if (!SOURCE_KINDS.includes(s.loai)) add('error', SOURCES_FILE, `${tag}: loai "${s.loai}" không thuộc ${SOURCE_KINDS.join(' · ')}`);
    if (!s.ban_goc || !exists(s.ban_goc)) add('error', SOURCES_FILE, `${tag}: ban_goc không có trên đĩa: ${s.ban_goc || '(trống)'}`);
    const files = Array.isArray(s.file_lam_viec) ? s.file_lam_viec : [];
    if (!files.length) add('error', SOURCES_FILE, `${tag}: file_lam_viec trống`);
    for (const f of files) {
      if (!exists(f)) add('error', SOURCES_FILE, `${tag}: file làm việc không có: ${f}`);
      else if (f.endsWith('.md') && docSource.has(f) && docSource.get(f) !== s.ban_goc)
        add('error', f, `ban_goc "${docSource.get(f)}" khác sổ nguồn "${s.ban_goc}"`);
    }
  });
  // bản gốc nằm trong source-of-truth/ mà sổ không biết
  const known = new Set(sources.map((s) => s.ban_goc));
  for (const f of await walk(SOURCE_DIR))
    if (f !== SOURCES_FILE && !known.has(f)) add('warn', f, `bản gốc không có mục trong ${SOURCES_FILE} — đăng ký bằng skill context-sync hoặc xoá`);
  return problems;
}
