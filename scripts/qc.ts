/**
 * Hộp thư QC — skill /qc (2026-11-25). Ghi chú UI Annotate trình duyệt gửi về <checkout main>/.qc/inbox.json (src/lib/qc-inbox.ts).
 *   node scripts/qc.ts             → ghi chú CHƯA xử lý: bảng y hệt nút "Copy .md" của UI Annotate + dòng `id theo mục: 1=… · 2=…`
 *                                    + đề xuất sửa tài liệu (QC 2026-12-03, drawer tài liệu) kèm diff + dòng `id theo mục: T1=… · T2=…`
 *   node scripts/qc.ts apply <id…> → áp đề xuất sửa tài liệu vào file: trộn 3 bản (file hiện tại · bản gốc lúc sửa · bản đã sửa) bằng git merge-file
 *   node scripts/qc.ts done <id…>  → đánh dấu đã xử lý — trình duyệt tự xoá khỏi danh sách Annotate / drawer khi quay lại tab
 * Bảng ghi chú sinh bằng chính `AN.toMarkdown` của engine (public/ui-annotate/shared.js — thuần, không đụng DOM) chạy trong vm.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { inboxFile, markDone, pending, pendingDocs, readInbox, type QcNote } from '../src/lib/qc-inbox.ts';
import { lineStats, newAiRequests, type DocProposal } from '../src/lib/doc-proposals.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [cmd, ...ids] = process.argv.slice(2);

/** Store đọc / ghi context/ · modules/ theo WORKSPACE_ROOT (như scripts/ws-tools.ts) — đặt trước khi nạp */
async function store() {
  process.env.WORKSPACE_ROOT ||= ROOT;
  const [project, mutations] = await Promise.all([import('../src/lib/store/project.ts'), import('../src/lib/store/mutations.ts')]);
  return { getLibraryDoc: project.getLibraryDoc, saveLibraryDoc: mutations.saveLibraryDoc };
}

