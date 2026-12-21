#!/usr/bin/env node
/**
 * register — đăng ký 1 bản gốc KHÔNG phải Google (file .docx · .xlsx · .pdf người dùng đưa, sau này Jira · Confluence · Slack)
 * vào context/ theo khối nguồn plan-modules P6. Google Docs / Sheets dùng `gsync.py --out` (tự làm đủ các bước này).
 *
 *   node context/.claude/skills/context-sync/register.mjs status <file gốc> --id <slug>
 *     → new · same · changed (so sha256 với sổ) — chạy TRƯỚC khi chuyển, "same" thì dừng
 *   node context/.claude/skills/context-sync/register.mjs add <file gốc> --id <slug> --work <file> [--work <file> …]
 *        [--loai files] [--nguon <link>] [--title "<tên>"] [--type PRD|BRD|SAS|Note|Research|Biên bản|Khác]
 *     1. chép bản gốc vào context/source-of-truth/<loai>/<slug>/ (đã nằm trong đó thì giữ chỗ) + chmod 444
 *     2. ghi / thay khối nguồn (title · type · ban_goc · nguon · dong_bo · sha256_goc) ở frontmatter mỗi file làm việc .md
 *     3. thêm / cập nhật 1 mục context/source-of-truth/sources.json
 * Chạy ở gốc repo. Chỉ thư viện chuẩn Node.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIR = 'context/source-of-truth';
const SOURCES_FILE = `${SOURCE_DIR}/sources.json`;
const KINDS = ['google-docs', 'google-sheets', 'jira', 'confluence', 'slack', 'files'];
const KEYS = ['title', 'type', 'ban_goc', 'nguon', 'dong_bo', 'sha256_goc'];

const die = (m) => (console.error(`register: ${m}`), process.exit(1));
const [cmd, file, ...rest] = process.argv.slice(2);
const opts = { work: [] };
for (let i = 0; i < rest.length; i += 2) {
  const k = rest[i].replace(/^--/, '');
  if (rest[i + 1] === undefined) die(`thiếu giá trị cho ${rest[i]}`);
  if (k === 'work') opts.work.push(rest[i + 1]);
  else opts[k] = rest[i + 1];
}
if (!['status', 'add'].includes(cmd) || !file) die('dùng: status|add <file gốc> --id <slug> … (xem đầu file)');
if (!fs.existsSync('package.json') || !fs.existsSync('context')) die('chạy ở gốc repo');
if (!fs.existsSync(file)) die(`không có file: ${file}`);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(opts.id ?? '')) die('--id phải dạng a-z0-9-');
const loai = opts.loai ?? 'files';
if (!KINDS.includes(loai)) die(`--loai phải thuộc ${KINDS.join(' · ')}`);

const posix = (p) => path.relative('.', p).split(path.sep).join('/');
const sha = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const reg = fs.existsSync(SOURCES_FILE) ? JSON.parse(fs.readFileSync(SOURCES_FILE, 'utf8')) : { sources: [] };
const old = reg.sources.find((s) => s.id === opts.id);

if (cmd === 'status') {
  console.log(!old ? 'new' : old.sha256_goc === sha ? 'same' : 'changed');
  process.exit(0);
}

if (!opts.work.length) die('cần ít nhất 1 --work <file làm việc>');
for (const w of opts.work) {
  if (!fs.existsSync(w)) die(`không có file làm việc: ${w}`);
  if (!/^context\/(prd|other)\//.test(posix(w))) die(`file làm việc phải nằm trong context/prd/ hoặc context/other/: ${w}`);
}

// 1. bản gốc
let banGoc = posix(file);
if (!banGoc.startsWith(`${SOURCE_DIR}/`)) {
  banGoc = `${SOURCE_DIR}/${loai}/${opts.id}/${path.basename(file)}`;
  fs.mkdirSync(path.dirname(banGoc), { recursive: true });
  if (fs.existsSync(banGoc)) fs.chmodSync(banGoc, 0o644);
  fs.copyFileSync(file, banGoc);
}
fs.chmodSync(banGoc, 0o444);

// 2. khối nguồn
const pad = (n) => String(n).padStart(2, '0');
const d = new Date();
const now = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const title = opts.title ?? old?.title ?? path.basename(file).replace(/\.[^.]+$/, '');
const type = opts.type ?? old?.type ?? 'Khác';
const nguon = opts.nguon ?? old?.nguon ?? '';
const block = { title, type, ban_goc: banGoc, ...(nguon ? { nguon } : {}), dong_bo: now, sha256_goc: sha };
for (const w of opts.work.filter((f) => f.endsWith('.md'))) {
  const text = fs.readFileSync(w, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n/);
  const keep = m ? m[1].split(/\r?\n/).filter((l) => !KEYS.includes(l.split(':')[0].trim()) || /^\s/.test(l)) : [];
  const head = [...Object.entries(block).map(([k, v]) => `${k}: ${v}`), ...keep].join('\n');
  fs.writeFileSync(w, `---\n${head}\n---\n${m ? text.slice(m[0].length) : `\n${text}`}`);
}

// 3. sổ nguồn
const entry = { id: opts.id, loai, nguon, ban_goc: banGoc, file_lam_viec: opts.work.map(posix).sort(), dong_bo: now, sha256_goc: sha, title, type };
if (old) Object.assign(old, entry);
else reg.sources.push(entry);
fs.writeFileSync(SOURCES_FILE, `${JSON.stringify(reg, null, 2)}\n`);
console.log(`${old ? 'cập nhật' : 'thêm'} ${opts.id}: ${banGoc} → ${entry.file_lam_viec.join(' · ')}`);
