'use client';

/**
 * AI Kit · khối P1 — kiểm chứng và tương tác với câu trả lời (QC 2026-12-14, đề xuất Codex ~/codex-runs/2026-12-14-2240-ai-kit/result-full.md):
 * AICitations (nguồn tham chiếu) · ChatAttachments + ChatAttachButton (đính kèm tệp trong ô nhập) · ChatFeedback (hữu ích / chưa hữu ích).
 * ChatAttachments KHÔNG bọc FileUpload như đề xuất: FileUpload là khối dọc (nút + danh sách) — trong ô nhập cần chip ngang gọn. Dùng lại UploadItem + formatBytes của nó.
 */
import { useId, useRef, useState } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Link } from '@zen/foundation/link/Link';
import { Spinner } from '@zen/foundation/spinner/Spinner';
import { formatBytes, type UploadItem } from '@zen/recipes/ui/file-upload/FileUpload';
import {
  IconAlertCircleLine,
  IconChevronDownLine,
  IconFileAttachment05Line,
  IconPaperclipLine,
  IconRefreshCw01Line,
  IconThumbsDownLine,
  IconThumbsDownSolid,
  IconThumbsUpLine,
  IconThumbsUpSolid,
  IconXSmallLine,
} from '@zen/foundation/icon/icons';

/* ---------------- AICitations ---------------- */

export type AISource = { id: string; title: string; href: string };
export type AICitationsProps = {
  sources: AISource[];
  label?: string;
  /** Mở sẵn danh sách */
  defaultOpen?: boolean;
  className?: string;
  dataId?: string;
};

