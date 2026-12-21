'use client';

/**
 * DỰNG — màn xem gợi ý của "Tạo mới" (/writing/create/<id>): cột trái = các phần (nền domain + sub-domain), cột phải = luật · thuật ngữ · giọng AI gợi ý cho phần đang mở.
 * Mọi thứ tick sẵn (trừ luật vướng luật khác) → bỏ tick chỗ không hợp → Lưu mới ghi vào bộ luật. Chưa ưng phần nào thì góp ý để AI viết lại đúng phần đó.
 * Chỗ đã bỏ tick + tên, phạm vi đã sửa nhớ ở localStorage theo nháp; AI viết lại phần nào thì dấu tick phần đó về mặc định.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { IconCheckLine, IconPlusLine, IconRefreshCw01Line } from '@zen/foundation/icon/icons';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { TextArea, TextField } from '@zen/foundation/input/Input';
import { cn } from '@zen/lib/cn';
import type { DraftView, PartView, Saved, Suggestion } from '@/writing/create/draft';
import type { Picks } from '@/writing/create/save';
import { post } from '../api';
import { DRAFT_STATUS } from '../WritingCreate/WritingCreate';
import { WritingRuleCard } from '../WritingRuleCard/WritingRuleCard';

export type WritingDraftProps = { initial: DraftView; title: string; types: { key: string; name: string }[]; dataId?: string };

/** khoá phần nền của domain — trùng DOMAIN_PART ở src/writing/create/draft.ts (file đó đọc đĩa, client không import giá trị được) */
const DOMAIN_PART = '_domain';
type ListKey = 'rules' | 'glossary' | 'tones';
/** số thứ tự BỎ tick trong từng danh sách · round = lượt gợi ý mà dấu tick này thuộc về */
type Off = { round: number; skip: boolean; voice: boolean } & Record<ListKey, number[]>;
type Edits = { name?: string; scope?: string; keywords?: string; prefix?: string; context?: string };
type Memory = { off: Record<string, Off>; edits: Record<string, Edits> };

/** luật theo thông lệ ngành không ghi gì ở thẻ — nói 1 lần ở đầu danh sách */
const BASIS = { practice: '', page: 'Theo chữ trên trang đã đọc', copy: 'Theo câu chữ đã dán' } as const;
const PART_STATUS = { waiting: 'Chờ tới lượt', running: 'AI đang viết', failed: 'Chưa viết được' } as const;

