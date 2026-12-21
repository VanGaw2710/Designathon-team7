/**
 * Ghi timeline.md từ UI (Tổng quan) — CHỈ chạy ở `next dev` (.claude/rules/store.md: production read-only).
 * POST { action: 'add' | 'update' | 'remove', index?, screen?, item? } → 200 { items } | 400 { error } | 403
 * Logic ghi nằm ở src/lib/store/mutations.ts — dùng chung với MCP / CLI.
 */
import { NextResponse } from 'next/server';
import { addTimelineItem, removeTimelineItem, updateTimelineItem, type TimelineInput } from '@/lib/store/mutations';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== 'development') return NextResponse.json({ error: 'Chỉ ghi được ở next dev' }, { status: 403 });
  try {
    const body = (await req.json()) as { action?: string; index?: number; screen?: string; item?: Partial<TimelineInput> };
    const item = body.item ?? {};
    if (body.action === 'add') return NextResponse.json({ items: await addTimelineItem(item as TimelineInput) });
    if (typeof body.index !== 'number' || !body.screen) throw new Error('Cần index + screen');
    if (body.action === 'update') return NextResponse.json({ items: await updateTimelineItem(body.index, body.screen, item) });
    if (body.action === 'remove') return NextResponse.json({ items: await removeTimelineItem(body.index, body.screen) });
    throw new Error(`action "${body.action}" không hợp lệ`);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
