import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type QuoteVariant = 'block' | 'inline';
export type QuoteTone = 'neutral' | 'accent';
export type QuoteSize = 'md' | 'lg';

export type QuoteProps = {
  children: ReactNode;
  /** block = đoạn trích riêng (blockquote) · inline = trích ngắn trong câu (q, trình duyệt tự thêm ngoặc kép) */
  variant?: QuoteVariant;
  /** Người nói / tác giả — hiện dưới đoạn trích (chỉ block) */
  author?: ReactNode;
  /** Nguồn hiển thị: tên tài liệu, buổi họp… (chỉ block) */
  source?: ReactNode;
  /** URL nguồn — gắn vào thuộc tính cite (máy đọc), nguồn hiển thị thành link */
  cite?: string;
  /** neutral = vạch xám (trích tài liệu) · accent = vạch Brand (lời khách hàng, insight nổi bật) */
  tone?: QuoteTone;
  /** lg = trích dẫn nổi bật cỡ subheading (pull quote) */
  size?: QuoteSize;
  className?: string;
  dataId?: string;
};

/**
 * Quote — trích dẫn: khối (vạch trái + nguồn) hoặc ngắn trong câu.
 * Nội dung là lời người khác / tài liệu khác — câu của chính trang → Text; ghi chú cần chú ý → InlineMessage.
 */
export function Quote({ children, variant = 'block', author, source, cite, tone = 'neutral', size = 'md', className, dataId }: QuoteProps) {
  if (variant === 'inline') {
    return (
      <q cite={cite} data-ds="Quote" data-id={dataId} className={cn('italic zen-object-primary', className)}>
        {children}
      </q>
    );
  }
  const hasCaption = author || source;
  return (
    <figure data-ds="Quote" data-id={dataId} className={cn('flex min-w-0 flex-col gap-2', className)}>
      <blockquote
        cite={cite}
        className={cn(
          'border-l-4 pl-4',
          tone === 'accent' ? 'zen-border-brand-primary' : 'zen-border-neutral_subtle',
          size === 'lg' ? 'text-zen-subheading font-zen-medium zen-object-primary' : 'text-zen-body_lg zen-object-secondary',
        )}
      >
        {children}
      </blockquote>
      {hasCaption && (
        <figcaption className="pl-5 text-zen-body_sm zen-object-tertiary">
          {author && <span className="font-zen-medium zen-object-secondary">{author}</span>}
          {author && source && <span aria-hidden> · </span>}
          {source &&
            (cite ? (
              <a href={cite} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:zen-object-primary">
                <cite className="not-italic">{source}</cite>
              </a>
            ) : (
              <cite className="not-italic">{source}</cite>
            ))}
        </figcaption>
      )}
    </figure>
  );
}
