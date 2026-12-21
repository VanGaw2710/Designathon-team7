'use client';

/**
 * Hộp thoại thêm / sửa 1 mục timeline (Phase 5 — ghi file từ UI, chỉ hiện ở next dev).
 * Chỉ giữ form + gọi onSubmit / onDelete — việc ghi (POST /api/timeline) do OverviewTimeline lo.
 * Xoá cần bấm 2 lần (lần 1 đổi nhãn thành xác nhận) — không có hộp thoại lồng hộp thoại.
 */
import { useEffect, useId, useState } from 'react';
import { Chip } from '@zen/foundation/chip/Chip';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { TextField } from '@zen/foundation/input/Input';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { Modal, type ModalAction } from '@zen/foundation/modal/Modal';

export type TimelineDraft = { month: string; screen: string; status: string; link: string; docs: string[] };

export type TimelineItemDialogProps = {
  open: boolean;
  /** null = thêm mới */
  initial: TimelineDraft | null;
  statusOptions: { value: string; label: string }[];
  docOptions: { id: string; title: string }[];
  onClose: () => void;
  onSubmit: (draft: TimelineDraft) => Promise<void>;
  onDelete?: () => Promise<void>;
  dataId?: string;
};

const thisMonth = () => new Date().toISOString().slice(0, 7);
const blank = (): TimelineDraft => ({ month: thisMonth(), screen: '', status: 'todo', link: '', docs: [] });

export function TimelineItemDialog({ open, initial, statusOptions, docOptions, onClose, onSubmit, onDelete, dataId = 'timeline-dialog' }: TimelineItemDialogProps) {
  const [draft, setDraft] = useState<TimelineDraft>(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const screenId = useId();

  useEffect(() => {
    if (!open) return;
    setDraft(initial ?? blank());
    setError('');
    setBusy(false);
    setConfirmDelete(false);
    // showModal() dời focus sau autoFocus của React → focus ô tên màn ở frame kế tiếp
    const raf = requestAnimationFrame(() => document.getElementById(screenId)?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open, initial, screenId]);

  const set = <K extends keyof TimelineDraft>(k: K, v: TimelineDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const toggleDoc = (id: string) => set('docs', draft.docs.includes(id) ? draft.docs.filter((x) => x !== id) : [...draft.docs, id]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const save = () => {
    if (!draft.screen.trim()) return setError('Nhập tên màn');
    void run(() => onSubmit(draft));
  };

  const actions: ModalAction[] = [
    { label: initial ? 'Lưu' : 'Thêm', onClick: save, loading: busy },
    { label: 'Huỷ', onClick: onClose },
  ];
  if (initial && onDelete)
    actions.push({
      label: confirmDelete ? 'Bấm lần nữa để xoá' : 'Xoá mục',
      level: 'danger',
      onClick: () => (confirmDelete ? void run(onDelete) : setConfirmDelete(true)),
    });

  return (
    <Modal
      dataId={dataId}
      open={open}
      onClose={onClose}
      title={initial ? 'Sửa mục timeline' : 'Thêm mục timeline'}
      description="Ghi thẳng vào modules/product/timeline.md"
      actions={actions}
    >
      <form
        data-id={`${dataId}-form`}
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <TextField dataId={`${dataId}-screen`} id={screenId} label="Tên màn" required value={draft.screen} onChange={(e) => set('screen', e.target.value)} placeholder="Vd: Thanh toán thành công" />
        <TextField dataId={`${dataId}-month`} label="Tháng" type="month" value={draft.month} onChange={(e) => set('month', e.target.value)} />
        <div data-id={`${dataId}-status`} className="flex flex-col gap-2">
          <span className="text-zen-body_sm font-zen-medium zen-object-primary">Trạng thái</span>
          <Segmented dataId={`${dataId}-status-segmented`} size="sm" block options={statusOptions} value={draft.status} onChange={(v) => set('status', v)} />
        </div>
        <TextField
          dataId={`${dataId}-link`}
          label="Link xem màn"
          helpText="/flow/{flow}/{state}, /proto/… hoặc URL — hiện khi trạng thái là Xong"
          value={draft.link}
          onChange={(e) => set('link', e.target.value)}
          placeholder="/flow/thanh-toan/thanh-cong"
        />
        {docOptions.length > 0 && (
          <div data-id={`${dataId}-docs`} className="flex flex-col gap-2">
            <span className="text-zen-body_sm font-zen-medium zen-object-primary">Tài liệu liên quan</span>
            <div role="group" aria-label="Tài liệu liên quan" className="flex flex-wrap gap-2">
              {docOptions.map((d) => (
                <Chip key={d.id} type="button" dataId={`${dataId}-doc-${d.id}`} size="sm" selected={draft.docs.includes(d.id)} aria-pressed={draft.docs.includes(d.id)} onClick={() => toggleDoc(d.id)}>
                  {d.title}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {error && (
          <InlineMessage dataId={`${dataId}-error`} theme="negative">
            {error}
          </InlineMessage>
        )}
        {/* Enter trong ô nhập = Lưu */}
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Modal>
  );
}
