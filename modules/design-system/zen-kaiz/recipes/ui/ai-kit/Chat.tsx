'use client';

/**
 * AI Kit · khối chat (QC 2026-12-14 — user: AI Kit quá đơn giản; danh sách P0 do Codex đề xuất, ~/codex-runs/2026-12-14-2240-ai-kit/result-full.md).
 * 7 khối ghép thành 1 khung chat: ChatHeader · ChatThread · ChatMessageBubble · ChatMessageActions · ChatStarter · ChatRunStatus · ChatComposer.
 * Chỉ giao diện + trạng thái — gọi model, stream chữ là việc của nơi dùng.
 */
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Avatar } from '@zen/foundation/avatar/Avatar';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { Spinner } from '@zen/foundation/spinner/Spinner';
import {
  IconArrowDownLine,
  IconCheckLine,
  IconCopyLine,
  IconMessagePlusCircleLine,
  IconRefreshCw01Line,
  IconSend01Solid,
  IconStars01Solid,
  IconStopSolid,
  IconXSmallLine,
} from '@zen/foundation/icon/icons';

/** Trạng thái 1 lượt AI trả lời */
export type ChatRunState = 'idle' | 'loading' | 'streaming' | 'stopped' | 'error';

/* ---------------- ChatHeader ---------------- */

