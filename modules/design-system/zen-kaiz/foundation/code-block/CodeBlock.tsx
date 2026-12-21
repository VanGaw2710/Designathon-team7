'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconCheckLine, IconCopyLine } from '@zen/foundation/icon/icons';

export type CodeProps = {
  children: ReactNode;
  className?: string;
  dataId?: string;
};

/** Code — đoạn mã nằm trong câu (tên prop, lệnh ngắn, đường dẫn). Cỡ chữ theo chữ xung quanh. */
export function Code({ children, className, dataId }: CodeProps) {
  return (
    <code
      data-ds="Code"
      data-id={dataId}
      className={cn('rounded-zen-xs border zen-border-neutral_pale zen-bg-neutral_pale px-1 font-mono text-[0.875em] zen-object-primary [overflow-wrap:anywhere]', className)}
    >
      {children}
    </code>
  );
}

export type CodeBlockProps = {
  code: string;
  /** Nhãn ngôn ngữ ở thanh trên (tsx, bash, json…). Không truyền và không có title → ẩn thanh, nút copy nổi góc phải */
  language?: string;
  /** Tên file / tiêu đề ở thanh trên */
  title?: string;
  /** true = xuống dòng theo khung · false = cuộn ngang (giữ thụt lề, mặc định) */
  wrap?: boolean;
  copyable?: boolean;
  lineNumbers?: boolean;
  /** Cao tối đa theo số dòng — quá thì cuộn dọc */
  maxLines?: number;
  className?: string;
  dataId?: string;
};

/**
 * Code Block — khối mã nhiều dòng cho docs: nhãn ngôn ngữ / tên file, cuộn ngang hoặc xuống dòng, số dòng, nút copy.
 * Không tô màu cú pháp (Foundation chỉ dùng token semantic). Nút copy đổi icon dấu check animate-zen-pop 1,6s.
 */
export function CodeBlock({ code, language, title, wrap = false, copyable = true, lineNumbers = false, maxLines, className, dataId = 'code-block' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const lines = code.replace(/\n$/, '').split('\n');
  const bar = !!(language || title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* trình duyệt chặn clipboard (iframe không quyền) — giữ nguyên nút */
    }
  };

  const copyBtn = copyable && (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Đã copy' : 'Copy mã'}
      className={cn(
        'pressable inline-flex h-7 shrink-0 items-center gap-1 rounded-zen-sm px-2 text-zen-button_xs font-zen-semibold zen-object-tertiary transition-colors duration-(--transition-duration-zen-fast) hover:zen-bg-neutral_flat_hover hover:zen-object-primary',
        !bar && 'absolute top-2 right-2 z-10 zen-bg-layer-2_alt',
      )}
      data-id={`${dataId}-copy`}
    >
      <span key={String(copied)} className="inline-flex animate-zen-pop">
        <Icon glyph={copied ? IconCheckLine : IconCopyLine} size={16} />
      </span>
      {copied ? 'Đã copy' : 'Copy'}
    </button>
  );

  return (
    <div data-ds="CodeBlock" data-id={dataId} className={cn('group/code relative w-full min-w-0 overflow-hidden rounded-zen-md border zen-border-neutral_pale zen-bg-layer-2_alt', className)}>
      {bar && (
        <div className="flex items-center gap-2 border-b zen-border-neutral_pale py-1 pr-1 pl-4" data-id={`${dataId}-bar`}>
          {title && <span className="min-w-0 truncate font-mono text-zen-body_sm zen-object-secondary">{title}</span>}
          {language && <span className="text-zen-caps_sm font-zen-medium zen-object-tertiary uppercase">{language}</span>}
          <span className="flex-1" />
          {copyBtn}
        </div>
      )}
      {!bar && copyBtn}
      <pre
        tabIndex={0}
        aria-label={title ?? (language ? `Mã ${language}` : 'Khối mã')}
        className={cn('overflow-auto py-3 font-mono text-zen-body_sm zen-object-primary', wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre', !bar && copyable && 'pr-24')}
        style={maxLines ? { maxHeight: `calc(${maxLines}lh + 1.5rem)` } : undefined}
      >
        <code className="grid">
          {lines.map((ln, i) => (
            <span key={i} className="flex">
              {lineNumbers && (
                <span aria-hidden className="sticky left-0 w-10 shrink-0 zen-bg-layer-2_alt pr-3 text-right zen-object-placeholder tabular-nums select-none">
                  {i + 1}
                </span>
              )}
              <span className={cn('min-w-0', lineNumbers ? 'pr-4' : 'px-4', wrap && 'flex-1')}>{ln || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
