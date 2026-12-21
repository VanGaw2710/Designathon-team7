/**
 * Đọc 1 tài liệu .md trong library (drawer tab Tổng quan) — chạy cả dev lẫn live.
 * GET ?id=<id trong LIBRARY_FILE> → 200 { id, title, type, href, date, demo, html | null, editable, markdown? } · 404 · 400 { error }
 * Nạp theo nhu cầu (chỉ khi mở drawer) — không render sẵn mọi tài liệu vào trang.
 * QC 2026-12-03 — chế độ Markdown của drawer:
 *   editable = next dev + file .md đã có trong vùng ghi được (root.ts isEditable — trừ source-of-truth/) → kèm `markdown` (phần thân thô). Bản deploy chỉ để review, không có nút sửa.
 *   POST { id, base, markdown } (CHỈ next dev) = nút "Lưu thẳng vào file": ghi phần thân, giữ frontmatter; file đổi khác base → 400.
 *   Đề xuất cho AI KHÔNG qua đây — drawer lưu localStorage → hộp thư /qc (src/lib/doc-proposals.ts).
 */
import { NextResponse } from 'next/server';
import { marked } from 'marked';
import { saveLibraryDoc } from '@/lib/store/mutations';
import { getLibraryDoc, type LibraryDoc } from '@/lib/store/project';
import { isEditable, LIBRARY_FILE } from '@/lib/store/root';

export const dynamic = 'force-dynamic';
const DEV = process.env.NODE_ENV === 'development';

function payload({ body, ...meta }: LibraryDoc) {
  const editable = DEV && body !== null && isEditable(meta.href);
  return { ...meta, html: body === null ? null : marked.parse(body, { async: false }), editable, ...(editable ? { markdown: body } : {}) };
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  try {
    const doc = await getLibraryDoc(id);
    if (!doc) return NextResponse.json({ error: `Không có tài liệu "${id}" trong ${LIBRARY_FILE}` }, { status: 404 });
    return NextResponse.json(payload(doc));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function POST(req: Request) {
  if (!DEV) return NextResponse.json({ error: 'Chỉ ghi được ở next dev' }, { status: 403 });
  try {
    const b = (await req.json()) as { id?: unknown; base?: unknown; markdown?: unknown };
    if (typeof b.id !== 'string' || typeof b.base !== 'string' || typeof b.markdown !== 'string') throw new Error('Cần id + base + markdown');
    const doc = await saveLibraryDoc(b.id, b.markdown, b.base);
    if (!doc) throw new Error(`Không có tài liệu "${b.id}" trong ${LIBRARY_FILE}`);
    return NextResponse.json(payload(doc));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
