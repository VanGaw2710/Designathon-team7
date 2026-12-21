'use client';

import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { ProgressBar } from '@zen/foundation/progress-bar/ProgressBar';
import {
  IconAlertCircleSolid,
  IconCheckCircleSolid,
  IconFileAttachment05Line,
  IconRefreshCw01Line,
  IconTrashLine,
  IconUploadCloudLine,
} from '@zen/foundation/icon/icons';

export type UploadStatus = 'uploading' | 'done' | 'error';

export type UploadItem = {
  id: string;
  name: string;
  /** byte */
  size: number;
  status: UploadStatus;
  /** 0–100 khi uploading; bỏ trống = không rõ % */
  progress?: number;
  /** Lý do lỗi hiện dưới tên file */
  error?: string;
};

export type FileUploadProps = {
  /** Danh sách file do cha quản (cha tự upload, cập nhật progress / status) */
  items: UploadItem[];
  /** File hợp lệ vừa chọn / thả — cha thêm vào items và bắt đầu upload */
  onAdd: (files: File[]) => void;
  onRemove?: (id: string) => void;
  /** Có thì file lỗi hiện nút Thử lại */
  onRetry?: (id: string) => void;
  /** Như thuộc tính accept của input: ".pdf,.md,image/*" */
  accept?: string;
  /** Dung lượng tối đa 1 file (byte) */
  maxSize?: number;
  /** Số file tối đa (tính cả file đã có) */
  maxFiles?: number;
  multiple?: boolean;
  /** dropzone = vùng kéo thả lớn · button = 1 nút gọn (vẫn thả được lên nút) */
  variant?: 'dropzone' | 'button';
  label?: ReactNode;
  /** Dòng gợi ý dưới (mặc định tự ghi định dạng + dung lượng) */
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
  dataId?: string;
};

/** 2400000 → "2,4 MB" */
export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const u = ['KB', 'MB', 'GB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < u.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toLocaleString('vi-VN', { maximumFractionDigits: v < 10 ? 1 : 0 })} ${u[i]}`;
}

/** Khớp accept: đuôi (.pdf), MIME đủ (application/pdf) hoặc nhóm (image/*) */
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a));
}

/**
 * FileUpload — chọn file bằng nút hoặc kéo thả (desktop), kiểm định dạng / dung lượng / số file trước khi giao cho cha,
 * danh sách file: đang tải (ProgressBar) · xong · lỗi + Thử lại · Xoá. Component KHÔNG tự upload — cha giữ items.
 * File bị từ chối (sai định dạng, quá nặng) hiện ngay trong danh sách kèm lý do, bấm Xoá để bỏ.
 */
