'use client';

/**
 * DỰNG — panel Ghi chú của mode Note (NOTE RULE — Q1 chốt 2026-11-22; wireframe Frame 2: panel 360px).
 * Thẻ: badge số đỏ (khớp dot trên prototype) · tiêu đề · giờ cập nhật · 4 mục Rule (UI Annotate v2.9):
 * Bối cảnh hiển thị · Lý do xuất hiện · Lý do chọn layout · Case / trạng thái.
 * 2026-11-22: bỏ chip nguồn trên thẻ + mục Nguồn trong form (refs cũ trong file giữ nguyên) · bấm cả thẻ = tới element trên prototype ·
 *   form có nút X đóng ngay tiêu đề.
 * editable (chỉ next dev): click element trên prototype → form soạn ở đầu panel → onSave; sửa / xoá (bấm 2 lần) từng thẻ.
 * Panel chỉ giữ form — việc ghi file (POST /api/notes) do FlowViewer lo.
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { TextArea, TextField } from '@zen/foundation/input/Input';
import { EmptyState } from '@zen/recipes/ui/empty-state/EmptyState';
import { IconAlertTriangleLine, IconAnnotationLine, IconCursorClickLine, IconEdit02Line, IconTrashLine, IconXSmallLine } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import type { Note } from '@/lib/store/notes';

export type NoteDoc = { id: string; title: string; href: string };
/** Element đang gắn ghi chú (vừa click trên prototype) */
export type NoteTarget = { sel: string; tag: string; text: string };
export type NoteFields = { title: string; ctx: string; why: string; layout: string; states: string[]; refs: string[] };
/** id = null → thêm mới */
export type NoteDraft = { id: string | null; target: NoteTarget | null };

const RULE_FIELDS = [
  { id: 'ctx', label: 'Bối cảnh hiển thị', hint: 'Màn / vị trí / khi nào khối này xuất hiện' },
  { id: 'why', label: 'Lý do xuất hiện', hint: 'Vì sao cần khối này — mục tiêu, số liệu, research' },
  { id: 'layout', label: 'Lý do chọn layout', hint: 'Vì sao bố cục / thứ tự / kích thước như vậy' },
] as const;

const pad = (n: string) => n.padStart(2, '0');
/** 2026-11-22T10:05 → 10:05 - 22/11 */
function stampLabel(n: Note) {
  const s = n.updated || n.created;
  const m = s.match(/^\d{4}-(\d{2})-(\d{2})T(\d{1,2}):(\d{2})/);
  if (!m) return '';
  return `${n.updated && n.updated !== n.created ? 'Cập nhật' : 'Tạo'} ${pad(m[3])}:${m[4]} - ${m[2]}/${m[1]}`;
}

const blank = (): NoteFields => ({ title: '', ctx: '', why: '', layout: '', states: [], refs: [] });

export type NotePanelProps = {
  notes: Note[];
  /** id ghi chú không tìm thấy element ở breakpoint hiện tại */
  missing: string[];
  breakpoint: number;
  activeId: string | null;
  editable: boolean;
  /** library.md — hiện chưa dùng (2026-11-22 bỏ chip nguồn), giữ để FlowViewer truyền sẵn */
  docs: NoteDoc[];
  draft: NoteDraft | null;
  onEdit: (note: Note) => void;
  onCancel: () => void;
  onSave: (fields: NoteFields) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onHover: (id: string | null) => void;
  onReveal: (id: string) => void;
  dataId?: string;
};

