/**
 * Ghi ghi chú mode Note (FLOWS_DIR/{flow}/notes/{state}.json — root.ts) — CHỈ chạy ở `next dev` (production read-only).
 * POST { flow, state, action: 'add' | 'update' | 'remove', id?, note? } → 200 { notes } | 400 { error } | 403
 * Logic ghi ở src/lib/store/mutations.ts — dùng chung với MCP / CLI (ws_note).
 */
import { NextResponse } from 'next/server';
import { removeNote, saveNote, type NoteInput } from '@/lib/store/mutations';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== 'development') return NextResponse.json({ error: 'Chỉ ghi được ở next dev' }, { status: 403 });
  try {
    const b = (await req.json()) as { flow?: string; state?: string; action?: string; id?: string; note?: Partial<NoteInput> };
    if (!b.flow || !b.state) throw new Error('Cần flow + state');
    if (b.action === 'add') return NextResponse.json({ notes: await saveNote(b.flow, b.state, b.note ?? {}) });
    if (!b.id) throw new Error('update / remove cần id');
    if (b.action === 'update') return NextResponse.json({ notes: await saveNote(b.flow, b.state, b.note ?? {}, b.id) });
    if (b.action === 'remove') return NextResponse.json({ notes: await removeNote(b.flow, b.state, b.id) });
    throw new Error(`action "${b.action}" không hợp lệ`);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