export function FileUpload({
  items,
  onAdd,
  onRemove,
  onRetry,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  variant = 'dropzone',
  label,
  hint,
  disabled,
  className,
  dataId = 'file-upload',
}: FileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState<UploadItem[]>([]);

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const ok: File[] = [];
    const bad: UploadItem[] = [];
    const room = maxFiles ? Math.max(0, maxFiles - items.length) : Infinity;
    Array.from(list)
      .slice(0, multiple ? undefined : 1)
      .forEach((f, i) => {
        const why = !accepts(f, accept)
          ? 'Sai định dạng'
          : maxSize && f.size > maxSize
            ? `Quá ${formatBytes(maxSize)}`
            : ok.length >= room
              ? `Tối đa ${maxFiles} file`
              : undefined;
        if (why) bad.push({ id: `rejected-${Date.now()}-${i}`, name: f.name, size: f.size, status: 'error', error: why });
        else ok.push(f);
      });
    if (bad.length) setRejected((r) => [...r, ...bad]);
    if (ok.length) onAdd(ok);
    if (inputRef.current) inputRef.current.value = '';
  };

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      setOver(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      take(e.dataTransfer.files);
    },
  };

  const autoHint = [accept?.split(',').map((a) => a.trim().replace(/^\./, '').toUpperCase()).join(', '), maxSize && `tối đa ${formatBytes(maxSize)}`, maxFiles && `${maxFiles} file`]
    .filter(Boolean)
    .join(' · ');
  const hintText = hint ?? autoHint;
  const all = [...items, ...rejected];
  const open = () => inputRef.current?.click();

  return (
    <div data-ds="FileUpload" data-id={dataId} className={cn('flex w-full min-w-0 flex-col gap-3', className)}>
      {label && (
        <label htmlFor={inputId} className="text-zen-body_sm font-zen-medium zen-object-primary">
          {label}
        </label>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => take(e.target.files)}
        className="sr-only"
        tabIndex={-1}
        data-id={`${dataId}-input`}
      />
      {variant === 'dropzone' ? (
        <div
          {...dropProps}
          data-id={`${dataId}-dropzone`}
          className={cn(
            'flex flex-col items-center gap-3 rounded-zen-md border-2 border-dashed px-6 py-8 text-center transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard',
            disabled
              ? 'cursor-not-allowed zen-border-neutral_pale zen-object-disabled'
              : over
                ? 'zen-border-brand-primary zen-bg-brand-primary_subtle'
                : 'zen-border-neutral_subtle zen-bg-neutral_flat hover:zen-border-neutral',
          )}
        >
          <span className={cn('inline-flex transition-transform duration-(--transition-duration-zen-base) ease-zen-smooth', over && '-translate-y-1 scale-110', disabled ? 'zen-object-disabled' : 'zen-object-tertiary')}>
            <Icon glyph={IconUploadCloudLine} size={32} />
          </span>
          <div className="flex flex-col gap-1">
            <p className={cn('text-zen-body_md', disabled ? 'zen-object-disabled' : 'zen-object-primary')}>{over ? 'Thả file để tải lên' : 'Kéo thả file vào đây hoặc'}</p>
            {hintText && <p className="text-zen-body_sm zen-object-tertiary">{hintText}</p>}
          </div>
          <Button size="sm" level="tertiary" onClick={open} disabled={disabled} dataId={`${dataId}-browse`}>
            Chọn file
          </Button>
        </div>
      ) : (
        <div {...dropProps} className={cn('flex flex-wrap items-center gap-3 rounded-zen-md', over && 'zen-bg-brand-primary_subtle')} data-id={`${dataId}-dropzone`}>
          <Button size="sm" level="tertiary" leadingIcon={IconUploadCloudLine} onClick={open} disabled={disabled} dataId={`${dataId}-browse`}>
            {over ? 'Thả để tải lên' : 'Tải file lên'}
          </Button>
          {hintText && <span className="text-zen-body_sm zen-object-tertiary">{hintText}</span>}
        </div>
      )}

      {all.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="File đã chọn" aria-live="polite" data-id={`${dataId}-list`}>
          {all.map((f) => {
            const isRejected = f.id.startsWith('rejected-');
            return (
              <li
                key={f.id}
                className={cn(
                  'flex animate-zen-slide-down items-center gap-3 rounded-zen-md border px-3 py-2 [animation-duration:var(--transition-duration-zen-base)]',
                  f.status === 'error' ? 'zen-border-error_subtle zen-bg-error_flat' : 'zen-border-neutral_pale zen-bg-layer-2',
                )}
                data-id={`${dataId}-item-${f.id}`}
              >
                <Icon
                  glyph={f.status === 'done' ? IconCheckCircleSolid : f.status === 'error' ? IconAlertCircleSolid : IconFileAttachment05Line}
                  size={20}
                  className={cn('shrink-0', f.status === 'done' ? 'zen-object-success_subtle' : f.status === 'error' ? 'zen-object-error_subtle' : 'zen-object-tertiary')}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-zen-body_sm font-zen-medium zen-object-primary" title={f.name}>
                      {f.name}
                    </span>
                    <span className="shrink-0 text-zen-body_sm zen-object-tertiary tabular-nums">{formatBytes(f.size)}</span>
                  </div>
                  {f.status === 'uploading' && <ProgressBar value={f.progress} indeterminate={f.progress == null} label={null} aria-label={`Đang tải ${f.name}`} />}
                  {f.status === 'error' && f.error && <span className="text-zen-body_sm zen-object-error_subtle">{f.error}</span>}
                </div>
                {f.status === 'error' && !isRejected && onRetry && (
                  <IconButton icon={IconRefreshCw01Line} label={`Thử lại ${f.name}`} level="flat" size="sm" onClick={() => onRetry(f.id)} dataId={`${dataId}-retry-${f.id}`} />
                )}
                {(isRejected || onRemove) && (
                  <IconButton
                    icon={IconTrashLine}
                    label={f.status === 'uploading' ? `Huỷ tải ${f.name}` : `Xoá ${f.name}`}
                    level="flat"
                    size="sm"
                    onClick={() => (isRejected ? setRejected((r) => r.filter((x) => x.id !== f.id)) : onRemove?.(f.id))}
                    dataId={`${dataId}-remove-${f.id}`}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
