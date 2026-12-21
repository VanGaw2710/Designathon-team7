/**
 * Hộp thư QC (2026-11-25, skill /qc) — ghi chú UI Annotate từ trình duyệt về 1 file dùng chung MỌI worktree:
 *   <checkout main>/.qc/inbox.json (gitignore). Trình duyệt gửi qua public/ui-annotate/qc-inbox.js → /api/qc-inbox · Claude đọc / đánh dấu xong
 *   bằng `node scripts/qc.ts`. Chỉ dùng ở dev / CLI (route trả 403 ở production).
 * File này Node chạy thẳng (scripts/qc.ts) → chỉ import module có sẵn của Node, KHÔNG alias `@/`.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** 1 ghi chú của engine UI Annotate (public/ui-annotate/content.js › captureNote) — chỉ dựa vào `id` */
export type QcNote = { id: string; [k: string]: unknown };
/** 1 đề xuất sửa tài liệu từ drawer tài liệu (QC 2026-12-03 — localStorage `uia-doc::proposals`, kiểu đủ ở src/lib/doc-proposals.ts) — chỉ dựa vào `id` */
export type QcDoc = { id: string; [k: string]: unknown };
/** Kho của 1 trình duyệt: origin → danh sách ghi chú (khoá localStorage `uia::notes::<origin>`) */
export type QcStore = Record<string, QcNote[]>;
export type QcInbox = {
  /** Mỗi trình duyệt (id ngẫu nhiên lưu ở localStorage `uia-qc::client`) 1 bản chụp kho mới nhất · docs = đề xuất sửa tài liệu */
  clients: Record<string, { at: string; notes: QcStore; docs?: QcDoc[] }>;
  /** id → lúc Claude đánh dấu đã xử lý; trình duyệt thấy id này trong kho thì xoá */
  done: Record<string, string>;
};

/** Thư mục checkout main — ở worktree, `.git` là file `gitdir: <main>/.git/worktrees/<tên>` */
export function mainRoot(from = process.cwd()): string {
  for (let dir = path.resolve(from); ; dir = path.dirname(dir)) {
    const git = path.join(dir, '.git');
    if (existsSync(git)) {
      if (statSync(git).isDirectory()) return dir;
      const m = /gitdir:\s*(.+)/.exec(readFileSync(git, 'utf8'));
      return m ? path.resolve(dir, m[1].trim(), '../../..') : dir;
    }
    if (path.dirname(dir) === dir) return path.resolve(from);
  }
}

export const inboxFile = () => path.join(mainRoot(), '.qc', 'inbox.json');

export async function readInbox(file = inboxFile()): Promise<QcInbox> {
  try {
    const d = JSON.parse(await readFile(file, 'utf8')) as Partial<QcInbox>;
    return { clients: d.clients ?? {}, done: d.done ?? {} };
  } catch (e) {
    // 2026-11-30: file hỏng thì báo, không im lặng coi như hộp thư trống
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error(`qc-inbox: không đọc được ${file} — ${(e as Error).message}`);
    return { clients: {}, done: {} };
  }
}

async function writeInbox(inbox: QcInbox, file = inboxFile()) {
  await mkdir(path.dirname(file), { recursive: true });
  // 2026-11-30: tên tạm riêng mỗi lần ghi — chỉ theo pid thì 2 request song song cùng server ghi chồng 1 file tạm → inbox.json hỏng, đọc ra rỗng
  const tmp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await writeFile(tmp, JSON.stringify(inbox, null, 1));
  await rename(tmp, file);
}

/** id đã xử lý (ghi chú + đề xuất tài liệu) mà kho của trình duyệt còn giữ → trả về để trình duyệt xoá */
export function doneIn(inbox: QcInbox, notes: QcStore, docs: QcDoc[] = []): string[] {
  return [...Object.values(notes).flat(), ...docs].map((n) => n?.id).filter((id) => id && inbox.done[id]);
}

/** Trình duyệt gửi cả kho → thay bản chụp của trình duyệt đó (kho là nguồn sự thật: khách tự xoá ghi chú / rút đề xuất thì hộp thư cũng mất) */
export async function saveClient(client: string, notes: QcStore, docs: QcDoc[] = []): Promise<string[]> {
  const inbox = await readInbox();
  inbox.clients[client] = { at: new Date().toISOString(), notes, docs };
  await writeInbox(inbox);
  return doneIn(inbox, notes, docs);
}

/** Ghi chú CHƯA xử lý, gộp mọi trình duyệt theo id (bản chụp mới hơn thắng), gom theo origin */
export function pending(inbox: QcInbox): QcStore {
  const byId = new Map<string, { origin: string; note: QcNote }>();
  const clients = Object.values(inbox.clients).sort((a, b) => a.at.localeCompare(b.at));
  for (const c of clients)
    for (const [origin, list] of Object.entries(c.notes))
      for (const note of list) if (note?.id && !inbox.done[note.id]) byId.set(note.id, { origin, note });
  const out: QcStore = {};
  for (const { origin, note } of [...byId.values()].sort((a, b) => parseInt(a.note.id, 10) - parseInt(b.note.id, 10)))
    (out[origin] ??= []).push(note);
  return out;
}

/** Đề xuất sửa tài liệu CHƯA xử lý, gộp mọi trình duyệt theo id (bản chụp mới hơn thắng), cũ trước */
export function pendingDocs(inbox: QcInbox): QcDoc[] {
  const byId = new Map<string, QcDoc>();
  for (const c of Object.values(inbox.clients).sort((a, b) => a.at.localeCompare(b.at)))
    for (const d of c.docs ?? []) if (d?.id && !inbox.done[d.id]) byId.set(d.id, d);
  return [...byId.values()].sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
}

export async function markDone(ids: string[]): Promise<number> {
  const inbox = await readInbox();
  const at = new Date().toISOString();
  let n = 0;
  for (const id of ids) if (id && !inbox.done[id]) { inbox.done[id] = at; n++; }
  await writeInbox(inbox);
  return n;
}