export type ChatHeaderProps = {
  title?: ReactNode;
  /** Phạm vi hỗ trợ — 1 dòng */
  subtitle?: ReactNode;
  onNewChat?: () => void;
  onClose?: () => void;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/** Đầu khung chat: biểu tượng trợ lý · tên · phạm vi · Cuộc chat mới / Đóng */
export function ChatHeader({ title = 'Trợ lý AI', subtitle, onNewChat, onClose, disabled, className, dataId = 'chat-header' }: ChatHeaderProps) {
  return (
    <div data-ds="ChatHeader" data-id={dataId} className={cn('flex items-center gap-3 border-b zen-border-neutral_pale px-4 py-3', className)}>
      <Avatar size="sm" tone="accent" dataId={`${dataId}-avatar`}>
        <Icon glyph={IconStars01Solid} size={16} />
      </Avatar>
      <div className="min-w-0 flex-1">
        <h2 data-id={`${dataId}-title`} className="truncate text-zen-subheading font-zen-bold zen-object-primary">{title}</h2>
        {subtitle && <p data-id={`${dataId}-subtitle`} className="truncate text-zen-body_sm zen-object-tertiary">{subtitle}</p>}
      </div>
      {onNewChat && <IconButton icon={IconMessagePlusCircleLine} label="Cuộc chat mới" level="flat" size="sm" disabled={disabled} onClick={onNewChat} dataId={`${dataId}-new`} />}
      {onClose && <IconButton icon={IconXSmallLine} label="Đóng chat" level="flat" size="sm" onClick={onClose} dataId={`${dataId}-close`} />}
    </div>
  );
}

/* ---------------- ChatMessageBubble ---------------- */

export type ChatMessageBubbleProps = {
  author: 'user' | 'assistant';
  content: ReactNode;
  /** streaming = đang hiện dần (con trỏ nhấp nháy) · stopped = người dùng đã dừng, giữ phần đã sinh */
  state?: 'complete' | 'streaming' | 'stopped';
  /** Dưới bubble trợ lý — thường là ChatMessageActions (chỉ hiện khi complete) */
  actions?: ReactNode;
  className?: string;
  dataId?: string;
};

/** 1 tin nhắn. Người dùng: bubble nền accent nhạt bên phải · Trợ lý: avatar + chữ trên nền canvas bên trái */
export function ChatMessageBubble({ author, content, state = 'complete', actions, className, dataId = 'chat-message' }: ChatMessageBubbleProps) {
  const user = author === 'user';
  return (
    <div data-ds="ChatMessageBubble" data-id={dataId} className={cn('flex animate-zen-slide-up gap-2', user ? 'justify-end' : 'justify-start', className)}>
      {!user && (
        <Avatar size="xs" tone="accent" dataId={`${dataId}-avatar`}>
          <Icon glyph={IconStars01Solid} size={12} />
        </Avatar>
      )}
      <div className={cn('flex min-w-0 flex-col gap-1', user ? 'max-w-[80%] items-end' : 'flex-1 items-start')}>
        <span className="sr-only">{user ? 'Bạn:' : 'Trợ lý AI:'}</span>
        <div
          data-id={`${dataId}-content`}
          className={cn(
            'text-zen-body_md whitespace-pre-wrap',
            user ? 'rounded-zen-2xl rounded-br-zen-sm zen-bg-brand-primary_subtle px-3 py-2 zen-object-primary' : 'pt-0.5 zen-object-primary',
          )}
        >
          {content}
          {state === 'streaming' && <span aria-hidden className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-zen-pill bg-(color:--zen-object-color-tertiary) align-middle" />}
        </div>
        {state === 'stopped' && <span data-id={`${dataId}-stopped`} className="text-zen-body_sm zen-object-tertiary">Đã dừng phản hồi</span>}
        {state === 'complete' && actions}
      </div>
    </div>
  );
}

/* ---------------- ChatMessageActions ---------------- */

export type ChatMessageActionsProps = {
  onCopy?: () => void;
  onRegenerate?: () => void;
  disabled?: boolean;
  /** Đổi icon Sao chép thành dấu tích khi copied */
  copyState?: 'idle' | 'copied' | 'error';
  className?: string;
  dataId?: string;
};

/** Nút dưới câu trả lời đã xong: Sao chép · Tạo lại */
export function ChatMessageActions({ onCopy, onRegenerate, disabled, copyState = 'idle', className, dataId = 'chat-actions' }: ChatMessageActionsProps) {
  return (
    <div role="group" aria-label="Thao tác với câu trả lời" data-ds="ChatMessageActions" data-id={dataId} className={cn('-ml-1.5 flex items-center gap-0.5', className)}>
      {onCopy && <IconButton icon={copyState === 'copied' ? IconCheckLine : IconCopyLine} label={copyState === 'copied' ? 'Đã sao chép' : 'Sao chép'} level="flat" size="xs" disabled={disabled} onClick={onCopy} dataId={`${dataId}-copy`} />}
      {onRegenerate && <IconButton icon={IconRefreshCw01Line} label="Tạo lại câu trả lời" level="flat" size="xs" disabled={disabled} onClick={onRegenerate} dataId={`${dataId}-regenerate`} />}
      <span role="status" className="sr-only">
        {copyState === 'copied' ? 'Đã sao chép câu trả lời' : copyState === 'error' ? 'Sao chép không được' : ''}
      </span>
    </div>
  );
}

/* ---------------- ChatStarter ---------------- */

export type ChatPrompt = { id: string; label: string; prompt: string };
export type ChatStarterProps = {
  title?: ReactNode;
  description?: ReactNode;
  prompts?: ChatPrompt[];
  onSelect?: (prompt: string) => void;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/** Màn mở đầu khi chưa có tin: lời chào + câu hỏi mẫu */
export function ChatStarter({ title = 'Bạn muốn hỏi gì?', description, prompts = [], onSelect, disabled, className, dataId = 'chat-starter' }: ChatStarterProps) {
  return (
    <div data-ds="ChatStarter" data-id={dataId} className={cn('flex flex-col items-center gap-4 px-4 py-8 text-center', className)}>
      <span className="flex size-12 items-center justify-center rounded-zen-pill zen-bg-brand-primary_subtle zen-object-brand-primary">
        <Icon glyph={IconStars01Solid} size={24} />
      </span>
      <div className="flex flex-col gap-1">
        <h3 data-id={`${dataId}-title`} className="text-zen-subheading font-zen-bold zen-object-primary">{title}</h3>
        {description && <p className="text-zen-body_md zen-object-tertiary">{description}</p>}
      </div>
      {prompts.length > 0 && (
        <ul data-id={`${dataId}-prompts`} className="flex w-full flex-col gap-2">
          {prompts.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect?.(p.prompt)}
                data-id={`${dataId}-prompt-${p.id}`}
                className="w-full rounded-zen-lg border zen-border-neutral_pale zen-bg-layer-3 px-3 py-2 text-left text-zen-body_md zen-object-primary transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_flat_hover disabled:zen-object-disabled"
              >
                {p.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- ChatRunStatus ---------------- */

export type ChatRunStatusProps = {
  status: ChatRunState;
  /** Ghi đè câu mặc định theo trạng thái */
  message?: string;
  onRetry?: () => void;
  className?: string;
  dataId?: string;
};

const RUN_TEXT: Record<ChatRunState, string> = { idle: '', loading: 'Đang xử lý…', streaming: 'Đang trả lời…', stopped: 'Đã dừng phản hồi', error: 'Không trả lời được. Thử lại nhé.' };

/** Dòng trạng thái của lượt đang chạy. Lỗi → InlineMessage có Thử lại */
export function ChatRunStatus({ status, message, onRetry, className, dataId = 'chat-run-status' }: ChatRunStatusProps) {
  const text = message ?? RUN_TEXT[status];
  if (status === 'error')
    return (
      <div role="alert" data-ds="ChatRunStatus" data-id={dataId} className={className}>
        <InlineMessage tone="negative" actionLabel={onRetry ? 'Thử lại' : undefined} onAction={onRetry} dataId={`${dataId}-error`}>
          {text}
        </InlineMessage>
      </div>
    );
  return (
    <div role="status" data-ds="ChatRunStatus" data-id={dataId} className={cn('flex min-h-5 items-center gap-2 text-zen-body_sm zen-object-tertiary', className)}>
      {(status === 'loading' || status === 'streaming') && <Spinner size="xs" />}
      {status !== 'idle' && text}
    </div>
  );
}

/* ---------------- ChatThread ---------------- */

export type ChatThreadProps = {
  children?: ReactNode;
  /** Hiện khi chưa có tin (thường là ChatStarter) */
  emptyState?: ReactNode;
  /** Phần đang stream + ChatRunStatus — nằm ngoài role="log" để không bị đọc từng chữ */
  liveContent?: ReactNode;
  label?: string;
  /** Tự cuộn xuống tin mới nhất khi đang ở đáy */
  followLatest?: boolean;
  className?: string;
  dataId?: string;
};

/** Vùng cuộn lịch sử chat — bám đáy khi có tin mới; cuộn lên xem tin cũ thì hiện nút Về tin mới nhất */
export function ChatThread({ children, emptyState, liveContent, label = 'Hội thoại', followLatest = true, className, dataId = 'chat-thread' }: ChatThreadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const empty = !children || (Array.isArray(children) && children.length === 0);
  const toBottom = (smooth = true) => ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  useEffect(() => {
    const el = ref.current;
    if (!el || !followLatest || !atBottom) return;
    const ro = new ResizeObserver(() => toBottom(false));
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [followLatest, atBottom, children, liveContent]);
  return (
    <div data-ds="ChatThread" data-id={dataId} className={cn('relative min-h-0 flex-1', className)}>
      <div ref={ref} onScroll={(e) => { const t = e.currentTarget; setAtBottom(t.scrollHeight - t.scrollTop - t.clientHeight < 24); }} className="h-full overflow-y-auto px-4 py-4">
        {empty && !liveContent ? (
          emptyState
        ) : (
          <div className="flex flex-col gap-4">
            <div role="log" aria-label={label} aria-live="polite" data-id={`${dataId}-log`} className="flex flex-col gap-4">
              {children}
            </div>
            {liveContent}
          </div>
        )}
      </div>
      {!atBottom && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 animate-zen-fade-in rounded-zen-pill zen-bg-layer-3 shadow-zen-popover">
          <IconButton icon={IconArrowDownLine} label="Về tin mới nhất" level="secondary" size="sm" onClick={() => toBottom()} dataId={`${dataId}-latest`} />
        </div>
      )}
    </div>
  );
}

/* ---------------- ChatComposer ---------------- */

export type ChatComposerProps = {
  value: string;
  onChange: (text: string) => void;
  onSubmit: (text: string) => void;
  /** Có thì nút Gửi đổi thành Dừng khi status loading / streaming */
  onStop?: () => void;
  status?: ChatRunState;
  disabled?: boolean;
  placeholder?: string;
  /** Nút trái dưới ô nhập — đính kèm (ChatAttachButton), chọn chế độ… */
  leadingActions?: ReactNode;
  /** Trên ô nhập — thường là ChatAttachments (QC 2026-12-14 · P1) */
  attachments?: ReactNode;
  /** Chú thích dưới ô (vd "AI có thể sai — kiểm tra lại thông tin quan trọng") */
  hint?: ReactNode;
  className?: string;
  dataId?: string;
};

/** Ô nhập chat: tự giãn tối đa ~6 dòng · Enter gửi, Shift+Enter xuống dòng (giữ IME) · nút Gửi ↔ Dừng */
export function ChatComposer({ value, onChange, onSubmit, onStop, status = 'idle', disabled, placeholder = 'Hỏi bất cứ điều gì…', leadingActions, attachments, hint, className, dataId = 'chat-composer' }: ChatComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const running = status === 'loading' || status === 'streaming';
  const canSend = !disabled && !running && value.trim().length > 0;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (canSend) onSubmit(value.trim());
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  return (
    <form data-ds="ChatComposer" data-id={dataId} onSubmit={submit} className={cn('flex flex-col gap-1 px-4 pt-2 pb-3', className)}>
      <div className="flex flex-col gap-2 rounded-zen-2xl border zen-border-neutral_subtle zen-bg-layer-3 p-2 shadow-zen-bottom_01 transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard focus-within:zen-border-focus">
        {attachments}
        <label className="sr-only" htmlFor={`${dataId}-input`}>Tin nhắn cho trợ lý AI</label>
        <textarea
          ref={ref}
          id={`${dataId}-input`}
          data-id={`${dataId}-input`}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          className="max-h-36 resize-none bg-transparent px-2 pt-1 text-zen-body_md zen-object-primary outline-none placeholder:zen-object-tertiary disabled:zen-object-disabled"
        />
        <div className="flex items-center gap-1">
          <div className="flex min-w-0 flex-1 items-center gap-1">{leadingActions}</div>
          {running && onStop ? (
            <IconButton icon={IconStopSolid} label="Dừng phản hồi" level="primary" size="sm" onClick={onStop} dataId={`${dataId}-stop`} />
          ) : (
            <IconButton type="submit" icon={IconSend01Solid} label="Gửi tin nhắn" level="accent" size="sm" disabled={!canSend} dataId={`${dataId}-send`} />
          )}
        </div>
      </div>
      {hint && <p data-id={`${dataId}-hint`} className="text-center text-zen-body_sm zen-object-tertiary">{hint}</p>}
    </form>
  );
}
