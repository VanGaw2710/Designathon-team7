/**
 * Hộp thư QC (2026-11-25, skill /qc) — CHỈ chạy ở `next dev` (production 403). Logic ở src/lib/qc-inbox.ts (dùng chung với scripts/qc.ts).
 * POST { client, notes: { [origin]: note[] }, docs?: đề xuất[] } → lưu bản chụp kho UI Annotate + đề xuất sửa tài liệu (QC 2026-12-03)
 *   của trình duyệt → 200 { done: id[] cần xoá khỏi kho }
 * GET ?client=… → 200 { done } (trình duyệt quay lại tab thì hỏi để xoá ghi chú Claude đã xử lý)
 */
import { NextResponse } from 'next/server';
import { doneIn, readInbox, saveClient, type QcDoc, type QcStore } from '@/lib/qc-inbox';

export const dynamic = 'force-dynamic';
const DEV = process.env.NODE_ENV === 'development';

export async function GET(req: Request) {
  if (!DEV) return NextResponse.json({ error: 'Chỉ chạy ở next dev' }, { status: 403 });
  const client = new URL(req.url).searchParams.get('client') ?? '';
  const inbox = await readInbox();
  return NextResponse.json({ done: doneIn(inbox, inbox.clients[client]?.notes ?? {}, inbox.clients[client]?.docs ?? []) });
}

export async function POST(req: Request) {
  if (!DEV) return NextResponse.json({ error: 'Chỉ chạy ở next dev' }, { status: 403 });
  try {
    const b = (await req.json()) as { client?: unknown; notes?: unknown; docs?: unknown };
    if (typeof b.client !== 'string' || !b.client || !b.notes || typeof b.notes !== 'object') throw new Error('Cần client + notes');
    const docs = Array.isArray(b.docs) ? (b.docs as QcDoc[]) : [];
    return NextResponse.json({ done: await saveClient(b.client, b.notes as QcStore, docs) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
