import { createElement, type ElementType, type ReactNode } from 'react';
import { marked } from 'marked';
import { cn } from '@zen/lib/cn';

export type TextVariant =
  | 'display'
  | 'heading-1'
  | 'heading-2'
  | 'heading-3'
  | 'heading-4'
  | 'subheading'
  | 'body-extra'
  | 'body'
  | 'body-small'
  | 'caption'
  | 'caps';
export type TextTone = 'strongest' | 'base' | 'light' | 'placeholder' | 'disabled' | 'accent' | 'positive' | 'negative' | 'warning' | 'inherit';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';

const VARIANT: Record<TextVariant, { cls: string; tag: ElementType; weight: TextWeight }> = {
  display: { cls: 'text-zen-display_3', tag: 'h1', weight: 'bold' },
  'heading-1': { cls: 'text-zen-heading_1', tag: 'h1', weight: 'semibold' },
  'heading-2': { cls: 'text-zen-heading_2', tag: 'h2', weight: 'semibold' },
  'heading-3': { cls: 'text-zen-heading_3', tag: 'h3', weight: 'semibold' },
  'heading-4': { cls: 'text-zen-heading_4', tag: 'h4', weight: 'semibold' },
  subheading: { cls: 'text-zen-subheading', tag: 'p', weight: 'semibold' },
  'body-extra': { cls: 'text-zen-body_lg', tag: 'p', weight: 'regular' },
  body: { cls: 'text-zen-body_md', tag: 'p', weight: 'regular' },
  'body-small': { cls: 'text-zen-body_sm', tag: 'p', weight: 'regular' },
  caption: { cls: 'text-zen-caption', tag: 'span', weight: 'regular' },
  caps: { cls: 'text-zen-caps_sm uppercase', tag: 'span', weight: 'medium' },
};
const TONE: Record<TextTone, string> = {
  strongest: 'zen-object-primary',
  base: 'zen-object-secondary',
  light: 'zen-object-tertiary',
  placeholder: 'zen-object-placeholder',
  disabled: 'zen-object-disabled',
  accent: 'zen-object-brand-primary',
  positive: 'zen-object-success',
  negative: 'zen-object-error',
  warning: 'zen-object-warning',
  inherit: '',
};
const WEIGHT: Record<TextWeight, string> = { regular: 'font-normal', medium: 'font-zen-medium', semibold: 'font-zen-semibold', bold: 'font-zen-bold' };

export type TextProps = {
  children: ReactNode;
  variant?: TextVariant;
  /** Mặc định: heading / display = strongest, còn lại = base */
  tone?: TextTone;
  /** Mặc định theo variant (heading semibold, body regular) */
  weight?: TextWeight;
  /** Thẻ HTML — mặc định theo variant (heading-2 → h2, body → p, caption → span). Đổi khi cấp heading của trang khác cỡ chữ */
  as?: ElementType;
  /** Cắt 1 dòng kèm "…" */
  truncate?: boolean;
  /** Cắt sau N dòng kèm "…" */
  lines?: number;
  /** Số thẳng cột (bảng, giá, thời gian) */
  tabular?: boolean;
  id?: string;
  className?: string;
  dataId?: string;
};

/**
 * Text — chữ theo thang typography ZEN: display · heading 1–4 · subheading · body · caption · caps.
 * Tách "cỡ chữ" (variant) khỏi "cấp tài liệu" (as) để giữ thứ tự heading đúng a11y.
 */
export function Text({ children, variant = 'body', tone, weight, as, truncate, lines, tabular, id, className, dataId }: TextProps) {
  const v = VARIANT[variant];
  const heading = variant === 'display' || variant.startsWith('heading') || variant === 'subheading';
  return createElement(
    as ?? v.tag,
    {
      id,
      'data-ds': 'Text',
      'data-id': dataId,
      className: cn(
        v.cls,
        WEIGHT[weight ?? v.weight],
        TONE[tone ?? (heading ? 'strongest' : 'base')],
        truncate && 'truncate',
        !!lines && 'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]',
        tabular && 'tabular-nums',
        className,
      ),
      style: lines ? { WebkitLineClamp: lines } : undefined,
    },
    children,
  );
}

export type ProseProps = {
  /** Markdown (GFM: heading, list, link, code, bảng, trích dẫn) — chỉ nội dung tin cậy trong repo, KHÔNG nhận chuỗi người dùng gõ (không lọc HTML) */
  markdown?: string;
  /** HTML đã render sẵn (vd từ /api/doc) — cùng lưu ý tin cậy như markdown */
  html?: string;
  /** Hoặc JSX thường (h2, p, ul…) */
  children?: ReactNode;
  className?: string;
  dataId?: string;
};

/**
 * Prose — vùng đọc tài liệu read-only: style sẵn h1–h4 · đoạn · list · link · code · pre · bảng · trích dẫn · hr.
 * Dùng chung class `.zen-prose` (tokens/zen-base.css) với tab Tổng quan / drawer tài liệu của khung app.
 */
export function Prose({ markdown, html, children, className, dataId }: ProseProps) {
  const rendered = markdown != null ? (marked.parse(markdown, { async: false }) as string) : html;
  const cls = cn('zen-prose min-w-0 text-zen-body_md', className);
  if (rendered != null) return <div data-ds="Prose" data-id={dataId} className={cls} dangerouslySetInnerHTML={{ __html: rendered }} />;
  return (
    <div data-ds="Prose" data-id={dataId} className={cls}>
      {children}
    </div>
  );
}
