/**
 * DỰNG — 1 khối trong trang Research = 1 section nền riêng (port `qBlock` / `.section` của kho, phân cấp D-013 kho cũ):
 * tiêu đề H4 (số tròn + tên, tuỳ chọn đếm bên phải) · thân cách 24px. `summary` = nền nhấn (khối Tóm tắt luôn đứng đầu nhóm Phân tích).
 * `id` = neo cho mục lục "Trong trang này".
 */
import type { ReactNode } from 'react';
import { cn } from '@zen/lib/cn';

export type ResearchBlockProps = {
  id: string;
  title: string;
  /** Số / ký hiệu trước tên (1, 2, +, 01…) */
  num?: string;
  /** Góc phải tiêu đề, vd "8 ảnh" */
  meta?: string;
  summary?: boolean;
  children: ReactNode;
  dataId?: string;
};

export function ResearchBlock({ id, title, num, meta, summary, children, dataId = 'research-block' }: ResearchBlockProps) {
  return (
    <section
      id={id}
      data-id={dataId}
      className={cn(
        'scroll-mt-6 rounded-zen-2xl p-6 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset',
        summary ? 'zen-bg-layer-1_brand' : 'zen-bg-layer-2 shadow-zen-action',
      )}
    >
      <header className="mb-6 flex items-baseline justify-between gap-3">
        <h4 data-id={`${dataId}-title`} className="flex min-w-0 items-baseline gap-3 text-zen-heading_4 font-zen-bold zen-object-primary">
          {num && <span className="shrink-0 font-mono text-zen-body_md font-zen-medium zen-object-tertiary">{num}</span>}
          <span className="min-w-0">{title}</span>
        </h4>
        {meta && <span className="shrink-0 font-mono text-zen-body_sm zen-object-tertiary">{meta}</span>}
      </header>
      <div data-id={`${dataId}-body`} className="flex flex-col gap-6 text-zen-body_md zen-object-secondary">
        {children}
      </div>
    </section>
  );
}