/** Nguồn tham chiếu dưới câu trả lời — gọn thành 1 nút "N nguồn", bấm mở danh sách link */
export function AICitations({ sources, label = 'Nguồn tham chiếu', defaultOpen = false, className, dataId = 'ai-citations' }: AICitationsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const listId = useId();
  if (!sources.length) return null;
  return (
    <div data-ds="AICitations" data-id={dataId} className={cn('flex flex-col gap-1', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        data-id={`${dataId}-toggle`}
        className="flex items-center gap-1 self-start rounded-zen-pill zen-bg-neutral_subtle px-2 py-0.5 text-zen-body_sm zen-object-secondary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_subtle_hover"
      >
        {label} · {sources.length}
        <Icon glyph={IconChevronDownLine} size={16} className={cn('transition-transform duration-(--transition-duration-zen-fast) ease-zen-standard', open && 'rotate-180')} />
      </button>
      {open && (
        <ol id={listId} data-id={`${dataId}-list`} className="flex animate-zen-fade-in flex-col gap-1 pl-1">
          {sources.map((s, i) => (
            <li key={s.id} className="flex items-baseline gap-2 text-zen-body_sm">
              <span className="w-4 shrink-0 text-right zen-object-tertiary tabular-nums">{i + 1}</span>
              <Link href={s.href} variant="standalone" size="sm" showVisited dataId={`${dataId}-${s.id}`}>
                {s.title}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------------- ChatAttachments ---------------- */

export type ChatAttachmentsProps = {
  items: UploadItem[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/** Chip tệp đính kèm trên ô nhập: đang tải (spinner + %) · xong · lỗi (lý do + thử lại) · xoá */
export function ChatAttachments({ items, onRemove, onRetry, disabled, className, dataId = 'chat-attachments' }: ChatAttachmentsProps) {
  if (!items.length) return null;
  return (
    <ul aria-label="Tệp đính kèm" data-ds="ChatAttachments" data-id={dataId} className={cn('flex flex-wrap gap-2 px-1 pt-1', className)}>
      {items.map((f) => {
        const err = f.status === 'error';
        return (
          <li
            key={f.id}
            data-id={`${dataId}-${f.id}`}
            data-state={f.status}
            className={cn('flex max-w-60 animate-zen-pop items-center gap-2 rounded-zen-lg border py-1 pr-1 pl-2', err ? 'zen-border-error_subtle zen-bg-error_subtle' : 'zen-border-neutral_pale zen-bg-neutral_pale')}
          >
            <span className={cn('shrink-0', err ? 'zen-object-error' : 'zen-object-secondary')}>
              {f.status === 'uploading' ? <Spinner size="xs" /> : <Icon glyph={err ? IconAlertCircleLine : IconFileAttachment05Line} size={16} />}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-zen-body_sm font-zen-medium zen-object-primary">{f.name}</span>
              <span className={cn('truncate text-zen-body_sm', err ? 'zen-object-error' : 'zen-object-tertiary')} role={err ? 'alert' : undefined}>
                {err ? (f.error ?? 'Tải lên không được') : f.status === 'uploading' ? `Đang tải${f.progress != null ? ` ${f.progress}%` : '…'}` : formatBytes(f.size)}
              </span>
            </span>
            {err && onRetry && <IconButton icon={IconRefreshCw01Line} label={`Thử tải lại ${f.name}`} level="flat" size="xs" disabled={disabled} onClick={() => onRetry(f.id)} dataId={`${dataId}-${f.id}-retry`} />}
            {onRemove && <IconButton icon={IconXSmallLine} label={`Bỏ ${f.name}`} level="flat" size="xs" disabled={disabled} onClick={() => onRemove(f.id)} dataId={`${dataId}-${f.id}-remove`} />}
          </li>
        );
      })}
    </ul>
  );
}

export type ChatAttachButtonProps = {
  onAdd: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  dataId?: string;
};

/** Nút kẹp giấy cho leadingActions của ChatComposer — mở hộp chọn tệp */
export function ChatAttachButton({ onAdd, accept, multiple = true, disabled, dataId = 'chat-attach' }: ChatAttachButtonProps) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <span data-ds="ChatAttachButton" data-id={dataId} className="inline-flex">
      <IconButton icon={IconPaperclipLine} label="Đính kèm tệp" level="flat" size="sm" disabled={disabled} onClick={() => ref.current?.click()} dataId={`${dataId}-btn`} />
      <input
        ref={ref}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onAdd(files);
          e.target.value = '';
        }}
        data-id={`${dataId}-input`}
      />
    </span>
  );
}

/* ---------------- ChatFeedback ---------------- */

export type ChatFeedbackValue = 'up' | 'down' | null;
export type ChatFeedbackProps = {
  value?: ChatFeedbackValue;
  /** Bấm lại nút đang chọn = bỏ đánh giá (null) */
  onChange: (v: ChatFeedbackValue) => void;
  status?: 'idle' | 'saving' | 'error';
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/** Hữu ích / Chưa hữu ích dưới câu trả lời — đặt cạnh ChatMessageActions */
export function ChatFeedback({ value = null, onChange, status = 'idle', disabled, className, dataId = 'chat-feedback' }: ChatFeedbackProps) {
  const off = disabled || status === 'saving';
  return (
    <div role="group" aria-label="Đánh giá câu trả lời" data-ds="ChatFeedback" data-id={dataId} className={cn('flex items-center gap-0.5', className)}>
      <IconButton icon={value === 'up' ? IconThumbsUpSolid : IconThumbsUpLine} label="Hữu ích" aria-pressed={value === 'up'} level={value === 'up' ? 'flat-accent' : 'flat'} size="xs" disabled={off} onClick={() => onChange(value === 'up' ? null : 'up')} dataId={`${dataId}-up`} />
      <IconButton icon={value === 'down' ? IconThumbsDownSolid : IconThumbsDownLine} label="Chưa hữu ích" aria-pressed={value === 'down'} level={value === 'down' ? 'flat-accent' : 'flat'} size="xs" disabled={off} onClick={() => onChange(value === 'down' ? null : 'down')} dataId={`${dataId}-down`} />
      <span role="status" data-id={`${dataId}-status`} className={cn('pl-1 text-zen-body_sm', status === 'error' ? 'zen-object-error' : 'zen-object-tertiary')}>
        {status === 'saving' ? 'Đang lưu…' : status === 'error' ? 'Chưa lưu được đánh giá' : value ? 'Cảm ơn bạn đã góp ý' : ''}
      </span>
    </div>
  );
}