export function NotePanel({
  notes, missing, breakpoint, activeId, editable, draft,
  onEdit, onCancel, onSave, onDelete, onHover, onReveal, dataId = 'flow-note',
}: NotePanelProps) {
  const [fields, setFields] = useState<NoteFields>(blank);
  const [statesText, setStatesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = `${dataId}-title-input`;
  const draftKey = draft ? draft.id ?? 'new' : null;

  /* Mở form (thêm / sửa khác) → điền lại. Đổi element trong lúc soạn KHÔNG xoá chữ đã gõ */
  useEffect(() => {
    if (!draftKey) return;
    const n = draft?.id ? notes.find((x) => x.id === draft.id) : null;
    setFields(n ? { title: n.title, ctx: n.ctx, why: n.why, layout: n.layout, states: n.states, refs: n.refs } : blank());
    setStatesText(n ? n.states.join('\n') : '');
    setError('');
    setBusy(false);
    requestAnimationFrame(() => document.getElementById(titleId)?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ điền lại khi đổi ghi chú đang soạn
  }, [draftKey]);

  /* Bấm dot trên prototype → cuộn tới thẻ */
  useEffect(() => {
    if (!activeId) return;
    listRef.current?.querySelector(`[data-note="${activeId}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  useEffect(() => {
    if (!confirmDel) return;
    const t = setTimeout(() => setConfirmDel(null), 3000);
    return () => clearTimeout(t);
  }, [confirmDel]);

  const set = <K extends keyof NoteFields>(k: K, v: NoteFields[K]) => setFields((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!fields.title.trim()) return setError('Nhập tiêu đề rule');
    if (!draft?.target && !draft?.id) return setError('Click 1 element trên prototype để gắn ghi chú');
    setBusy(true);
    setError('');
    try {
      await onSave({ ...fields, states: statesText.split('\n').map((s) => s.trim()).filter(Boolean) });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const del = async (id: string) => {
    if (confirmDel !== id) return setConfirmDel(id);
    try {
      await onDelete(id);
    } catch (e) {
      setError((e as Error).message);
    }
    setConfirmDel(null);
  };

  const editing = draft?.id ? notes.find((n) => n.id === draft.id) : null;
  const target = draft?.target ?? (editing ? { sel: editing.sel, tag: editing.tag, text: editing.text } : null);

  return (
    <aside data-id={dataId} aria-label="Ghi chú" className="ws-float relative z-10 flex w-90 shrink-0 flex-col overflow-hidden">
      <header data-id={`${dataId}-header`} className="flex items-center gap-2 border-b px-4 py-3">
        <Icon glyph={IconAnnotationLine} size={20} className="zen-object-secondary" />
        <h2 className="flex-1 text-zen-body_lg font-zen-bold zen-object-primary">Ghi chú</h2>
        <span data-id={`${dataId}-count`} className="text-zen-body_sm tabular-nums zen-object-secondary">
          {notes.length} rule
        </span>
      </header>

      {/* Form soạn — chỉ next dev */}
      {editable && draft && (
        <form
          data-id={`${dataId}-form`}
          className="flex max-h-[70%] shrink-0 flex-col gap-3 overflow-y-auto border-b zen-bg-neutral_subtle px-4 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCancel();
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void save();
          }}
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <p data-id={`${dataId}-form-heading`} className="flex-1 text-zen-body_sm font-zen-bold zen-object-error">
                {draft.id ? `Sửa rule ${notes.findIndex((n) => n.id === draft.id) + 1}` : 'Rule mới'}
              </p>
              <IconButton dataId={`${dataId}-form-close`} icon={IconXSmallLine} label="Đóng" size="xs" level="flat" onClick={onCancel} />
            </div>
            <p data-id={`${dataId}-form-target`} className="truncate text-zen-body_sm zen-object-secondary">
              {target ? (
                <>
                  <code className="font-mono zen-object-primary">&lt;{target.tag}&gt;</code> {target.text && `“${target.text}”`}
                </>
              ) : (
                'Click 1 element trên prototype để gắn'
              )}
            </p>
            {target && <p className="text-zen-body_sm zen-object-tertiary">Click element khác trên prototype để đổi chỗ gắn</p>}
          </div>
          <TextField dataId={`${dataId}-form-title`} id={titleId} size="sm" label="Tiêu đề rule" required value={fields.title} onChange={(e) => set('title', e.target.value)} placeholder="Vd: COD luôn đứng đầu danh sách" />
          {RULE_FIELDS.map((f) => (
            <TextArea key={f.id} dataId={`${dataId}-form-${f.id}`} size="sm" rows={2} label={f.label} placeholder={f.hint} value={fields[f.id]} onChange={(e) => set(f.id, e.target.value)} />
          ))}
          <TextArea dataId={`${dataId}-form-states`} size="sm" rows={3} label="Case / trạng thái" helpText="Mỗi dòng 1 case" value={statesText} onChange={(e) => setStatesText(e.target.value)} />
          {error && (
            <InlineMessage dataId={`${dataId}-form-error`} theme="negative">
              {error}
            </InlineMessage>
          )}
          <div className="flex items-center gap-2">
            <Button dataId={`${dataId}-form-save`} type="submit" size="sm" loading={busy}>
              {draft.id ? 'Lưu' : 'Thêm rule'}
            </Button>
            <Button dataId={`${dataId}-form-cancel`} type="button" size="sm" level="flat" onClick={onCancel}>
              Huỷ
            </Button>
            <span className="ml-auto text-zen-body_sm zen-object-tertiary">Cmd/Ctrl + Enter để lưu</span>
          </div>
        </form>
      )}

      {/* Danh sách */}
      <div ref={listRef} data-id={`${dataId}-list`} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden p-3">
        {!notes.length && !draft ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState
              dataId={`${dataId}-empty`}
              size="sm"
              icon={editable ? IconCursorClickLine : IconAnnotationLine}
              title="Chưa có ghi chú"
              description={editable ? 'Click 1 element trên prototype để ghi rule thiết kế: bối cảnh, lý do, layout, case.' : 'Màn này chưa có rule thiết kế nào.'}
            />
          </div>
        ) : (
          notes.map((n, i) => {
            const lost = missing.includes(n.id);
            const active = activeId === n.id || draft?.id === n.id;
            return (
              <article
                key={n.id}
                data-note={n.id}
                data-id={`${dataId}-card`}
                onMouseEnter={() => onHover(n.id)}
                onMouseLeave={() => onHover(null)}
                onClick={(e) => {
                  // Bấm cả thẻ = tới element đang được note (trừ nút sửa / xoá)
                  if (lost || (e.target as HTMLElement).closest('[data-card-action]')) return;
                  onReveal(n.id);
                }}
                className={cn(
                  'group flex flex-col gap-2 rounded-zen-md border p-3 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
                  !lost && 'cursor-pointer',
                  active ? 'zen-border-error zen-bg-error_subtle' : 'hover:zen-bg-neutral_flat_hover',
                )}
              >
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    data-id={`${dataId}-card-num`}
                    aria-label={`Tới element của ghi chú ${i + 1}`}
                    disabled={lost}
                    className="mt-px flex size-5 shrink-0 items-center justify-center rounded-zen-pill zen-bg-error text-zen-caption font-zen-bold tabular-nums zen-object-oncolor"
                  >
                    {i + 1}
                  </button>
                  <button type="button" data-id={`${dataId}-card-title`} disabled={lost} className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left">
                    <h3 className="text-zen-body_md font-zen-bold zen-object-primary">{n.title}</h3>
                    <span className="text-zen-body_sm zen-object-tertiary">{stampLabel(n)}</span>
                  </button>
                  {editable && (
                    <div data-card-action className="flex shrink-0 items-center opacity-0 transition-opacity duration-(--transition-duration-zen-fast) group-hover:opacity-100 group-focus-within:opacity-100">
                      <Tooltip content="Sửa" side="top" dataId={`${dataId}-card-edit-tooltip`}>
                        <IconButton dataId={`${dataId}-card-edit`} icon={IconEdit02Line} label="Sửa ghi chú" size="xs" level="flat" onClick={() => onEdit(n)} />
                      </Tooltip>
                      <Tooltip content={confirmDel === n.id ? 'Bấm lần nữa để xoá' : 'Xoá'} side="top" dataId={`${dataId}-card-delete-tooltip`}>
                        <IconButton
                          dataId={`${dataId}-card-delete`}
                          icon={IconTrashLine}
                          label={confirmDel === n.id ? 'Bấm lần nữa để xoá' : 'Xoá ghi chú'}
                          size="xs"
                          level={confirmDel === n.id ? 'danger' : 'flat'}
                          onClick={() => void del(n.id)}
                        />
                      </Tooltip>
                    </div>
                  )}
                </div>

                {lost && (
                  <p data-id={`${dataId}-card-lost`} className="flex items-center gap-1 text-zen-body_sm zen-object-warning">
                    <Icon glyph={IconAlertTriangleLine} size={16} className="shrink-0" />
                    Không thấy element ở {breakpoint}px {editable && '— sửa để gắn lại'}
                  </p>
                )}

                <dl data-id={`${dataId}-card-rule`} className="flex flex-col gap-2 pl-7">
                  {RULE_FIELDS.filter((f) => n[f.id].trim()).map((f) => (
                    <div key={f.id} className="flex flex-col gap-0.5">
                      <dt className="text-zen-body_sm font-zen-bold zen-object-error">{f.label}</dt>
                      <dd className="whitespace-pre-line text-zen-body_sm zen-object-primary">{n[f.id]}</dd>
                    </div>
                  ))}
                  {n.states.length > 0 && (
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-zen-body_sm font-zen-bold zen-object-error">Case / trạng thái</dt>
                      <dd>
                        <ul className="flex list-disc flex-col gap-0.5 pl-4 text-zen-body_sm zen-object-primary">
                          {n.states.map((s, j) => (
                            <li key={j}>{s}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                </dl>

              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
