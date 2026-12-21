'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Button } from '@zen/foundation/button/Button';
import { IconCode02Line, IconFileCheckLine } from '@zen/foundation/icon/icons';
import { CodeBlock } from './CodeBlock';

type Panel = 'rule' | 'code' | null;

/**
 * 1 section = 1 ví dụ, bố cục Astryx (plan-zen Z8): tiêu đề → render luôn hiện → thanh `Mô tả | Code` dưới render → nội dung đang chọn.
 * Mô tả (rule — AI đọc được) mở sẵn nếu có; bấm lại nút đang bật = thu gọn. Trước Z8: 3 tab Hiển thị · Rule · Code (render bị ẩn khi xem code).
 */
export function DocSection({
  id,
  index,
  title,
  ruleHtml,
  code,
  children,
  previewClassName,
  defaultPanel,
}: {
  id: string;
  index: number;
  title: string;
  ruleHtml: string;
  code: string;
  children: ReactNode;
  previewClassName?: string;
  /** Mở sẵn dưới render — mặc định `rule` nếu có (trang component). Trang Bắt đầu / Foundation truyền `null`: rule = cả bài viết dài */
  defaultPanel?: Panel;
}) {
  const [panel, setPanel] = useState<Panel>(defaultPanel !== undefined ? defaultPanel : ruleHtml ? 'rule' : null);
  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));
  return (
    <section id={id} data-id={`doc-section-${id}`} className="scroll-mt-24 animate-zen-slide-up" style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}>
      <h2 className="mb-3 text-zen-heading_4 font-zen-semibold">
        <a href={`#${id}`} className="group/h inline-flex items-center gap-2">
          {title}
          <span className="zen-object-tertiary opacity-0 transition-opacity duration-(--transition-duration-zen-fast) group-hover/h:opacity-100">#</span>
        </a>
      </h2>
      {/* Khung ngoài KHÔNG overflow-hidden: listbox / menu absolute của SelectField · Combobox được tràn ra ngoài (Z8 — trước bị cắt) */}
      <div className="rounded-zen-2xl border zen-border-layer-3 zen-bg-layer-2">
        <div data-id={`doc-section-${id}-preview`} className={cn('flex min-h-48 rounded-t-zen-2xl flex-wrap items-center justify-center gap-4 p-6 sm:p-8', previewClassName)}>
          {children}
        </div>
        <div data-id={`doc-section-${id}-bar`} className="flex items-center gap-1 border-t zen-border-layer-3 px-3 py-2">
          {ruleHtml && (
            <Button dataId={`doc-section-${id}-rule`} size="xs" level={panel === 'rule' ? 'secondary' : 'flat'} leadingIcon={IconFileCheckLine} aria-pressed={panel === 'rule'} aria-controls={`doc-section-${id}-panel`} onClick={() => toggle('rule')}>
              Mô tả
            </Button>
          )}
          <Button dataId={`doc-section-${id}-code`} size="xs" level={panel === 'code' ? 'secondary' : 'flat'} leadingIcon={IconCode02Line} aria-pressed={panel === 'code'} aria-controls={`doc-section-${id}-panel`} onClick={() => toggle('code')}>
            Code
          </Button>
        </div>
        {panel && (
          <div key={panel} id={`doc-section-${id}-panel`} className="animate-zen-fade-in overflow-hidden rounded-b-zen-2xl border-t zen-border-layer-3">
            {panel === 'rule' ? (
              <div className="zen-prose max-w-none px-6 py-4" dangerouslySetInnerHTML={{ __html: ruleHtml }} />
            ) : (
              <CodeBlock code={code || '// Chưa có code'} className="rounded-none!" />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