export function WritingDraft({ initial, title, types, dataId = 'writing-draft' }: WritingDraftProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [mem, setMem] = useState<Memory>({ off: {}, edits: {} });
  const [openKey, setOpenKey] = useState('');
  const [feedback, setFeedback] = useState('');
  const [newSub, setNewSub] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [dropping, setDropping] = useState(false);
  const [approved, setApproved] = useState('');

  const memKey = `uxw-draft:${draft.id}`;
  // đọc sau khi lên màn (không đọc lúc dựng → tránh lệch bản máy chủ)
  useEffect(() => {
    try {
      const s = localStorage.getItem(memKey);
      if (s) setMem(JSON.parse(s) as Memory);
    } catch {}
  }, [memKey]);
  const remember = (fn: (m: Memory) => Memory) => {
    const next = fn(mem);
    setMem(next);
    try {
      localStorage.setItem(memKey, JSON.stringify(next));
    } catch {}
  };

  const running = draft.status === 'outline' || draft.status === 'parts';
  useEffect(() => {
    if (!running) return;
    const t = setInterval(async () => {
      const d = (await fetch(`/api/writing?draft=${draft.id}`).then((r) => r.json()).catch(() => null)) as { draft?: DraftView | null } | null;
      if (d?.draft) setDraft(d.draft);
    }, 4000);
    return () => clearInterval(t);
  }, [running, draft.id]);

  const { outline, parts, saved } = draft;
  const part = parts.find((p) => p.key === openKey) ?? parts[0];
  const typeName = Object.fromEntries(types.map((t) => [t.key, t.name]));

  /* ---------- tick ---------- */
  const offOf = (p: PartView): Off => {
    const o = mem.off[p.key];
    if (o?.round === p.round) return o;
    const conflicts = p.suggestion?.rules.flatMap((r, i) => (r.conflict ? [i] : [])) ?? [];
    return { round: p.round, skip: o?.skip ?? false, voice: false, rules: conflicts, glossary: [], tones: [] };
  };
  const setOff = (p: PartView, patch: Partial<Off>) => remember((m) => ({ ...m, off: { ...m.off, [p.key]: { ...offOf(p), ...patch } } }));
  const toggle = (p: PartView, list: ListKey, i: number) => {
    const cur = offOf(p)[list];
    setOff(p, { [list]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] });
  };
  const kept = (p: PartView, list: ListKey) => (p.suggestion?.[list] ?? []).flatMap((_, i) => (offOf(p)[list].includes(i) ? [] : [i]));
  const edits = (key: string) => mem.edits[key] ?? {};
  const setEdit = (key: string, patch: Edits) => remember((m) => ({ ...m, edits: { ...m.edits, [key]: { ...m.edits[key], ...patch } } }));
  const chosen = parts.filter((p) => p.suggestion && !offOf(p).skip);
  const total = (list: ListKey) => chosen.reduce((n, p) => n + kept(p, list).length, 0);
  const left = parts.filter((p) => p.status === 'waiting' || p.status === 'running').length;
  const failed = parts.filter((p) => p.status === 'failed');

  /* ---------- gọi máy ---------- */
  async function call<T>(what: string, body: object, then: (r: T) => void) {
    setBusy(what);
    setError('');
    try {
      then(await post<T>(body));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  }
  const redo = (p: PartView, fb: string) =>
    call<DraftView>('redo', { action: 'create_redo', id: draft.id, part: p.key, feedback: fb }, (d) => {
      setDraft(d);
      setFeedback('');
    });
  /** chạy lại mọi phần hỏng (vd AI hết lượt dùng giữa chừng) — mỗi phần 1 tiến trình nền */
  const redoFailed = async () => {
    for (const p of failed) await redo(p, '');
  };
  const addSub = () =>
    call<DraftView>('add', { action: 'create_add', id: draft.id, name: newSub }, (d) => {
      setDraft(d);
      setNewSub('');
      setOpenKey(d.parts.at(-1)?.key ?? '');
    });
  const save = () => {
    const picks: Picks = {
      domain: edits(DOMAIN_PART),
      parts: Object.fromEntries(chosen.map((p) => {
        const e = edits(p.key);
        return [p.key, {
          name: e.name, scope: e.scope, keywords: e.keywords?.split(',').map((x) => x.trim()).filter(Boolean),
          voice: !offOf(p).voice, rules: kept(p, 'rules'), glossary: kept(p, 'glossary'), tones: kept(p, 'tones'),
        }];
      })),
    };
    return call<Saved>('save', { action: 'create_save', id: draft.id, picks }, (s) => {
      setDraft({ ...draft, status: 'saved', saved: s });
      try {
        localStorage.removeItem(memKey);
      } catch {}
      document.querySelector(`[data-id="${dataId}-scroll"]`)?.scrollTo({ top: 0 });
      router.refresh();
    });
  };
  const drop = () => call('drop', { action: 'create_drop', id: draft.id }, () => router.push('/writing/create'));

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-8 pt-6 pb-24">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <Link data-id={`${dataId}-back`} href="/writing/create" className="self-start text-zen-body_sm font-zen-medium zen-object-brand-primary underline-offset-2 hover:underline">
            Tạo mới
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
              {title}
            </h2>
            <Badge dataId={`${dataId}-status`} size="sm" tone={DRAFT_STATUS[draft.status].tone}>
              {draft.status === 'parts' ? `AI đang viết · xong ${parts.length - left}/${parts.length} phần` : DRAFT_STATUS[draft.status].label}
            </Badge>
          </div>
          {draft.input.about && (
            <p data-id={`${dataId}-about`} className="text-zen-body_md whitespace-pre-line zen-object-secondary">
              {draft.input.about}
            </p>
          )}
          {outline?.note && !saved && (
            <InlineMessage dataId={`${dataId}-note`} tone="info" title="AI ghi chú">
              {outline.note}
            </InlineMessage>
          )}
          {outline?.page && !saved && (
            <p data-id={`${dataId}-page`} className="text-zen-body_sm zen-object-tertiary">
              Đã đọc trang: {outline.page.title}
            </p>
          )}
          {outline?.pageError && !saved && (
            <InlineMessage dataId={`${dataId}-page-error`} tone="warning" title="Không đọc được trang web, AI viết không có trang này">
              {outline.pageError}
            </InlineMessage>
          )}
        </header>

        {error && (
          <InlineMessage dataId={`${dataId}-error`} tone="negative">
            {error}
          </InlineMessage>
        )}

        {draft.status === 'outline' && (
          <section data-id={`${dataId}-waiting`} className="flex flex-col gap-4 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            <p className="text-zen-body_md zen-object-primary">
              AI đang dựng khung: chia sub-domain và nêu điều mỗi phần phải giải quyết. Khoảng 1 phút, rồi viết luật cho từng phần.
            </p>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} block className="h-10 w-full" />
            ))}
          </section>
        )}

        {draft.status === 'failed' && (
          <section data-id={`${dataId}-failed`} className="flex flex-col items-start gap-3">
            <InlineMessage dataId={`${dataId}-failed-msg`} tone="negative" title="AI chưa dựng được khung" className="w-full">
              {draft.error}
            </InlineMessage>
            <Button
              data-id={`${dataId}-retry`}
              level="primary"
              size="sm"
              leadingIcon={IconRefreshCw01Line}
              loading={busy === 'retry'}
              onClick={() => call('retry', { action: 'create_retry', id: draft.id }, () => setDraft({ ...draft, status: 'outline', error: '' }))}
            >
              Chạy lại
            </Button>
          </section>
        )}

        {saved && (
          <section data-id={`${dataId}-saved`} className="flex flex-col gap-4 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">
                Đã lưu {Object.values(saved.added).flat().length} luật, {saved.terms} thuật ngữ vào {saved.name}
              </h3>
              <p className="text-zen-body_md zen-object-secondary">
                Luật áp ngay khi sửa chữ và soát máy, đang ở trạng thái chưa duyệt. Duyệt luôn ở đây, hoặc mở từng phần xem lại rồi duyệt.
              </p>
            </div>
            <ul className="flex flex-col divide-y divide-(color:--zen-border-color-neutral_pale)">
              {Object.entries(saved.added).map(([scope, ids]) => (
                <li key={scope} data-id={`${dataId}-saved-${scope.replace(/\//g, '-')}`} className="flex gap-4 py-2">
                  <Link href={`/writing/rules/${scope}`} className="w-56 shrink-0 text-zen-body_md font-zen-medium zen-object-brand-primary underline-offset-2 hover:underline">
                    {scope.includes('/') ? (mem.edits[scope.split('/')[1]]?.name ?? parts.find((p) => p.key === scope.split('/')[1])?.name ?? scope) : `Nền ${saved.name}`}
                  </Link>
                  <span className="min-w-0 flex-1 font-mono text-zen-body_sm zen-object-secondary">{ids.join(', ') || 'không có luật mới'}</span>
                </li>
              ))}
            </ul>
            {saved.warnings.length > 0 && (
              <InlineMessage dataId={`${dataId}-saved-warnings`} tone="warning" title="Máy kiểm thấy chỗ nên xem lại">
                <ul className="flex list-disc flex-col gap-0.5 pl-4">
                  {saved.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </InlineMessage>
            )}
            {approved ? (
              <InlineMessage dataId={`${dataId}-approved`} tone="positive">
                {approved}
              </InlineMessage>
            ) : (
              <div className="flex items-center gap-3">
                {Object.values(saved.added).flat().length > 0 && (
                  <Button
                    data-id={`${dataId}-approve`}
                    level="primary"
                    size="sm"
                    leadingIcon={IconCheckLine}
                    loading={busy === 'approve'}
                    onClick={() =>
                      call<{ approved: string[]; date: string }>('approve', { action: 'approve', ids: Object.values(saved.added).flat() }, (r) => {
                        setApproved(`Đã duyệt ${r.approved.length} luật, ghi ÁP DỤNG ${r.date}.`);
                        router.refresh();
                      })
                    }
                  >
                    Duyệt {Object.values(saved.added).flat().length} luật vừa lưu
                  </Button>
                )}
                <Button data-id={`${dataId}-try`} level="tertiary" size="sm" onClick={() => router.push('/writing/lint')}>
                  Sửa chữ thử
                </Button>
              </div>
            )}
          </section>
        )}

        {outline && !saved && part && (
          <div className="grid grid-cols-[15rem_minmax(0,1fr)] items-start gap-6">
            <aside data-id={`${dataId}-parts`} className="sticky top-6 flex flex-col gap-3">
              <ul className="flex flex-col gap-1">
                {parts.map((p) => {
                  const off = offOf(p);
                  const active = p.key === part.key;
                  return (
                    <li
                      key={p.key}
                      data-id={`${dataId}-part-${p.key}`}
                      className={cn('flex items-start gap-2 rounded-zen-sm px-2 py-2 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard', active ? 'zen-bg-neutral_subtle' : 'hover:zen-bg-neutral_flat_hover')}
                    >
                      <Checkbox
                        dataId={`${dataId}-part-${p.key}-keep`}
                        aria-label={`Lưu phần ${p.name}`}
                        disabled={!p.suggestion}
                        checked={!!p.suggestion && !off.skip}
                        onChange={() => setOff(p, { skip: !off.skip })}
                      />
                      <button
                        type="button"
                        data-id={`${dataId}-part-${p.key}-open`}
                        aria-current={active || undefined}
                        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left"
                        onClick={() => {
                          setOpenKey(p.key);
                          setFeedback('');
                        }}
                      >
                        <span className={cn('w-full truncate text-zen-body_md zen-object-primary', active && 'font-zen-medium')}>{edits(p.key).name || p.name}</span>
                        <span className={cn('text-zen-body_sm', p.status === 'failed' ? 'zen-object-error' : 'zen-object-tertiary')}>
                          {p.status === 'done' && p.suggestion
                            ? `${kept(p, 'rules').length}/${p.suggestion.rules.length} luật · ${kept(p, 'glossary').length} từ`
                            : PART_STATUS[p.status as keyof typeof PART_STATUS]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {failed.length > 1 && (
                <Button
                  data-id={`${dataId}-retry-failed`}
                  level="secondary"
                  size="xs"
                  leadingIcon={IconRefreshCw01Line}
                  className="self-start"
                  loading={busy === 'redo'}
                  disabled={!!busy && busy !== 'redo'}
                  onClick={redoFailed}
                >
                  Chạy lại {failed.length} phần chưa viết được
                </Button>
              )}
              {draft.input.kind !== 'rules' && (
                <div data-id={`${dataId}-add`} className="flex flex-col gap-2 border-t zen-border-neutral_pale pt-3">
                  <TextField dataId={`${dataId}-add-name`} size="sm" value={newSub} placeholder="Tên sub-domain khác" aria-label="Tên sub-domain khác" onChange={(e) => setNewSub(e.target.value)} />
                  <Button
                    data-id={`${dataId}-add-btn`}
                    level="tertiary"
                    size="xs"
                    leadingIcon={IconPlusLine}
                    className="self-start"
                    loading={busy === 'add'}
                    disabled={!newSub.trim() || !!busy || draft.status === 'outline'}
                    onClick={addSub}
                  >
                    Thêm, AI viết luôn
                  </Button>
                </div>
              )}
            </aside>

            <PartPanel
              key={part.key}
              part={part}
              off={offOf(part)}
              typeName={typeName}
              domain={part.key === DOMAIN_PART && outline.domain.isNew ? outline.domain : null}
              edits={edits(part.key)}
              onEdit={(patch) => setEdit(part.key, patch)}
              onToggle={(list, i) => toggle(part, list, i)}
              onSetList={(list, idx) => setOff(part, { [list]: idx })}
              onVoice={() => setOff(part, { voice: !offOf(part).voice })}
              feedback={feedback}
              onFeedback={setFeedback}
              onRedo={(fb) => redo(part, fb)}
              busy={busy}
              dataId={`${dataId}-panel`}
            />
          </div>
        )}
      </div>

      {!saved && (
        <div data-id={`${dataId}-bar`} className="sticky bottom-4 mx-auto flex w-fit items-center gap-4 rounded-zen-xl zen-bg-layer-2 px-4 py-2 shadow-zen-bottom_02 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
          {dropping ? (
            <>
              <span className="text-zen-body_md zen-object-primary">Xoá nháp này? Gợi ý của AI sẽ mất.</span>
              <Button data-id={`${dataId}-drop-no`} level="tertiary" size="sm" onClick={() => setDropping(false)}>
                Giữ lại
              </Button>
              <Button data-id={`${dataId}-drop-yes`} level="danger" size="sm" loading={busy === 'drop'} onClick={drop}>
                Xoá nháp
              </Button>
            </>
          ) : (
            <>
              <span data-id={`${dataId}-bar-summary`} className="text-zen-body_md zen-object-primary">
                {left ? `Còn ${left} phần AI đang viết` : `${chosen.length} phần · ${total('rules')} luật · ${total('glossary')} thuật ngữ · ${total('tones')} giọng`}
              </span>
              <Button data-id={`${dataId}-drop`} level="tertiary" size="sm" onClick={() => setDropping(true)}>
                Xoá nháp
              </Button>
              {outline && (
                <Button
                  data-id={`${dataId}-save`}
                  level="primary"
                  size="sm"
                  leadingIcon={IconCheckLine}
                  loading={busy === 'save'}
                  disabled={left > 0 || (!chosen.length && !outline.domain.isNew) || (!!busy && busy !== 'save')}
                  onClick={save}
                >
                  Lưu vào bộ luật
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </main>
  );
}

/* ---------- 1 phần ---------- */
type PartPanelProps = {
  part: PartView; off: Off; typeName: Record<string, string>;
  /** domain mới: cho sửa tên, đầu mã, phạm vi, bối cảnh */
  domain: { name: string; prefix: string; scope: string; context: string } | null;
  edits: Edits; onEdit: (patch: Edits) => void;
  onToggle: (list: ListKey, i: number) => void; onSetList: (list: ListKey, off: number[]) => void; onVoice: () => void;
  feedback: string; onFeedback: (v: string) => void; onRedo: (feedback: string) => void;
  busy: string; dataId: string;
};

function PartPanel({ part: p, off, typeName, domain, edits, onEdit, onToggle, onSetList, onVoice, feedback, onFeedback, onRedo, busy, dataId }: PartPanelProps) {
  const s = p.suggestion;
  const writing = p.status === 'running' || p.status === 'waiting';
  return (
    <div data-id={dataId} className="flex min-w-0 flex-col gap-6">
      {domain ? (
        <section data-id={`${dataId}-domain`} className="flex flex-col gap-4 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
          <div className="grid grid-cols-[minmax(0,1fr)_12rem] gap-4">
            <TextField dataId={`${dataId}-name`} size="sm" label="Tên domain" value={edits.name ?? domain.name} onChange={(e) => onEdit({ name: e.target.value })} />
            <TextField
              dataId={`${dataId}-prefix`}
              size="sm"
              label="Đầu mã luật"
              value={edits.prefix ?? domain.prefix}
              helpText={`Mã sẽ là ${edits.prefix || domain.prefix}-R01`}
              onChange={(e) => onEdit({ prefix: e.target.value.toUpperCase() })}
            />
          </div>
          <TextArea dataId={`${dataId}-scope`} size="sm" label="Phạm vi" rows={2} value={edits.scope ?? domain.scope} onChange={(e) => onEdit({ scope: e.target.value })} />
          <TextArea dataId={`${dataId}-context`} size="sm" label="Bối cảnh" rows={5} value={edits.context ?? domain.context} onChange={(e) => onEdit({ context: e.target.value })} />
        </section>
      ) : p.isNew ? (
        <section data-id={`${dataId}-sub`} className="flex flex-col gap-4 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
          <TextField dataId={`${dataId}-name`} size="sm" label="Tên sub-domain" value={edits.name ?? p.name} onChange={(e) => onEdit({ name: e.target.value })} />
          <TextArea dataId={`${dataId}-scope`} size="sm" label="Phạm vi" rows={2} value={edits.scope ?? (p.scope || s?.scope || '')} onChange={(e) => onEdit({ scope: e.target.value })} />
          <TextField
            dataId={`${dataId}-keywords`}
            size="sm"
            label="Từ khoá"
            value={edits.keywords ?? (p.keywords.length ? p.keywords : (s?.keywords ?? [])).join(', ')}
            helpText="Máy gặp các từ này trong câu chữ thì tự hiểu câu đó thuộc sub-domain này."
            onChange={(e) => onEdit({ keywords: e.target.value })}
          />
        </section>
      ) : (
        <div className="flex flex-col gap-0.5">
          <h3 data-id={`${dataId}-title`} className="text-zen-heading_3 font-zen-bold zen-object-primary">
            {p.name}
          </h3>
          <p className="text-zen-body_md zen-object-secondary">{p.scope}</p>
        </div>
      )}

      {writing && (
        <InlineMessage dataId={`${dataId}-writing`} tone="info">
          {p.status === 'waiting' ? 'Đang chờ tới lượt, AI viết 4 phần một lúc.' : s ? 'AI đang viết lại theo góp ý, khoảng 1–2 phút. Bên dưới là bản cũ.' : 'AI đang viết luật cho phần này, khoảng 1–2 phút.'}
        </InlineMessage>
      )}
      {writing && !s && [0, 1, 2].map((i) => <Skeleton key={i} block className="h-36 w-full" />)}
      {p.status === 'failed' && (
        <div className="flex flex-col items-start gap-3">
          <InlineMessage dataId={`${dataId}-failed`} tone="negative" title="AI chưa viết được phần này" className="w-full">
            {p.error}
          </InlineMessage>
          <Button data-id={`${dataId}-retry`} level="secondary" size="sm" leadingIcon={IconRefreshCw01Line} loading={busy === 'redo'} onClick={() => onRedo('')}>
            Chạy lại phần này
          </Button>
        </div>
      )}

      {s && (
        <>
          {s.open.length > 0 && (
            <InlineMessage dataId={`${dataId}-open`} tone="warning" title="AI chưa chắc, cần xác nhận">
              <ul className="flex list-disc flex-col gap-0.5 pl-4">
                {s.open.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </InlineMessage>
          )}
          <Picker s={s} off={off} typeName={typeName} busy={writing} onToggle={onToggle} onSetList={onSetList} onVoice={onVoice} dataId={dataId} />
          {!writing && (
            <section data-id={`${dataId}-feedback`} className="flex flex-col gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
              <div className="flex flex-col gap-0.5">
                <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Góp ý để AI viết lại phần này</h3>
                <p className="text-zen-body_sm zen-object-tertiary">Trả lời mấy điều AI chưa chắc ở trên, hoặc nói chỗ chưa hợp. Phần khác giữ nguyên.</p>
              </div>
              <TextArea
                dataId={`${dataId}-feedback-text`}
                size="sm"
                rows={3}
                value={feedback}
                placeholder="Vd: Bỏ luật về trả góp. Mã đã nhận vẫn dùng được tới hết hạn. Thêm luật cho nút Nhận mã."
                onChange={(e) => onFeedback(e.target.value)}
              />
              <Button
                data-id={`${dataId}-redo`}
                level="secondary"
                size="sm"
                leadingIcon={IconRefreshCw01Line}
                className="self-start"
                loading={busy === 'redo'}
                disabled={!feedback.trim() || (!!busy && busy !== 'redo')}
                onClick={() => onRedo(feedback)}
              >
                Viết lại theo góp ý
              </Button>
            </section>
          )}
        </>
      )}
    </div>
  );
}

/** Danh sách tick: luật · thuật ngữ · giọng */
function Picker({ s, off, typeName, busy, onToggle, onSetList, onVoice, dataId }: {
  s: Suggestion; off: Off; typeName: Record<string, string>; busy: boolean; dataId: string;
  onToggle: PartPanelProps['onToggle']; onSetList: PartPanelProps['onSetList']; onVoice: () => void;
}) {
  const head = (list: ListKey, label: string, n: number) => {
    const on = n - off[list].length;
    return (
      <header className="flex items-center gap-3">
        <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">{label}</h3>
        <span className="min-w-0 flex-1 font-mono text-zen-body_sm zen-object-tertiary">
          chọn {on}/{n}
        </span>
        <Button data-id={`${dataId}-${list}-all`} level="flat" size="xs" onClick={() => onSetList(list, on === n ? Array.from({ length: n }, (_, i) => i) : [])}>
          {on === n ? 'Bỏ hết' : 'Chọn hết'}
        </Button>
      </header>
    );
  };
  const table = (list: 'glossary' | 'tones', cols: string[], rows: string[][]) => (
    <div data-id={`${dataId}-${list}-table`} className="overflow-hidden rounded-zen-xl zen-bg-layer-2 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b zen-border-neutral_pale zen-bg-neutral_pale">
            <th className="w-10 py-2 pl-4" aria-label="Chọn" />
            {cols.map((c) => (
              <th key={c} className="px-4 py-2 text-zen-body_sm font-zen-medium zen-object-tertiary">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} data-id={`${dataId}-${list}-${i}`} className="border-b zen-border-neutral_pale last:border-b-0">
              <td className="py-2 pl-4 align-top">
                <Checkbox dataId={`${dataId}-${list}-${i}-pick`} aria-label={`Chọn ${r[0]}`} checked={!off[list].includes(i)} onChange={() => onToggle(list, i)} />
              </td>
              {r.map((c, j) => (
                <td key={j} className={cn('px-4 py-2 align-top text-zen-body_md', j === 0 ? 'font-zen-medium zen-object-primary' : 'zen-object-secondary')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className={cn('flex flex-col gap-6 transition-opacity duration-(--transition-duration-zen-fast)', busy && 'pointer-events-none opacity-50')} aria-busy={busy}>
      {s.voice.length > 0 && (
        <section data-id={`${dataId}-voice`} className="flex flex-col gap-2">
          <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Giọng nền</h3>
          <div className="flex items-start gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            <Checkbox dataId={`${dataId}-voice-pick`} aria-label="Chọn giọng nền" checked={!off.voice} onChange={onVoice} />
            <div className="flex min-w-0 flex-1 flex-col gap-1 text-zen-body_md zen-object-primary">
              {s.voice.map((v, i) => (
                <p key={i}>{v}</p>
              ))}
            </div>
          </div>
        </section>
      )}
      {s.rules.length > 0 && (
        <section data-id={`${dataId}-rules`} className="flex flex-col gap-3">
          {head('rules', 'Luật', s.rules.length)}
          {s.rules.some((r) => r.basis === 'practice') && (
            <p data-id={`${dataId}-rules-basis`} className="text-zen-body_sm zen-object-tertiary">
              Luật không ghi căn cứ là theo thông lệ ngành, chưa có nguồn kiểm được. Cần nguồn thì chạy Research ở trang domain sau khi lưu.
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {s.rules.map((r, i) => (
              <WritingRuleCard
                key={i}
                rule={{ ...r, checks: [] }}
                typeName={typeName}
                dataId={`${dataId}-rule-${i}`}
                pick={{ checked: !off.rules.includes(i), onChange: () => onToggle('rules', i), label: `Chọn luật ${r.title}`, on: true }}
                badges={
                  r.conflict && (
                    <Badge dataId={`${dataId}-rule-${i}-conflict`} tone="orange" size="xs">
                      Vướng luật khác, chưa chọn sẵn
                    </Badge>
                  )
                }
                footer={
                  <div className="flex flex-col gap-0.5 text-zen-body_sm zen-object-tertiary">
                    <p>
                      {[r.checks.length ? 'Máy tự soát được' : 'Máy không tự soát được, AI áp khi viết lại', BASIS[r.basis], r.replaces?.length ? `thay cho luật ${r.replaces.join(', ')}` : '']
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {r.notes.map((n, k) => (
                      <p key={k} className={cn(r.conflict && 'zen-object-primary')}>
                        {n}
                      </p>
                    ))}
                  </div>
                }
              />
            ))}
          </ul>
        </section>
      )}
      {s.glossary.length > 0 && (
        <section data-id={`${dataId}-glossary`} className="flex flex-col gap-3">
          {head('glossary', 'Thuật ngữ', s.glossary.length)}
          {table('glossary', ['Dùng', 'Tránh', 'Ghi chú'], s.glossary.map((g) => [g.use, g.avoid.join(', '), g.note]))}
        </section>
      )}
      {s.tones.length > 0 && (
        <section data-id={`${dataId}-tones`} className="flex flex-col gap-3">
          {head('tones', 'Giọng theo tình huống', s.tones.length)}
          {table('tones', ['Tình huống', 'Giọng', 'Ví dụ'], s.tones.map((t) => [t.situation, t.voice, t.example]))}
        </section>
      )}
      {s.dropped.length > 0 && (
        <InlineMessage dataId={`${dataId}-dropped`} tone="info" title={`Máy đã bỏ ${s.dropped.length} mục sai khuôn hoặc trùng`}>
          <ul className="flex list-disc flex-col gap-0.5 pl-4">
            {s.dropped.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </InlineMessage>
      )}
    </div>
  );
}
