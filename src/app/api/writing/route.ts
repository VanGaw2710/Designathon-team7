/**
 * Cổng API của tab UX Writing (module ux-writing). Chỉ nhận yêu cầu rồi gọi đúng ngăn trong src/writing/, không chứa luật xử lý.
 * `scope` = 1 bộ luật: `base` · `<domain>` · `<domain>/<sub>`
 * GET  ?draft=<id>   → { draft }   nháp "Tạo mới" (màn hình hỏi lại mỗi 4 giây khi AI đang chạy)
 * GET  ?jobs=<domain> → { jobs }   các lần research của 1 domain
 * POST chạy mọi nơi:  lint (soát máy) · rule_check (kiểm luật nháp, không ghi)
 * POST chỉ `next dev` (gọi AI trên máy hoặc GHI file):
 *   sửa chữ   fix · rule_draft · rule_add · approve
 *   tạo mới   create_start · create_retry · create_redo · create_add · create_save · create_drop
 *   research  research_start
 * Lỗi → 400 { error } · việc chỉ-dev ở production → 403.
 */
import { NextResponse } from 'next/server';
import { addPart, dropDraft, getDraft, redoPart, restartDraft, startDraft } from '@/writing/create/draft';
import { saveDraft, type Picks } from '@/writing/create/save';
import { addRule, approve, previewRule, type RuleDraft } from '@/writing/edit/rules';
import { lint, type LintItem } from '@/writing/lint/lint';
import { listResearch, startResearch } from '@/writing/research/research';
import { draftRule, type DraftInput } from '@/writing/rewrite/feedback';
import { rewrite, type FixInput } from '@/writing/rewrite/rewrite';

export const dynamic = 'force-dynamic';

type Body = {
  action?: string; domain?: string | null; subs?: string[] | null; items?: LintItem[]; brief?: string; feedback?: FixInput['feedback'] | string; sample?: DraftInput['sample'];
  scope?: string; draft?: RuleDraft; ids?: string[]; all?: boolean;
  /** tạo mới: nội dung form · mã nháp · khoá phần · tên sub-domain thêm · phần đã tick */
  input?: Parameters<typeof startDraft>[0]; id?: string; part?: string; name?: string; picks?: Picks;
};

/** Việc gọi AI hoặc ghi file */
const DEV: Record<string, (b: Body) => Promise<unknown>> = {
  fix: (b) => rewrite({ domain: b.domain, subs: b.subs, items: b.items ?? [], brief: b.brief, feedback: typeof b.feedback === 'object' ? b.feedback : undefined }),
  rule_draft: (b) => draftRule({ domain: b.domain, feedback: typeof b.feedback === 'string' ? b.feedback : '', sample: b.sample }),
  rule_add: (b) => addRule(b.scope ?? '', need(b.draft, 'draft (luật nháp)')),
  approve: (b) => approve({ ids: b.ids, scope: b.scope, all: b.all }),
  create_start: (b) => startDraft(b.input ?? {}),
  create_retry: (b) => restartDraft(b.id ?? ''),
  create_redo: (b) => redoPart(b.id ?? '', b.part ?? '', typeof b.feedback === 'string' ? b.feedback : ''),
  create_add: (b) => addPart(b.id ?? '', b.name ?? ''),
  create_save: (b) => saveDraft(b.id ?? '', need(b.picks, 'picks (phần đã chọn)')),
  create_drop: (b) => dropDraft(b.id ?? ''),
  research_start: (b) => startResearch(b.domain ?? ''),
};
function need<T>(v: T | undefined, what: string): T {
  if (v === undefined) throw new Error(`Cần ${what}`);
  return v;
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const draft = q.get('draft');
  if (draft) return NextResponse.json({ draft: await getDraft(draft) });
  const jobs = q.get('jobs');
  if (jobs) return NextResponse.json({ jobs: await listResearch(jobs) });
  return NextResponse.json({ error: 'Cần ?draft=<id> hoặc ?jobs=<domain>' }, { status: 400 });
}

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Body;
    if (b.action === 'lint') return NextResponse.json(await lint({ domain: b.domain, subs: b.subs, items: b.items ?? [] }));
    if (b.action === 'rule_check') return NextResponse.json(await previewRule(b.scope ?? '', need(b.draft, 'draft (luật nháp)')));
    const run = DEV[b.action ?? ''];
    if (!run) throw new Error(`action "${b.action}" không hợp lệ`);
    if (process.env.NODE_ENV !== 'development')
      return NextResponse.json({ error: 'Chỉ chạy ở next dev — AI và ghi file cần máy có repo + Codex / Claude Code' }, { status: 403 });
    return NextResponse.json(await run(b));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