/** Chạy git trên các bản viết ra thư mục tạm (file kết thúc bằng 1 dòng trống như file thật) */
function withTemp<T>(files: Record<string, string>, run: (p: Record<string, string>) => T): T {
  const dir = mkdtempSync(path.join(tmpdir(), 'qc-doc-'));
  try {
    const p: Record<string, string> = {};
    for (const [name, text] of Object.entries(files)) writeFileSync((p[name] = path.join(dir, `${name}.md`)), `${text.trim()}\n`);
    return run(p);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Unified diff bản gốc → bản sửa, bỏ 4 dòng đầu (diff --git · index · --- · +++) */
const diffOf = (a: string, b: string) =>
  withTemp({ a, b }, (p) => {
    const r = spawnSync('git', ['diff', '--no-index', '--no-color', '-U2', p.a, p.b], { encoding: 'utf8' });
    return r.stdout.split('\n').slice(4).join('\n').trimEnd();
  });

/** Trộn 3 bản — số xung đột = exit code của git merge-file (âm → lỗi, shell thấy > 127) */
const merge3 = (cur: string, base: string, text: string) =>
  withTemp({ cur, base, text }, (p) => {
    const r = spawnSync('git', ['merge-file', '-p', '-L', 'file hiện tại', '-L', 'bản gốc lúc sửa', '-L', 'đề xuất', p.cur, p.base, p.text], { encoding: 'utf8' });
    if (r.error || r.status === null || r.status > 127) throw new Error(`git merge-file lỗi: ${r.error?.message ?? r.stderr}`);
    return { text: r.stdout, conflicts: r.status };
  });

if (cmd === 'done') {
  if (!ids.length) {
    console.error('Thiếu id — node scripts/qc.ts done <id…>');
    process.exit(1);
  }
  const n = await markDone(ids);
  console.log(`Đã đánh dấu xử lý ${n}/${ids.length} ghi chú — trình duyệt xoá khỏi danh sách Annotate khi quay lại tab`);
  process.exit(0);
}

if (cmd === 'apply') {
  if (!ids.length) {
    console.error('Thiếu id — node scripts/qc.ts apply <id…> (id đề xuất tài liệu, dòng "id theo mục: T1=…")');
    process.exit(1);
  }
  const docs = pendingDocs(await readInbox()) as DocProposal[];
  const { getLibraryDoc, saveLibraryDoc } = await store();
  for (const id of ids) {
    const p = docs.find((d) => d.id === id);
    if (!p) {
      console.error(`${id}: không có trong hộp thư (đã xử lý, bị rút lại, hoặc không phải id đề xuất tài liệu)`);
      process.exit(1);
    }
    const cur = await getLibraryDoc(p.doc);
    if (!cur || cur.body === null) {
      console.error(`${id}: tài liệu "${p.doc}" không còn trong context/library.md hoặc chưa có file`);
      process.exit(1);
    }
    const { text, conflicts } = merge3(cur.body, p.base, p.text);
    await saveLibraryDoc(p.doc, text);
    const ai = newAiRequests(p.base, p.text);
    console.log(`${id} → ${cur.href}: ${conflicts ? `${conflicts} chỗ xung đột — đã ghi dấu <<<<<<< ======= >>>>>>> vào file` : 'đã áp, không xung đột'}`);
    if (ai.length) console.log(`  ${ai.length} dòng <!-- AI: … --> phải viết: ${ai.map((r) => `"${r || '(trống)'}"`).join(' · ')}`);
    if (conflicts) {
      console.log('  Dừng ở đây — gỡ xung đột (không rõ thì hỏi user) rồi mới apply tiếp / commit.');
      process.exit(2);
    }
  }
  console.log('Tiếp theo (skill /qc › Đề xuất sửa tài liệu): viết các dòng <!-- AI: --> · thêm dòng vào bảng "Lịch sử thay đổi" (đổi lớn / đụng logic: thêm changelog: ở frontmatter + nâng phiên bản) · commit · node scripts/qc.ts done <id…>');
  process.exit(0);
}

const inbox = await readInbox();
const last = Object.values(inbox.clients).map((c) => c.at).sort().at(-1);
const at = last ? new Date(last).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : 'chưa có';
const notes = pending(inbox);
const docs = pendingDocs(inbox) as DocProposal[];
const noteCount = Object.values(notes).reduce((s, l) => s + l.length, 0);
if (!noteCount && !docs.length) {
  console.log(`Hộp thư QC trống · đồng bộ cuối: ${at} · ${inboxFile()}`);
  // Port đọc từ script dev — scripts/ là khung, chép nguyên sang mọi repo dự án (mỗi repo 1 port)
  const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as { scripts?: Record<string, string> };
  // 2026-12-09: repo gộp nhiều server có `dev` chạy script riêng (không có -p) → đọc thêm `dev:next`
  const port = /-p\s+(\d+)/.exec(`${pkg.scripts?.dev ?? ''} ${pkg.scripts?.['dev:next'] ?? ''}`)?.[1] ?? '(port trong CLAUDE.md)';
  console.log(`Đã ghi chú mà trống → dev ${port} phải chạy bản có /api/qc-inbox và trang ghi chú đang mở ở localhost (không phải bản deploy / extension Chrome).`);
  process.exit(0);
}

if (noteCount) {
  type AN = { toMarkdown(origin: string, notes: QcNote[]): string; groupByPath(notes: QcNote[]): Map<string, QcNote[]> };
  const ctx = vm.createContext({ window: {} as { AN?: AN } });
  vm.runInContext(await readFile(path.join(ROOT, 'public/ui-annotate/shared.js'), 'utf8'), ctx);
  const an = (ctx.window as { AN?: AN }).AN;
  if (!an) throw new Error('qc.ts: public/ui-annotate/shared.js không còn gắn window.AN — engine ZEN đổi, soi lại');

  for (const [origin, list] of Object.entries(notes)) {
    console.log(an.toMarkdown(origin, list));
    // toMarkdown đánh số liên tục theo thứ tự groupByPath → map số mục → id để `done`
    let i = 0;
    const map = [...an.groupByPath(list).values()].flat().map((n) => `${++i}=${n.id}`);
    console.log(`\nid theo mục: ${map.join(' · ')}\n`);
  }
}

if (docs.length) {
  const { getLibraryDoc } = await store();
  console.log(`# Đề xuất sửa tài liệu — ${docs.length} đề xuất\n`);
  console.log('> Lưu từ chế độ Markdown của drawer tài liệu — CHƯA ghi vào file. `node scripts/qc.ts apply <id>` trộn 3 bản vào file;');
  console.log('> dòng `<!-- AI: … -->` = user nhờ AI viết đoạn đó. Diff dưới đây: bản gốc lúc user mở để sửa → bản user lưu.');
  const byDoc = new Map<string, DocProposal[]>();
  for (const p of docs) byDoc.set(p.doc, [...(byDoc.get(p.doc) ?? []), p]);
  const map: string[] = [];
  for (const [docId, list] of byDoc) {
    const cur = await getLibraryDoc(docId).catch(() => null);
    console.log(`\n## ${list[0].title} · \`${list[0].href}\``);
    for (const p of list) {
      map.push(`T${map.length + 1}=${p.id}`);
      const st = lineStats(p.base, p.text);
      const ai = newAiRequests(p.base, p.text);
      const drift = !cur || cur.body === null ? 'KHÔNG còn file' : cur.body === p.base.trim() ? 'bản gốc khớp file hiện tại' : 'file đã đổi sau lúc sửa — apply sẽ trộn 3 bản';
      console.log(`\n### T${map.length} · ${new Date(p.at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} · +${st.add} −${st.del} dòng · ${drift}`);
      if (p.reason) console.log(`- lý do: ${p.reason}`);
      if (ai.length) console.log(`- nhờ AI viết (${ai.length}): ${ai.map((r) => `"${r || '(trống)'}"`).join(' · ')}`);
      console.log(`\n\`\`\`diff\n${diffOf(p.base, p.text)}\n\`\`\``);
    }
  }
  console.log(`\nid theo mục: ${map.join(' · ')}\n`);
}

console.log(`Tổng ${noteCount} ghi chú UI · ${docs.length} đề xuất tài liệu chưa xử lý · đồng bộ cuối: ${at}`);
